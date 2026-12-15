const Bookmark = require('../models/Bookmark');
const { Resource, RESOURCE_STATUS } = require('../models/Resource');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getBookmarks = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 50);
  const skip = (page - 1) * limit;

  const [bookmarks, total] = await Promise.all([
    Bookmark.find({ user: req.user._id })
      .populate({
        path: 'resource',
        match: { status: RESOURCE_STATUS.APPROVED },
        populate: { path: 'uploadedBy', select: 'name college branch avatar' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Bookmark.countDocuments({ user: req.user._id }),
  ]);

  const validBookmarks = bookmarks.filter((b) => b.resource !== null);

  res.status(200).json({
    success: true,
    data: {
      bookmarks: validBookmarks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

const addBookmark = asyncHandler(async (req, res) => {
  const { resourceId } = req.params;

  const resource = await Resource.findOne({
    _id: resourceId,
    status: RESOURCE_STATUS.APPROVED,
  });

  if (!resource) {
    throw new ApiError(404, 'Approved resource not found.');
  }

  const existing = await Bookmark.findOne({
    user: req.user._id,
    resource: resourceId,
  });

  if (existing) {
    throw new ApiError(409, 'Resource is already bookmarked.');
  }

  const bookmark = await Bookmark.create({
    user: req.user._id,
    resource: resourceId,
  });

  res.status(201).json({
    success: true,
    message: 'Resource added to bookmarks.',
    data: { bookmark },
  });
});

const removeBookmark = asyncHandler(async (req, res) => {
  const { resourceId } = req.params;

  const deleted = await Bookmark.findOneAndDelete({
    user: req.user._id,
    resource: resourceId,
  });

  if (!deleted) {
    throw new ApiError(404, 'Bookmark not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Bookmark removed.',
  });
});

module.exports = { getBookmarks, addBookmark, removeBookmark };
