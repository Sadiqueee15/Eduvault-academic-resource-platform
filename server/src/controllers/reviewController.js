const Review = require('../models/Review');
const { Resource, RESOURCE_STATUS } = require('../models/Resource');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getResourceReviews = asyncHandler(async (req, res) => {
  const { resourceId } = req.params;
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const resource = await Resource.findOne({
    _id: resourceId,
    status: RESOURCE_STATUS.APPROVED,
  });
  if (!resource) {
    throw new ApiError(404, 'Approved resource not found.');
  }

  const [reviews, total] = await Promise.all([
    Review.find({ resource: resourceId })
      .populate('user', 'name college branch semester avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments({ resource: resourceId }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      reviews,
      averageRating: resource.averageRating,
      reviewCount: resource.reviewCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

const createReview = asyncHandler(async (req, res) => {
  const { resourceId } = req.params;
  const { rating, comment } = req.body;

  const resource = await Resource.findOne({
    _id: resourceId,
    status: RESOURCE_STATUS.APPROVED,
  });

  if (!resource) {
    throw new ApiError(404, 'Only approved resources can be reviewed.');
  }

  const existing = await Review.findOne({
    user: req.user._id,
    resource: resourceId,
  });

  if (existing) {
    throw new ApiError(409, 'You have already reviewed this resource. You can edit your existing review.');
  }

  const review = await Review.create({
    user: req.user._id,
    resource: resourceId,
    rating,
    comment,
  });

  await Review.recalculateResourceRating(resourceId);

  const populated = await Review.findById(review._id)
    .populate('user', 'name college branch semester avatar')
    .lean();

  res.status(201).json({
    success: true,
    message: 'Review submitted successfully.',
    data: { review: populated },
  });
});

const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  if (review.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only edit your own review.');
  }

  review.rating = req.body.rating;
  review.comment = req.body.comment;
  await review.save();

  await Review.recalculateResourceRating(review.resource);

  const populated = await Review.findById(review._id)
    .populate('user', 'name college branch semester avatar')
    .lean();

  res.status(200).json({
    success: true,
    message: 'Review updated successfully.',
    data: { review: populated },
  });
});

const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  const isOwner = review.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to delete this review.');
  }

  const resourceId = review.resource;
  await review.deleteOne();
  await Review.recalculateResourceRating(resourceId);

  res.status(200).json({
    success: true,
    message: 'Review deleted successfully.',
  });
});

module.exports = {
  getResourceReviews,
  createReview,
  updateReview,
  deleteReview,
};
