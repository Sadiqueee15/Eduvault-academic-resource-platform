const { Report, REPORT_STATUS } = require('../models/Report');
const { Resource, RESOURCE_STATUS } = require('../models/Resource');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const createReport = asyncHandler(async (req, res) => {
  const { resourceId, reason, description } = req.body;

  const resource = await Resource.findOne({
    _id: resourceId,
    status: RESOURCE_STATUS.APPROVED,
  });

  if (!resource) {
    throw new ApiError(404, 'Approved resource not found.');
  }

  const existingOpenReport = await Report.findOne({
    reportedBy: req.user._id,
    resource: resourceId,
    status: { $in: [REPORT_STATUS.OPEN, REPORT_STATUS.UNDER_REVIEW] },
  });

  if (existingOpenReport) {
    throw new ApiError(409, 'You already have an active report for this resource.');
  }

  const report = await Report.create({
    reportedBy: req.user._id,
    resource: resourceId,
    reason,
    description,
  });

  res.status(201).json({
    success: true,
    message: 'Report submitted. Our moderation team will review it shortly.',
    data: { report },
  });
});

const getMyReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({ reportedBy: req.user._id })
    .populate('resource', 'title subject category status')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: { reports },
  });
});

module.exports = { createReport, getMyReports };
