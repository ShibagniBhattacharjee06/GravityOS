import { z } from 'zod';

export const RegisterUserSchema = z.object({
  email: z.string().email('Invalid email address format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one numeric digit'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  organization: z.string().optional(),
  role: z.enum(['ENGINEER', 'RESEARCHER', 'STUDENT']).default('ENGINEER'),
});

export const LoginUserSchema = z.object({
  email: z.string().email('Invalid email address format'),
  password: z.string().min(1, 'Password is required'),
});

export const GoogleAuthSchema = z.object({
  idToken: z.string().min(1, 'Google ID Token is required'),
  organization: z.string().optional(),
  role: z.enum(['ENGINEER', 'RESEARCHER', 'STUDENT']).default('ENGINEER'),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh Token is required'),
});

export type RegisterUserDTO = z.infer<typeof RegisterUserSchema>;
export type LoginUserDTO = z.infer<typeof LoginUserSchema>;
export type GoogleAuthDTO = z.infer<typeof GoogleAuthSchema>;
export type RefreshTokenDTO = z.infer<typeof RefreshTokenSchema>;
