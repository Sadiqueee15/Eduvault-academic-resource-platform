const express = require('express');
const {
  getDashboardStats,
  getAdminResources,
  approveResource,
  rejectResource,
  deleteAdminResource,
  getUsers,
  updateUserStatus,
  deleteUser,
  getReports,
  updateReportStatus,
  getAnalytics,
  createTaxonomy,
  deleteTaxonomy,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  rejectResourceSchema,
  updateUserStatusSchema,
  taxonomyBodySchema,
} = require('../validators/adminValidator');
const { updateReportSchema } = require('../validators/reportValidator');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/analytics', getAnalytics);

router.get('/resources', getAdminResources);
router.patch('/resources/:id/approve', approveResource);
router.patch('/resources/:id/reject', validate(rejectResourceSchema), rejectResource);
router.delete('/resources/:id', deleteAdminResource);

router.get('/users', getUsers);
router.patch('/users/:id/status', validate(updateUserStatusSchema), updateUserStatus);
router.delete('/users/:id', deleteUser);

router.get('/reports', getReports);
router.patch('/reports/:id', validate(updateReportSchema), updateReportStatus);

router.post('/taxonomies', validate(taxonomyBodySchema), createTaxonomy);
router.delete('/taxonomies/:id', deleteTaxonomy);

module.exports = router;
