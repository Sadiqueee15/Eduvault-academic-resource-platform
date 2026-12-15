import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(true),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
    email: z.string().trim().email('Please enter a valid email address'),
    college: z.string().trim().min(2, 'College or university name is required').max(150),
    branch: z.string().trim().min(2, 'Please select or enter your branch').max(100),
    semester: z.coerce.number().int().min(1, 'Select semester').max(12),
    password: z
      .string()
      .min(8, 'Minimum 8 characters required')
      .regex(/[A-Z]/, 'Include at least 1 uppercase letter')
      .regex(/[a-z]/, 'Include at least 1 lowercase letter')
      .regex(/[0-9]/, 'Include at least 1 number'),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the terms of service' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const resourceFormSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  subject: z.string().trim().min(2, 'Subject is required').max(120),
  branch: z.string().trim().min(2, 'Branch is required').max(100),
  semester: z.coerce.number().int().min(1).max(12),
  category: z.string().trim().min(2, 'Category is required').max(80),
  academicYear: z.string().trim().min(4, 'Academic year is required').max(20),
  tags: z.string().optional().default(''),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  college: z.string().trim().min(2, 'College is required').max(150),
  branch: z.string().trim().min(2, 'Branch is required').max(100),
  semester: z.coerce.number().int().min(1).max(12),
  avatar: z.string().trim().url('Must be a valid URL').or(z.literal('')).optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Minimum 8 characters required')
      .regex(/[A-Z]/, 'Include at least 1 uppercase letter')
      .regex(/[a-z]/, 'Include at least 1 lowercase letter')
      .regex(/[0-9]/, 'Include at least 1 number'),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'New passwords do not match',
    path: ['confirmNewPassword'],
  });

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Please choose a rating').max(5),
  comment: z.string().trim().min(3, 'Review must be at least 3 characters').max(1000),
});
