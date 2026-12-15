const { z } = require('zod');
const { REPORT_REASONS, REPORT_STATUS } = require('../models/Report');

const createReportSchema = z.object({
  resourceId: z.string({ required_error: 'Resource ID is required' }).trim().min(1),
  reason: z.enum(REPORT_REASONS, {
    errorMap: () => ({ message: 'Please select a valid report reason' }),
  }),
  description: z
    .string()
    .trim()
    .max(1000, 'Description cannot exceed 1000 characters')
    .optional()
    .default(''),
});

const updateReportSchema = z.object({
  status: z.enum(Object.values(REPORT_STATUS)),
  resolutionNote: z
    .string()
    .trim()
    .max(500, 'Resolution note cannot exceed 500 characters')
    .optional()
    .default(''),
});

module.exports = { createReportSchema, updateReportSchema };
