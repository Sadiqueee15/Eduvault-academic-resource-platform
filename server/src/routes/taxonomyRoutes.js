const express = require('express');
const { getTaxonomies } = require('../controllers/taxonomyController');

const router = express.Router();

router.get('/', getTaxonomies);

module.exports = router;
