const { z } = require('zod');

const parseTags = (val) => {
  if (Array.isArray(val)) {
    return val
      .map((t) => String(t).trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 10);
  }
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 10);
  }
  return [];
};

const createResourceSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description cannot exceed 2000 characters'),
  subject: z
    .string({ required_error: 'Subject is required' })
    .trim()
    .min(2, 'Subject is required')
    .max(120, 'Subject cannot exceed 120 characters'),
  branch: z
    .string({ required_error: 'Branch is required' })
    .trim()
    .min(2, 'Branch is required')
    .max(100, 'Branch cannot exceed 100 characters'),
  semester: z.coerce
    .number({ required_error: 'Semester is required' })
    .int('Semester must be an integer')
    .min(1, 'Semester must be between 1 and 12')
    .max(12, 'Semester must be between 1 and 12'),
  category: z
    .string({ required_error: 'Category is required' })
    .trim()
    .min(2, 'Category is required')
    .max(80, 'Category cannot exceed 80 characters'),
  academicYear: z
    .string({ required_error: 'Academic year is required' })
    .trim()
    .min(4, 'Academic year is required')
    .max(20, 'Academic year cannot exceed 20 characters'),
  tags: z.preprocess(parseTags, z.array(z.string().max(30)).max(10)).optional().default([]),
  resourceType: z.string().trim().toUpperCase().optional(),
});

const updateResourceSchema = createResourceSchema.partial();

const listResourcesQuerySchema = z.object({
  search: z.string().trim().max(150).optional(),
  branch: z.string().trim().max(100).optional(),
  semester: z.coerce.number().int().min(1).max(12).optional(),
  subject: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  resourceType: z.enum(['PDF', 'PPT', 'PPTX', 'DOC', 'DOCX']).optional(),
  academicYear: z.string().trim().max(20).optional(),
  sort: z.enum(['latest', 'downloads', 'rating', 'alphabetical']).optional().default('latest'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(12),
});

module.exports = {
  createResourceSchema,
  updateResourceSchema,
  listResourcesQuerySchema,
};
