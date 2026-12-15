const Taxonomy = require('../models/Taxonomy');
const asyncHandler = require('../utils/asyncHandler');
const { seedDefaultTaxonomies } = require('../utils/seedDefaults');

const getTaxonomies = asyncHandler(async (_req, res) => {
  await seedDefaultTaxonomies();

  const items = await Taxonomy.find({ isActive: true }).sort({ name: 1 }).lean();

  const categories = items.filter((i) => i.type === 'category');
  const subjects = items.filter((i) => i.type === 'subject');
  const branches = items.filter((i) => i.type === 'branch');

  res.status(200).json({
    success: true,
    data: {
      categories,
      subjects,
      branches,
    },
  });
});

module.exports = { getTaxonomies };
