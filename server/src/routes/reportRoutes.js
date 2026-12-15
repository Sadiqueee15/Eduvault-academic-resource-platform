const express = require('express');
const { createReport, getMyReports } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createReportSchema } = require('../validators/reportValidator');

const router = express.Router();

router.use(protect);

router.post('/', validate(createReportSchema), createReport);
router.get('/my-reports', getMyReports);

module.exports = router;
