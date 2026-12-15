const User = require('../models/User');
const { Resource, RESOURCE_STATUS } = require('../models/Resource');
const Bookmark = require('../models/Bookmark');
const Download = require('../models/Download');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken, signRefreshToken, setAuthCookies } = require('../utils/jwt');

const getProfile = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    totalUploads,
    approvedUploads,
    pendingUploads,
    rejectedUploads,
    downloadsReceivedAgg,
    totalBookmarks,
    totalMyDownloads,
    recentUploads,
    recentDownloads,
  ] = await Promise.all([
    Resource.countDocuments({ uploadedBy: userId }),
    Resource.countDocuments({ uploadedBy: userId, status: RESOURCE_STATUS.APPROVED }),
    Resource.countDocuments({ uploadedBy: userId, status: RESOURCE_STATUS.PENDING }),
    Resource.countDocuments({ uploadedBy: userId, status: RESOURCE_STATUS.REJECTED }),
    Resource.aggregate([
      { $match: { uploadedBy: userId } },
      { $group: { _id: null, total: { $sum: '$downloadCount' } } },
    ]),
    Bookmark.countDocuments({ user: userId }),
    Download.countDocuments({ user: userId }),
    Resource.find({ uploadedBy: userId })
      .select('title status category createdAt downloadCount')
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Download.find({ user: userId })
      .populate('resource', 'title subject category resourceType')
      .sort({ downloadedAt: -1 })
      .limit(4)
      .lean(),
  ]);

  const recentActivity = [
    ...recentUploads.map((u) => ({
      type: 'upload',
      id: u._id,
      title: u.title,
      subtitle: `${u.category} • ${u.status}`,
      date: u.createdAt,
    })),
    ...recentDownloads
      .filter((d) => d.resource)
      .map((d) => ({
        type: 'download',
        id: d.resource._id,
        title: d.resource.title,
        subtitle: `${d.resource.subject} • ${d.resource.resourceType}`,
        date: d.downloadedAt,
      })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      stats: {
        totalUploads,
        approvedUploads,
        pendingUploads,
        rejectedUploads,
        totalDownloadsReceived: downloadsReceivedAgg[0]?.total || 0,
        totalBookmarks,
        totalMyDownloads,
      },
      recentActivity,
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, college, branch, semester, avatar } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      name,
      college,
      branch,
      semester,
      ...(avatar !== undefined ? { avatar } : {}),
    },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password +refreshTokenVersion');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  user.refreshTokenVersion += 1;
  await user.save();

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setAuthCookies(res, accessToken, refreshToken, true);

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});

const getDownloadHistory = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 15, 1), 50);
  const skip = (page - 1) * limit;

  const [downloads, total] = await Promise.all([
    Download.find({ user: req.user._id })
      .populate({
        path: 'resource',
        select: 'title subject branch semester category resourceType originalFileName fileSize status uploadedBy',
        populate: { path: 'uploadedBy', select: 'name' },
      })
      .sort({ downloadedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Download.countDocuments({ user: req.user._id }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      downloads: downloads.filter((d) => d.resource !== null),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getDownloadHistory,
};
