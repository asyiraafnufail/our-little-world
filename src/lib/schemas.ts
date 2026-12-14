import { z } from 'zod';

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean(),
});

export const signUpSchema = z
  .object({
    displayName: z.string().trim().min(1, 'Display name is required').max(60),
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
    rememberMe: z.boolean(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const createCoupleSchema = z.object({
  name: z.string().trim().min(1, 'Couple space name is required').max(80),
  relationshipStartDate: z
    .string()
    .trim()
    .refine((v) => v === '' || isoDateRegex.test(v), {
      message: 'Use YYYY-MM-DD format',
    }),
});

export const acceptInviteSchema = z.object({
  token: z.string().trim().min(8, 'Enter the full invitation code'),
});

export const memoryFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().trim().max(2000),
  memoryDate: z
    .string()
    .trim()
    .regex(isoDateRegex, 'Use YYYY-MM-DD format'),
});

export const albumFormSchema = z.object({
  title: z.string().trim().min(1, 'Album title is required').max(80),
  description: z.string().trim().max(400),
});

export const specialDateFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(80),
  eventDate: z
    .string()
    .trim()
    .regex(isoDateRegex, 'Use YYYY-MM-DD format'),
  repeatYearly: z.boolean(),
});
