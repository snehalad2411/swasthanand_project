/**
 * Zod Validation Schemas
 * 
 * Central location for all form validation schemas across the app.
 * These schemas are used with react-hook-form via @hookform/resolvers/zod.
 */
import { z } from 'zod';

// ─── Auth Schemas ────────────────────────────────────────────────────────────

export const phoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
});

export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, 'OTP must be exactly 6 digits')
    .regex(/^\d{6}$/, 'OTP must contain only digits'),
});

export const passwordSchema = z.object({
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
});

export const registrationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must be less than 60 characters'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
  pincode: z
    .string()
    .regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  state: z.string().min(1, 'State is required'),
  district: z.string().min(1, 'District is required'),
  village: z.string().min(1, 'Village / Area is required'),
  landMark: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

// ─── Checkout Schema ─────────────────────────────────────────────────────────

export const checkoutSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Full name is required'),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  pincode: z
    .string()
    .regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  state: z.string().min(1, 'State is required'),
  district: z.string().min(1, 'District is required'),
  village: z.string().min(1, 'Village / Locality is required'),
  landMark: z.string().optional(),
});

// ─── TypeScript Type Exports ─────────────────────────────────────────────────

export type PhoneFormData = z.infer<typeof phoneSchema>;
export type OtpFormData = z.infer<typeof otpSchema>;
export type PasswordFormData = z.infer<typeof passwordSchema>;
export type RegistrationFormData = z.infer<typeof registrationSchema>;
export type CheckoutFormData = z.infer<typeof checkoutSchema>;
