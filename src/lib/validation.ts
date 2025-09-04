import { z } from 'zod';

// User validation schemas
export const userSignupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  organizationName: z.string().min(2, 'Organization name must be at least 2 characters').optional(),
});

export const userLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const userUpdateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email address').optional(),
});

// Organization validation schemas
export const organizationCreateSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
  description: z.string().optional(),
  domain: z.string().email('Invalid domain format').optional(),
});

export const organizationInviteSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['MEMBER', 'ADMIN']).default('MEMBER'),
});

export const organizationUpdateSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters').optional(),
  description: z.string().optional(),
  domain: z.string().email('Invalid domain format').optional(),
});

// Team validation schemas
export const teamCreateSchema = z.object({
  name: z.string().min(2, 'Team name must be at least 2 characters'),
  description: z.string().optional(),
});

export const teamUpdateSchema = z.object({
  name: z.string().min(2, 'Team name must be at least 2 characters').optional(),
  description: z.string().optional(),
});

export const teamMemberSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  role: z.enum(['MEMBER', 'ADMIN', 'OWNER']).default('MEMBER'),
});

// Call validation schemas
export const callCreateSchema = z.object({
  title: z.string().min(2, 'Call title must be at least 2 characters'),
  description: z.string().optional(),
  scheduledFor: z.string().datetime('Invalid date format').optional(),
  teamId: z.string().optional(),
  participants: z.array(z.string().email('Invalid email address')).optional(),
});

export const callUpdateSchema = z.object({
  title: z.string().min(2, 'Call title must be at least 2 characters').optional(),
  description: z.string().optional(),
  scheduledFor: z.string().datetime('Invalid date format').optional(),
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'EXPIRED', 'CANCELLED']).optional(),
  duration: z.number().positive('Duration must be positive').optional(),
  recordingUrl: z.string().url('Invalid URL format').optional(),
  transcript: z.string().optional(),
  sentiment: z.enum(['POSITIVE', 'NEGATIVE', 'NEUTRAL', 'MIXED']).optional(),
});

// Note validation schemas
export const noteCreateSchema = z.object({
  content: z.string().min(1, 'Note content is required'),
});

export const noteUpdateSchema = z.object({
  content: z.string().min(1, 'Note content is required'),
});

// Insight validation schemas
export const insightCreateSchema = z.object({
  type: z.enum(['ACTION_ITEM', 'SENTIMENT_ANALYSIS', 'KEY_TOPIC', 'FOLLOW_UP', 'OBJECTION', 'OPPORTUNITY']),
  content: z.string().min(1, 'Insight content is required'),
  confidence: z.number().min(0).max(1, 'Confidence must be between 0 and 1'),
  timestamp: z.number().min(0, 'Timestamp must be positive'),
});

// File upload validation schemas
export const fileUploadSchema = z.object({
  file: z.instanceof(File),
  callId: z.string().min(1, 'Call ID is required'),
  fileType: z.enum(['recording', 'transcript', 'summary', 'notes']),
});

// Pagination and filtering schemas
export const paginationSchema = z.object({
  page: z.number().min(1, 'Page must be at least 1').default(1),
  limit: z.number().min(1).max(100, 'Limit must be between 1 and 100').default(20),
  search: z.string().optional(),
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'EXPIRED', 'CANCELLED']).optional(),
  startDate: z.string().datetime('Invalid start date').optional(),
  endDate: z.string().datetime('Invalid end date').optional(),
});

// Analytics validation schemas
export const analyticsSchema = z.object({
  days: z.number().min(1).max(365, 'Days must be between 1 and 365').default(30),
  teamId: z.string().optional(),
  userId: z.string().optional(),
});

// Validation helper functions
export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; errors: string[] } {
  try {
    const validatedData = schema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(err => err.message);
      return { success: false, errors };
    }
    return { success: false, errors: ['Validation failed'] };
  }
}

export function validatePartialInput<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: Partial<T> } | { success: false; errors: string[] } {
  try {
    const validatedData = schema.partial().parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(err => err.message);
      return { success: false, errors };
    }
    return { success: false, errors: ['Validation failed'] };
  }
}

// Error handling utilities
export class ValidationError extends Error {
  constructor(public errors: string[]) {
    super('Validation failed');
    this.name = 'ValidationError';
  }
}

export class AuthorizationError extends Error {
  constructor(message: string = 'Unauthorized') {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends Error {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  constructor(message: string = 'Resource conflict') {
    super(message);
    this.name = 'ConflictError';
  }
}

// Response helper functions
export function createErrorResponse(error: Error, status: number = 500) {
  return {
    error: error.message,
    ...(error instanceof ValidationError && { details: error.errors }),
  };
}

export function createSuccessResponse<T>(data: T, message?: string) {
  return {
    success: true,
    data,
    ...(message && { message }),
  };
} 