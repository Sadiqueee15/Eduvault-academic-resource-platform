const mongoose = require('mongoose');

const REPORT_REASONS = [
  'Inappropriate Content',
  'Copyright Violation',
  'Incorrect / Outdated Material',
  'Corrupted / Unreadable File',
  'Spam / Duplicate',
  'Other',
];

const REPORT_STATUS = {
  OPEN: 'OPEN',
  UNDER_REVIEW: 'UNDER_REVIEW',
  RESOLVED: 'RESOLVED',
  DISMISSED: 'DISMISSED',
};

const reportSchema = new mongoose.Schema(
  {
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
    },
    reason: {
      type: String,
      required: [true, 'Report reason is required'],
      enum: REPORT_REASONS,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: Object.values(REPORT_STATUS),
      default: REPORT_STATUS.OPEN,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    resolutionNote: {
      type: String,
      trim: true,
      maxlength: [500, 'Resolution note cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ resource: 1, reportedBy: 1 });

const Report = mongoose.model('Report', reportSchema);

module.exports = { Report, REPORT_REASONS, REPORT_STATUS };
