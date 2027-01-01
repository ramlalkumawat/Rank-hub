export type UserRole = 'STUDENT' | 'CONTENT_EDITOR' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING_DELETION';
export type Language = 'EN' | 'HI';

export type QuestionType =
  | 'SINGLE_CHOICE'
  | 'MULTI_CHOICE'
  | 'NUMERICAL'
  | 'TRUE_FALSE'
  | 'PASSAGE_BASED';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type TestType =
  | 'FULL_LENGTH'
  | 'SECTIONAL'
  | 'SUBJECT'
  | 'TOPIC'
  | 'PYQ'
  | 'PRACTICE'
  | 'LIVE_SCHEDULED';

export type TestStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED';
export type AttemptStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'EVALUATED' | 'ABANDONED';

export type PaletteStatus =
  | 'NOT_VISITED'
  | 'NOT_ANSWERED'
  | 'ANSWERED'
  | 'MARKED_REVIEW'
  | 'ANSWERED_MARKED_REVIEW';

export type BookmarkTargetType =
  | 'QUESTION'
  | 'STUDY_MATERIAL'
  | 'CURRENT_AFFAIR'
  | 'ARTICLE'
  | 'TEST';

export type ConfidenceTier = 'INSUFFICIENT' | 'LOW' | 'MEDIUM' | 'HIGH';

export interface ApiPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  serverNow: string;
}

export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
  meta?: Partial<ApiPaginationMeta> & { serverNow?: string };
  requestId?: string;
}

export interface ApiErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown[];
  };
  requestId?: string;
}

export interface AuthUserDto {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  profile: {
    fullName: string;
    displayName: string;
    preferredLanguage: Language;
    preferredTestLanguage: Language;
    avatarUrl: string | null;
    dailyGoalMinutes: number;
    dailyGoalQuestions: number;
    showOnPublicLeaderboard: boolean;
    onboardingCompleted: boolean;
  };
}
