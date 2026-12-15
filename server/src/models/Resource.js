const mongoose = require('mongoose');

const RESOURCE_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

const RESOURCE_TYPES = ['PDF', 'PPT', 'PPTX', 'DOC', 'DOCX'];

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [120, 'Subject cannot exceed 120 characters'],
    },
    branch: {
      type: String,
      required: [true, 'Branch is required'],
      trim: true,
      maxlength: [100, 'Branch cannot exceed 100 characters'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be between 1 and 12'],
      max: [12, 'Semester must be between 1 and 12'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      maxlength: [80, 'Category cannot exceed 80 characters'],
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
      maxlength: [20, 'Academic year cannot exceed 20 characters'],
    },
    tags: {
      type: [String],
      default: [],
    },
    resourceType: {
      type: String,
      required: [true, 'Resource type is required'],
      enum: RESOURCE_TYPES,
      uppercase: true,
    },
    originalFileName: {
      type: String,
      required: [true, 'Original file name is required'],
      trim: true,
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
      select: false,
    },
    publicId: {
      type: String,
      required: [true, 'Storage public ID is required'],
      select: false,
    },
    fileSize: {
      type: Number,
      required: [true, 'File size is required'],
      min: [1, 'File size must be positive'],
    },
    mimeType: {
      type: String,
      required: [true, 'MIME type is required'],
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(RESOURCE_STATUS),
      default: RESOURCE_STATUS.PENDING,
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Rejection reason cannot exceed 500 characters'],
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

resourceSchema.index({
  title: 'text',
  description: 'text',
  subject: 'text',
  category: 'text',
  tags: 'text',
});
resourceSchema.index({ status: 1, createdAt: -1 });
resourceSchema.index({ status: 1, downloadCount: -1 });
resourceSchema.index({ status: 1, averageRating: -1 });
resourceSchema.index({ status: 1, branch: 1, semester: 1, category: 1, resourceType: 1 });
resourceSchema.index({ uploadedBy: 1, createdAt: -1 });

resourceSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Resource = mongoose.model('Resource', resourceSchema);

module.exports = { Resource, RESOURCE_STATUS, RESOURCE_TYPES };
