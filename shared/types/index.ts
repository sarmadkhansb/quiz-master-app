/**
 * Shared TypeScript type definitions
 * Used across mobile app, admin panel, and cloud functions
 */

export type UserRole = 'admin' | 'user';

export type QuizStatus = 'draft' | 'published' | 'scheduled';

export interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  createdAt: Date;
  totalScore: number;
  quizzesCompleted: number;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  category: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  status: QuizStatus;
  publishedAt?: Date;
  scheduledStartDate?: Date;
  scheduledEndDate?: Date;
  questionCount: number;
  pointsPerQuestion: number;
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  questionText: string;
  options: [string, string, string, string]; // Exactly 4 options
  correctAnswerIndex: 0 | 1 | 2 | 3;
  explanation: string;
  order: number;
}

export interface Answer {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  answers: Answer[];
  score: number;
  completedAt: Date;
  timeSpent: number; // in seconds
}

export interface UserQuizStats {
  userId: string;
  quizId: string;
  attemptCount: number;
  bestScore: number;
  lastAttemptDate: Date;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  totalScore: number;
  quizzesCompleted: number;
  rank: number;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  quizCount: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Form types for admin panel
export interface QuizFormData {
  title: string;
  description: string;
  category: string;
  pointsPerQuestion: number;
  status: QuizStatus;
  scheduledStartDate?: Date;
  scheduledEndDate?: Date;
}

export interface QuestionFormData {
  questionText: string;
  options: [string, string, string, string];
  correctAnswerIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

// Authentication types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  username: string;
}

export interface AuthUser {
  uid: string;
  email: string;
  role: UserRole;
}

// Firestore collection names (constants)
export const COLLECTIONS = {
  USERS: 'users',
  QUIZZES: 'quizzes',
  QUESTIONS: 'questions',
  QUIZ_ATTEMPTS: 'quizAttempts',
  USER_QUIZ_STATS: 'userQuizStats',
  CATEGORIES: 'categories',
} as const;

// Error types
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// Validation helpers
export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 8,
  MIN_USERNAME_LENGTH: 3,
  MAX_USERNAME_LENGTH: 30,
  MIN_QUIZ_TITLE_LENGTH: 5,
  MAX_QUIZ_TITLE_LENGTH: 100,
  MIN_QUESTION_LENGTH: 10,
  MAX_QUESTION_LENGTH: 500,
  MIN_OPTION_LENGTH: 1,
  MAX_OPTION_LENGTH: 200,
  MIN_EXPLANATION_LENGTH: 10,
  MAX_EXPLANATION_LENGTH: 1000,
  QUIZ_OPTIONS_COUNT: 4,
} as const;
