const express = require('express');
const { updateReview, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { reviewBodySchema } = require('../validators/reviewValidator');

const router = express.Router();

router.use(protect);

router.put('/:id', validate(reviewBodySchema), updateReview);
router.delete('/:id', deleteReview);

module.exports = router;
