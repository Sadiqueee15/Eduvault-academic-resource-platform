const express = require('express');
const {
  getBookmarks,
  addBookmark,
  removeBookmark,
} = require('../controllers/bookmarkController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getBookmarks);
router.post('/:resourceId', addBookmark);
router.delete('/:resourceId', removeBookmark);

module.exports = router;
