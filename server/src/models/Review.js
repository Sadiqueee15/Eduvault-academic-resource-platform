const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be a whole number between 1 and 5',
      },
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      minlength: [3, 'Comment must be at least 3 characters'],
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.index({ user: 1, resource: 1 }, { unique: true });
reviewSchema.index({ resource: 1, createdAt: -1 });

reviewSchema.statics.recalculateResourceRating = async function recalculateResourceRating(resourceId) {
  const { Resource } = require('./Resource');
  const stats = await this.aggregate([
    { $match: { resource: new mongoose.Types.ObjectId(resourceId) } },
    {
      $group: {
        _id: '$resource',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Resource.findByIdAndUpdate(resourceId, {
      averageRating: Math.round(stats[0].avgRating * 100) / 100,
      reviewCount: stats[0].count,
    });
  } else {
    await Resource.findByIdAndUpdate(resourceId, {
      averageRating: 0,
      reviewCount: 0,
    });
  }
};

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;
