const Taxonomy = require('../models/Taxonomy');
const { slugify } = require('./sanitize');

const DEFAULT_CATEGORIES = [
  { name: 'Lecture Notes', description: 'Classroom and professor lecture notes' },
  { name: 'Subject Notes', description: 'Comprehensive unit-wise subject notes' },
  { name: 'Question Papers', description: 'Previous-year university and mid-term papers' },
  { name: 'Presentations', description: 'Slide decks and seminar PPTs' },
  { name: 'Assignments', description: 'Solved and reference coursework assignments' },
  { name: 'Practical Files', description: 'Lab manuals, code records, and experiment reports' },
  { name: 'Reference Materials', description: 'Handbooks, cheat sheets, and reference guides' },
  { name: 'Study Materials', description: 'Curated exam prep and syllabus bundles' },
];

const DEFAULT_SUBJECTS = [
  'Data Structures & Algorithms',
  'Database Management Systems',
  'Operating Systems',
  'Computer Networks',
  'Software Engineering',
  'Object-Oriented Programming',
  'Web Development',
  'Machine Learning',
  'Discrete Mathematics',
  'Computer Architecture',
];

const DEFAULT_BRANCHES = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Artificial Intelligence & Data Science',
];

const seedDefaultTaxonomies = async () => {
  const existingCount = await Taxonomy.countDocuments();
  if (existingCount > 0) return;

  const docs = [
    ...DEFAULT_CATEGORIES.map((c) => ({
      name: c.name,
      slug: slugify(c.name),
      type: 'category',
      description: c.description,
    })),
    ...DEFAULT_SUBJECTS.map((name) => ({
      name,
      slug: slugify(name),
      type: 'subject',
    })),
    ...DEFAULT_BRANCHES.map((name) => ({
      name,
      slug: slugify(name),
      type: 'branch',
    })),
  ];

  await Taxonomy.insertMany(docs, { ordered: false }).catch(() => {});
};

module.exports = {
  seedDefaultTaxonomies,
  DEFAULT_CATEGORIES,
  DEFAULT_SUBJECTS,
  DEFAULT_BRANCHES,
};
