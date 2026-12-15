const User = require('../models/User');
const { Resource, RESOURCE_STATUS } = require('../models/Resource');
const Bookmark = require('../models/Bookmark');
const Review = require('../models/Review');
const Download = require('../models/Download');
const { Report, REPORT_STATUS } = require('../models/Report');
const Taxonomy = require('../models/Taxonomy');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex, slugify } = require('../utils/sanitize');
const storageService = require('../services/storageService');

const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalStudents,
    totalResources,
    approvedResources,
    pendingResources,
    rejectedResources,
    totalDownloads,
    totalBookmarks,
    openReports,
    recentUploads,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Resource.countDocuments(),
    Resource.countDocuments({ status: RESOURCE_STATUS.APPROVED }),
    Resource.countDocuments({ status: RESOURCE_STATUS.PENDING }),
    Resource.countDocuments({ status: RESOURCE_STATUS.REJECTED }),
    Download.countDocuments(),
    Bookmark.countDocuments(),
    Report.countDocuments({ status: { $in: [REPORT_STATUS.OPEN, REPORT_STATUS.UNDER_REVIEW] } }),
    Resource.find()
      .populate('uploadedBy', 'name email branch')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalStudents,
        totalResources,
        approvedResources,
        pendingResources,
        rejectedResources,
        totalDownloads,
        totalBookmarks,
        openReports,
      },
      recentUploads,
    },
  });
});

const getAdminResources = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 50);
  const { status, category, branch, search } = req.query;

  const filter = {};
  if (status && Object.values(RESOURCE_STATUS).includes(status.toUpperCase())) {
    filter.status = status.toUpperCase();
  }
  if (category) filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  if (branch) filter.branch = new RegExp(`^${escapeRegex(branch)}$`, 'i');
  if (search) {
    const safeSearch = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: safeSearch }, { subject: safeSearch }, { category: safeSearch }];
  }

  const skip = (page - 1) * limit;

  const [resources, total] = await Promise.all([
    Resource.find(filter)
      .populate('uploadedBy', 'name email college branch semester')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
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

const approveResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) {
    throw new ApiError(404, 'Resource not found.');
  }

  resource.status = RESOURCE_STATUS.APPROVED;
  resource.rejectionReason = '';
  await resource.save();

  res.status(200).json({
    success: true,
    message: 'Resource approved and published to the library.',
    data: { resource },
  });
});

const rejectResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) {
    throw new ApiError(404, 'Resource not found.');
  }

  resource.status = RESOURCE_STATUS.REJECTED;
  resource.rejectionReason = req.body.reason;
  await resource.save();

  res.status(200).json({
    success: true,
    message: 'Resource rejected with feedback.',
    data: { resource },
  });
});

const deleteAdminResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id).select('+publicId');
  if (!resource) {
    throw new ApiError(404, 'Resource not found.');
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
    message: 'Resource permanently deleted.',
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 50);
  const { search, branch, status } = req.query;

  const filter = { role: 'student' };
  if (branch) filter.branch = new RegExp(`^${escapeRegex(branch)}$`, 'i');
  if (status === 'active') filter.isActive = true;
  if (status === 'disabled') filter.isActive = false;

  if (search) {
    const safeSearch = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: safeSearch }, { email: safeSearch }, { college: safeSearch }];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const uploadCounts =
    userIds.length > 0
      ? await Resource.aggregate([
          { $match: { uploadedBy: { $in: userIds } } },
          { $group: { _id: '$uploadedBy', count: { $sum: 1 } } },
        ])
      : [];

  const countMap = new Map(uploadCounts.map((u) => [u._id.toString(), u.count]));
  const enrichedUsers = users.map((u) => ({
    ...u,
    uploadCount: countMap.get(u._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    data: {
      users: enrichedUsers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot change your own account status.');
  }

  const user = await User.findById(id).select('+refreshTokenVersion');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user.role === 'admin') {
    throw new ApiError(403, 'Administrator accounts cannot be disabled through this endpoint.');
  }

  user.isActive = req.body.isActive;
  if (!user.isActive) {
    user.refreshTokenVersion = (user.refreshTokenVersion || 0) + 1;
  }
  await user.save();

  res.status(200).json({
    success: true,
    message: `User account ${user.isActive ? 'enabled' : 'disabled'} successfully.`,
    data: { user: user.toJSON() },
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot delete your own account.');
  }

  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user.role === 'admin') {
    throw new ApiError(403, 'Administrator accounts cannot be deleted.');
  }

  const uploadCount = await Resource.countDocuments({ uploadedBy: user._id });
  if (uploadCount > 0) {
    throw new ApiError(
      400,
      'Cannot delete user with existing uploaded resources. Disable the account instead to preserve academic repository integrity.'
    );
  }

  await Promise.all([
    Bookmark.deleteMany({ user: user._id }),
    Review.deleteMany({ user: user._id }),
    Report.deleteMany({ reportedBy: user._id }),
    Download.deleteMany({ user: user._id }),
    user.deleteOne(),
  ]);

  res.status(200).json({
    success: true,
    message: 'Student account removed successfully.',
  });
});

const getReports = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 50);
  const { status } = req.query;

  const filter = {};
  if (status && Object.values(REPORT_STATUS).includes(status.toUpperCase())) {
    filter.status = status.toUpperCase();
  }

  const skip = (page - 1) * limit;

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate('reportedBy', 'name email college branch')
      .populate('resource', 'title subject category status uploadedBy')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Report.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

const updateReportStatus = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) {
    throw new ApiError(404, 'Report not found.');
  }

  report.status = req.body.status;
  report.resolutionNote = req.body.resolutionNote || '';
  report.reviewedBy = req.user._id;
  await report.save();

  const populated = await Report.findById(report._id)
    .populate('reportedBy', 'name email')
    .populate('resource', 'title subject status')
    .populate('reviewedBy', 'name email')
    .lean();

  res.status(200).json({
    success: true,
    message: 'Report updated successfully.',
    data: { report: populated },
  });
});

const getAnalytics = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(Number.parseInt(req.query.days, 10) || 30, 7), 90);
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - days);

  const [uploadTrends, downloadTrends, categoryDistribution, registrationTrends] = await Promise.all([
    Resource.aggregate([
      { $match: { createdAt: { $gte: sinceDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          uploads: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', uploads: 1 } },
    ]),
    Download.aggregate([
      { $match: { downloadedAt: { $gte: sinceDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$downloadedAt' } },
          downloads: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', downloads: 1 } },
    ]),
    Resource.aggregate([
      { $match: { status: RESOURCE_STATUS.APPROVED } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          downloads: { $sum: '$downloadCount' },
        },
      },
      { $sort: { count: -1 } },
      { $project: { _id: 0, category: '$_id', count: 1, downloads: 1 } },
    ]),
    User.aggregate([
      { $match: { role: 'student', createdAt: { $gte: sinceDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          registrations: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', registrations: 1 } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    data: {
      uploadTrends,
      downloadTrends,
      categoryDistribution,
      registrationTrends,
    },
  });
});

const createTaxonomy = asyncHandler(async (req, res) => {
  const { name, type, description } = req.body;
  const slug = slugify(name);

  if (!slug) {
    throw new ApiError(400, 'Name must contain alphanumeric characters.');
  }

  const existing = await Taxonomy.findOne({ type, slug });
  if (existing) {
    throw new ApiError(409, `${type} "${name}" already exists.`);
  }

  const item = await Taxonomy.create({ name, slug, type, description });

  res.status(201).json({
    success: true,
    message: `${type.charAt(0).toUpperCase() + type.slice(1)} added successfully.`,
    data: { item },
  });
});

const deleteTaxonomy = asyncHandler(async (req, res) => {
  const deleted = await Taxonomy.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Item not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Item removed successfully.',
  });
});

module.exports = {
  getDashboardStats,
  getAdminResources,
  approveResource,
  rejectResource,
  deleteAdminResource,
  getUsers,
  updateUserStatus,
  deleteUser,
  getReports,
  updateReportStatus,
  getAnalytics,
  createTaxonomy,
  deleteTaxonomy,
};
