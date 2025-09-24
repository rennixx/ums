import {
  EnrollmentStatus,
  WaitlistStatus,
  PriorityType,
  CartStatus,
} from '@prisma/client';

// Simple interfaces for testing
export interface CreateEnrollmentRequest {
  studentId: string;
  sectionId: string;
  bypassValidation?: boolean;
  bypassReason?: string;
  allowWaitlist?: boolean;
  priorityType?: PriorityType;
}

export interface EnrollmentResponse {
  id: string;
  studentId: string;
  sectionId: string;
  status: EnrollmentStatus;
  enrolledAt: Date;
  droppedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface WaitlistEntry {
  id: string;
  studentId: string;
  sectionId: string;
  status: WaitlistStatus;
  priorityType: PriorityType;
  position: number;
  addedAt: Date;
  estimatedEnrollmentDate?: Date;
}

export interface EnrollmentCart {
  id: string;
  studentId: string;
  status: CartStatus;
  totalCredits: number;
  items: EnrollmentCartItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface EnrollmentCartItem {
  id: string;
  cartId: string;
  sectionId: string;
  priority: number;
  addedAt: Date;
  section?: {
    id: string;
    sectionCode: string;
    capacity: number;
    enrolled: number;
    course: {
      id: string;
      code: string;
      name: string;
      creditHours: number;
    };
  };
}

export interface ValidationResult {
  isValid: boolean;
  canEnroll: boolean;
  canWaitlist: boolean;
  issues: ValidationIssue[];
  warnings: ValidationIssue[];
  capacity: {
    current: number;
    maximum: number;
    waitlistCount: number;
    available: number;
  };
}

export interface ValidationIssue {
  type: string;
  severity: 'ERROR' | 'WARNING' | 'INFO';
  message: string;
  relatedCourse?: string;
  suggestion?: string;
  bypassable?: boolean;
}

export interface EnrollmentSearchParams {
  studentId?: string;
  sectionId?: string;
  courseId?: string;
  semesterId?: string;
  departmentId?: string;
  status?: EnrollmentStatus;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface BatchEnrollmentRequest {
  enrollments: CreateEnrollmentRequest[];
  continueOnError?: boolean;
  sendNotifications?: boolean;
}

export interface BatchEnrollmentResult {
  totalProcessed: number;
  successful: number;
  failed: number;
  waitlisted: number;
  results: Array<{
    studentId: string;
    sectionId: string;
    status: 'success' | 'failed' | 'waitlisted';
    enrollmentId?: string;
    waitlistId?: string;
    error?: string;
    warnings?: string[];
  }>;
}