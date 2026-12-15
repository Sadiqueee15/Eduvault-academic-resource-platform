const { Resource, RESOURCE_STATUS } = require('../models/Resource');
const Bookmark = require('../models/Bookmark');
const Review = require('../models/Review');
const Download = require('../models/Download');
const { Report } = require('../models/Report');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../utils/sanitize');
const { validateFileMagicBytes } = require('../middleware/upload');
const storageService = require('../services/storageService');

const buildSafeFilename = (originalFileName) => {
  const cleaned = String(originalFileName || 'resource')
    .replace(/["\\\r\n]/g, '')
    .trim();
  return cleaned || 'resource';
};

const getResources = asyncHandler(async (req, res) => {
  const { search, branch, semester, subject, category, resourceType, academicYear, sort, page, limit } =
    req.query;

  const filter = { status: RESOURCE_STATUS.APPROVED };

  if (branch) filter.branch = new RegExp(`^${escapeRegex(branch)}$`, 'i');
  if (semester) filter.semester = semester;
  if (subject) filter.subject = new RegExp(escapeRegex(subject), 'i');
  if (category) filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  if (resourceType) filter.resourceType = resourceType.toUpperCase();
  if (academicYear) filter.academicYear = academicYear;

  if (search) {
    const safeSearch = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { title: safeSearch },
      { description: safeSearch },
      { subject: safeSearch },
      { category: safeSearch },
      { tags: safeSearch },
    ];
  }

  const sortMap = {
    latest: { createdAt: -1 },
    downloads: { downloadCount: -1, createdAt: -1 },
    rating: { averageRating: -1, reviewCount: -1, createdAt: -1 },
    alphabetical: { title: 1 },
  };
  const sortOption = sortMap[sort] || sortMap.latest;
  const skip = (page - 1) * limit;

  const [resources, total] = await Promise.all([
    Resource.find(filter)
      .populate('uploadedBy', 'name college branch semester avatar')
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean(),
    Resource.countDocuments(filter),
  ]);

  let bookmarkedIds = new Set();
  if (req.user && resources.length > 0) {
    const bookmarks = await Bookmark.find({
      user: req.user._id,
      resource: { $in: resources.map((r) => r._id) },
    })
      .select('resource')
      .lean();
    bookmarkedIds = new Set(bookmarks.map((b) => b.resource.toString()));
  }

  const enriched = resources.map((item) => ({
    ...item,
    isBookmarked: bookmarkedIds.has(item._id.toString()),
  }));

  res.status(200).json({
    success: true,
    data: {
      resources: enriched,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

const getTrendingResources = asyncHandler(async (req, res) => {
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 6, 20);
  const resources = await Resource.find({ status: RESOURCE_STATUS.APPROVED })
    .populate('uploadedBy', 'name college branch avatar')
    .sort({ downloadCount: -1, averageRating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  res.status(200).json({
    success: true,
    data: { resources },
  });
});

const getRecentResources = asyncHandler(async (req, res) => {
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 6, 20);
  const resources = await Resource.find({ status: RESOURCE_STATUS.APPROVED })
    .populate('uploadedBy', 'name college branch avatar')
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  res.status(200).json({
    success: true,
    data: { resources },
  });
});

const getPublicStats = asyncHandler(async (_req, res) => {
  const [totalResources, totalStudents, downloadAgg, popularSubjects] = await Promise.all([
    Resource.countDocuments({ status: RESOURCE_STATUS.APPROVED }),
    User.countDocuments({ role: 'student', isActive: true }),
    Resource.aggregate([
      { $match: { status: RESOURCE_STATUS.APPROVED } },
      { $group: { _id: null, totalDownloads: { $sum: '$downloadCount' } } },
    ]),
    Resource.aggregate([
      { $match: { status: RESOURCE_STATUS.APPROVED } },
      {
        $group: {
          _id: '$subject',
          count: { $sum: 1 },
          downloads: { $sum: '$downloadCount' },
        },
      },
      { $sort: { count: -1, downloads: -1 } },
      { $limit: 8 },
      { $project: { _id: 0, subject: '$_id', count: 1, downloads: 1 } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalResources,
      totalStudents,
      totalDownloads: downloadAgg[0]?.totalDownloads || 0,
      popularSubjects,
    },
  });
});

const getResourceById = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id)
    .populate('uploadedBy', 'name college branch semester avatar')
    .lean();

  if (!resource) {
    throw new ApiError(404, 'Resource not found.');
  }

  const isOwner = req.user && resource.uploadedBy?._id?.toString() === req.user._id.toString();
  const isAdmin = req.user && req.user.role === 'admin';

  if (resource.status !== RESOURCE_STATUS.APPROVED && !isOwner && !isAdmin) {
    throw new ApiError(404, 'Resource not found.');
  }

  let isBookmarked = false;
  if (req.user) {
    const existingBookmark = await Bookmark.exists({
      user: req.user._id,
      resource: resource._id,
    });
    isBookmarked = Boolean(existingBookmark);
  }

  res.status(200).json({
    success: true,
    data: {
      resource: {
        ...resource,
        isBookmarked,
      },
    },
  });
});

const createResource = asyncHandler(async (req, res) => {
  const detectedType = validateFileMagicBytes(req.file);

  const { title, description, subject, branch, semester, category, academicYear, tags } = req.body;

  const uploaded = await storageService.uploadFile(req.file);

  const resource = await Resource.create({
    title,
    description,
    subject,
    branch,
    semester,
    category,
    academicYear,
    tags: tags || [],
    resourceType: detectedType,
    originalFileName: req.file.originalname,
    fileUrl: uploaded.fileUrl,
    publicId: uploaded.publicId,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    uploadedBy: req.user._id,
    status: RESOURCE_STATUS.PENDING,
  });

  res.status(201).json({
    success: true,
    message: 'Resource uploaded successfully and submitted for admin approval.',
    data: { resource: resource.toJSON() },
  });
});

const updateResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id).select('+fileUrl +publicId');
  if (!resource) {
    throw new ApiError(404, 'Resource not found.');
  }

  const isOwner = resource.uploadedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to edit this resource.');
  }

  const updatableFields = [
    'title',
    'description',
    'subject',
    'branch',
    'semester',
    'category',
    'academicYear',
    'tags',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      resource[field] = req.body[field];
    }
  });

  if (req.file) {
    const detectedType = validateFileMagicBytes(req.file);
    const oldPublicId = resource.publicId;
    const uploaded = await storageService.uploadFile(req.file);

    resource.resourceType = detectedType;
    resource.originalFileName = req.file.originalname;
    resource.fileUrl = uploaded.fileUrl;
    resource.publicId = uploaded.publicId;
    resource.fileSize = req.file.size;
    resource.mimeType = req.file.mimetype;

    await storageService.deleteFile(oldPublicId);
  }

  // Re-submit for moderation if a student updates a rejected or approved resource
  if (!isAdmin) {
    resource.status = RESOURCE_STATUS.PENDING;
    resource.rejectionReason = '';
  }

  await resource.save();

  const sanitized = resource.toJSON();
  delete sanitized.fileUrl;
  delete sanitized.publicId;

  res.status(200).json({
    success: true,
    message: isAdmin
      ? 'Resource updated successfully.'
      : 'Resource updated and queued for moderation review.',
    data: { resource: sanitized },
  });
});

const deleteResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id).select('+publicId');
  if (!resource) {
    throw new ApiError(404, 'Resource not found.');
  }

  const isOwner = resource.uploadedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to delete this resource.');
  }

  await Promise.all([
    storageService.deleteFile(resource.publicId),
    Bookmark.deleteMany({ resource: resource._id }),
    Review.deleteMany({ resource: resource._id }),
    Download.deleteMany({ resource: resource._id }),
    Report.deleteMany({ resource: resource._id }),
    resource.deleteOne(),
  ]);

  res.status(200).json({
    success: true,
    message: 'Resource deleted successfully.',
  });
});

const getMyUploads = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 50);
  const status = req.query.status?.toUpperCase();

  const filter = { uploadedBy: req.user._id };
  if (status && Object.values(RESOURCE_STATUS).includes(status)) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;

  const [resources, total] = await Promise.all([
    Resource.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Resource.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      resources,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

const downloadResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id).select('+fileUrl +publicId');
  if (!resource) {
    throw new ApiError(404, 'Resource not found.');
  }

  const isOwner = resource.uploadedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (resource.status !== RESOURCE_STATUS.APPROVED && !isOwner && !isAdmin) {
    throw new ApiError(403, 'This resource is not approved for public download.');
  }

  const fileBuffer = await storageService.fetchFileBuffer(resource);

  if (resource.status === RESOURCE_STATUS.APPROVED) {
    await Promise.all([
      Download.create({ user: req.user._id, resource: resource._id }),
      Resource.findByIdAndUpdate(resource._id, { $inc: { downloadCount: 1 } }),
    ]);
  }

  const filename = buildSafeFilename(resource.originalFileName);

  res.setHeader('Content-Type', resource.mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', fileBuffer.length);
  res.setHeader('X-Content-Type-Options', 'nosniff');

  res.status(200).send(fileBuffer);
});

const previewResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id).select('+fileUrl +publicId');
  if (!resource) {
    throw new ApiError(404, 'Resource not found.');
  }

  const isOwner = req.user && resource.uploadedBy.toString() === req.user._id.toString();
  const isAdmin = req.user && req.user.role === 'admin';

  if (resource.status !== RESOURCE_STATUS.APPROVED && !isOwner && !isAdmin) {
    throw new ApiError(403, 'Preview is unavailable for unapproved resources.');
  }

  if (resource.resourceType !== 'PDF') {
    throw new ApiError(400, 'Inline preview is supported for PDF files only.');
  }

  const fileBuffer = await storageService.fetchFileBuffer(resource);
  const filename = buildSafeFilename(resource.originalFileName);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
  res.setHeader('Content-Length', fileBuffer.length);
  res.setHeader('X-Content-Type-Options', 'nosniff');

  res.status(200).send(fileBuffer);
});

module.exports = {
  getResources,
  getTrendingResources,
  getRecentResources,
  getPublicStats,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
  getMyUploads,
  downloadResource,
  previewResource,
};
