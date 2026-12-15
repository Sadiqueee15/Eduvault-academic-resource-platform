const { z } = require('zod');

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
  college: z
    .string()
    .trim()
    .min(2, 'College name must be at least 2 characters')
    .max(150, 'College name cannot exceed 150 characters'),
  branch: z.string().trim().min(2, 'Branch is required').max(100),
  semester: z.coerce.number().int().min(1).max(12),
  avatar: z.string().trim().url('Avatar must be a valid URL').or(z.literal('')).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string({ required_error: 'Current password is required' }).min(1),
  newPassword: z
    .string({ required_error: 'New password is required' })
    .min(8, 'New password must be at least 8 characters')
    .max(72, 'New password cannot exceed 72 characters')
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
});

module.exports = { updateProfileSchema, changePasswordSchema };
