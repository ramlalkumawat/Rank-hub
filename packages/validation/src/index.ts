import { z } from 'zod';

export const languageSchema = z.enum(['EN', 'HI']);

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(255),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
  preferredLanguage: languageSchema.default('EN'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16).max(256),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const saveAnswerSchema = z.object({
  questionId: z.string().uuid(),
  sectionId: z.string().uuid(),
  selectedOptionIds: z.array(z.string().uuid()).max(10).default([]),
  numericalResponse: z
    .string()
    .trim()
    .regex(/^-?\d+(\.\d{1,4})?$/, 'Enter a valid number')
    .nullable()
    .optional(),
  paletteStatus: z.enum([
    'NOT_VISITED',
    'NOT_ANSWERED',
    'ANSWERED',
    'MARKED_REVIEW',
    'ANSWERED_MARKED_REVIEW',
  ]),
  timeSpentSeconds: z.number().int().min(0).max(86400).default(0),
  clientSeq: z.number().int().min(0),
});

export const saveAnswersBatchSchema = z.object({
  answers: z.array(saveAnswerSchema).min(1).max(100),
});

export const submitAttemptSchema = z.object({
  idempotencyKey: z.string().trim().min(8).max(80),
  finalAnswers: z.array(saveAnswerSchema).max(300).optional(),
});

export const studyTaskCreateSchema = z.object({
  title: z.string().trim().min(2).max(140),
  examId: z.string().uuid().optional().nullable(),
  subjectId: z.string().uuid().optional().nullable(),
  topicId: z.string().uuid().optional().nullable(),
  taskType: z
    .enum([
      'TOPIC_STUDY',
      'QUESTION_PRACTICE',
      'MOCK_TEST',
      'PYQ_SOLVE',
      'REVISION',
      'CURRENT_AFFAIRS',
      'CUSTOM',
    ])
    .default('CUSTOM'),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  goalValue: z.number().int().min(1).max(500).optional().nullable(),
  unit: z.string().trim().max(24).optional().nullable(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
});

export const bookmarkCreateSchema = z.object({
  targetType: z.enum(['QUESTION', 'STUDY_MATERIAL', 'CURRENT_AFFAIR', 'ARTICLE', 'TEST']),
  targetId: z.string().uuid(),
  note: z.string().trim().max(500).optional().nullable(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  subject: z.string().trim().min(5).max(120),
  message: z.string().trim().min(20).max(2000),
  website: z.string().max(0).optional(), // honeypot
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SaveAnswerInput = z.infer<typeof saveAnswerSchema>;
export type SubmitAttemptInput = z.infer<typeof submitAttemptSchema>;
export type StudyTaskCreateInput = z.infer<typeof studyTaskCreateSchema>;
export type BookmarkCreateInput = z.infer<typeof bookmarkCreateSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
