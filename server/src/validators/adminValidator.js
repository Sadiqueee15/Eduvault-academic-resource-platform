const { z } = require('zod');

const rejectResourceSchema = z.object({
  reason: z
    .string({ required_error: 'Rejection reason is required' })
    .trim()
    .min(5, 'Please provide a clear rejection reason (at least 5 characters)')
    .max(500, 'Rejection reason cannot exceed 500 characters'),
});

const updateUserStatusSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive boolean is required' }),
});

const taxonomyBodySchema = z.object({
  name: z.string().trim().min(2).max(100),
  type: z.enum(['category', 'subject', 'branch']),
  description: z.string().trim().max(300).optional().default(''),
});

module.exports = { rejectResourceSchema, updateUserStatusSchema, taxonomyBodySchema };
