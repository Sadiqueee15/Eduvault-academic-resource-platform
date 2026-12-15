const express = require('express');
const {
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
} = require('../controllers/resourceController');
const {
  getResourceReviews,
  createReview,
} = require('../controllers/reviewController');
const { protect, optionalAuth } = require('../middleware/auth');
const { uploadLimiter } = require('../middleware/rateLimiter');
const { uploadMiddleware } = require('../middleware/upload');
const { validate } = require('../middleware/validate');
const {
  createResourceSchema,
  updateResourceSchema,
  listResourcesQuerySchema,
} = require('../validators/resourceValidator');
const { reviewBodySchema } = require('../validators/reviewValidator');

const router = express.Router();

// Static & aggregate routes first so they are not captured by :id
router.get('/trending', getTrendingResources);
router.get('/recent', getRecentResources);
router.get('/stats', getPublicStats);
router.get('/my-uploads', protect, getMyUploads);

router.get('/', optionalAuth, validate(listResourcesQuerySchema, 'query'), getResources);
router.post(
  '/',
  protect,
  uploadLimiter,
  uploadMiddleware.single('file'),
  validate(createResourceSchema),
  createResource
);

router.get('/:id', optionalAuth, getResourceById);
router.put(
  '/:id',
  protect,
  uploadMiddleware.single('file'),
  validate(updateResourceSchema),
  updateResource
);
router.delete('/:id', protect, deleteResource);

router.post('/:id/download', protect, downloadResource);
router.get('/:id/preview', optionalAuth, previewResource);

router.get('/:resourceId/reviews', getResourceReviews);
router.post('/:resourceId/reviews', protect, validate(reviewBodySchema), createReview);

module.exports = router;
