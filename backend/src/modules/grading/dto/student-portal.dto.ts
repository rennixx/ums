import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsString, 
  IsNumber, 
  IsArray, 
  IsBoolean, 
  IsOptional, 
  IsEnum, 
  ValidateNested, 
  Min, 
  Max, 
  IsNotEmpty,
  IsEmail,
  IsDateString,
  IsObject,
  IsUUID
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

// Enums
export enum AlertType {
  LOW_GRADE = 'LOW_GRADE',
  MISSING_ASSIGNMENT = 'MISSING_ASSIGNMENT',
  IMPROVEMENT_NEEDED = 'IMPROVEMENT_NEEDED',
  FAILING = 'FAILING',
  ACADEMIC_PROBATION = 'ACADEMIC_PROBATION'
}

export enum AlertSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum AcademicStanding {
  GOOD_STANDING = 'GOOD_STANDING',
  PROBATION = 'PROBATION',
  SUSPENSION = 'SUSPENSION',
  DEAN_LIST = 'DEAN_LIST',
  HONORS = 'HONORS'
}

export enum TrendDirection {
  IMPROVING = 'IMPROVING',
  DECLINING = 'DECLINING',
  STABLE = 'STABLE'
}

export enum ReportFormat {
  PDF = 'PDF',
  HTML = 'HTML',
  CSV = 'CSV'
}

export enum AchievementType {
  HIGH_GRADE = 'HIGH_GRADE',
  IMPROVEMENT = 'IMPROVEMENT',
  PERFECT_ATTENDANCE = 'PERFECT_ATTENDANCE',
  EARLY_SUBMISSION = 'EARLY_SUBMISSION'
}

export enum DisputeStatus {
  PENDING = 'PENDING',
  UNDER_REVIEW = 'UNDER_REVIEW',
  RESOLVED = 'RESOLVED',
  REJECTED = 'REJECTED'
}

// Grade Search DTO
export class GradeSearchDto {
  @ApiPropertyOptional({ description: 'Course ID filter' })
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiPropertyOptional({ description: 'Semester filter' })
  @IsOptional()
  @IsString()
  semester?: string;

  @ApiPropertyOptional({ description: 'Year filter' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  year?: number;

  @ApiPropertyOptional({ description: 'Assessment category filter' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Start date for date range filter' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for date range filter' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Include detailed feedback' })
  @IsOptional()
  @IsBoolean()
  includeDetails?: boolean = false;

  @ApiPropertyOptional({ description: 'Page number', minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Items per page', minimum: 1, maximum: 100, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

// Grade Dispute DTO
export class SubmitGradeDisputeDto {
  @ApiProperty({ description: 'Assessment ID to dispute' })
  @IsString()
  @IsNotEmpty()
  assessmentId: string;

  @ApiProperty({ description: 'Reason for the dispute' })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiPropertyOptional({ description: 'Supporting evidence or documentation' })
  @IsOptional()
  @IsString()
  evidence?: string;

  @ApiPropertyOptional({ description: 'Expected grade or outcome' })
  @IsOptional()
  @IsString()
  expectedOutcome?: string;
}

// Parent Access DTO
export class GrantParentAccessDto {
  @ApiProperty({ description: 'Parent email address' })
  @IsEmail()
  parentEmail: string;

  @ApiProperty({ description: 'Relationship to student' })
  @IsString()
  @IsNotEmpty()
  relationship: string;

  @ApiPropertyOptional({ description: 'Permission to view grades', default: true })
  @IsOptional()
  @IsBoolean()
  viewGrades?: boolean = true;

  @ApiPropertyOptional({ description: 'Permission to view attendance', default: true })
  @IsOptional()
  @IsBoolean()
  viewAttendance?: boolean = true;

  @ApiPropertyOptional({ description: 'Permission to view progress', default: true })
  @IsOptional()
  @IsBoolean()
  viewProgress?: boolean = true;

  @ApiPropertyOptional({ description: 'Permission to receive bulletins', default: false })
  @IsOptional()
  @IsBoolean()
  receiveBulletins?: boolean = false;

  @ApiPropertyOptional({ description: 'Permission to contact instructors', default: false })
  @IsOptional()
  @IsBoolean()
  contactInstructors?: boolean = false;

  @ApiPropertyOptional({ description: 'Access expiry date' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}

// Academic Goal DTO
export class SetAcademicGoalDto {
  @ApiProperty({ description: 'Goal title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Target grade percentage', minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  targetGrade: number;

  @ApiPropertyOptional({ description: 'Specific course ID (optional for overall goals)' })
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiProperty({ description: 'Goal deadline' })
  @IsDateString()
  deadline: string;

  @ApiPropertyOptional({ description: 'Goal description or notes' })
  @IsOptional()
  @IsString()
  description?: string;
}

// Report Generation DTO
export class GenerateReportDto {
  @ApiProperty({ description: 'Report format', enum: ReportFormat })
  @IsEnum(ReportFormat)
  format: ReportFormat;

  @ApiPropertyOptional({ description: 'Include instructor comments and feedback' })
  @IsOptional()
  @IsBoolean()
  includeComments?: boolean = true;

  @ApiPropertyOptional({ description: 'Include grade trends and analytics' })
  @IsOptional()
  @IsBoolean()
  includeTrends?: boolean = true;

  @ApiPropertyOptional({ description: 'Include attendance data' })
  @IsOptional()
  @IsBoolean()
  includeAttendance?: boolean = false;

  @ApiPropertyOptional({ description: 'Specific course IDs to include', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  courseIds?: string[];

  @ApiPropertyOptional({ description: 'Start date for report data' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for report data' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

// Response DTOs
export class RubricGradeDetailsDto {
  @ApiProperty({ description: 'Rubric ID' })
  rubricId: string;

  @ApiProperty({ description: 'Rubric title' })
  rubricTitle: string;

  @ApiProperty({ description: 'Criteria scores breakdown' })
  criteriaScores: Array<{
    criterionName: string;
    levelAchieved: string;
    pointsEarned: number;
    pointsPossible: number;
    feedback: string;
  }>;

  @ApiProperty({ description: 'Overall rubric feedback' })
  overallFeedback: string;

  @ApiProperty({ description: 'Identified strengths', type: [String] })
  strengths: string[];

  @ApiProperty({ description: 'Areas for improvement', type: [String] })
  improvements: string[];
}

export class StudentGradeDto {
  @ApiProperty({ description: 'Grade ID' })
  id: string;

  @ApiProperty({ description: 'Course ID' })
  courseId: string;

  @ApiProperty({ description: 'Course name' })
  courseName: string;

  @ApiProperty({ description: 'Course code' })
  courseCode: string;

  @ApiProperty({ description: 'Semester' })
  semester: string;

  @ApiProperty({ description: 'Academic year' })
  year: number;

  @ApiProperty({ description: 'Instructor name' })
  instructorName: string;

  @ApiProperty({ description: 'Assessment ID' })
  assessmentId: string;

  @ApiProperty({ description: 'Assessment name' })
  assessmentName: string;

  @ApiProperty({ description: 'Assessment type' })
  assessmentType: string;

  @ApiProperty({ description: 'Assessment category' })
  category: string;

  @ApiProperty({ description: 'Category weight percentage' })
  categoryWeight: number;

  @ApiProperty({ description: 'Points earned' })
  pointsEarned: number;

  @ApiProperty({ description: 'Points possible' })
  pointsPossible: number;

  @ApiProperty({ description: 'Grade percentage' })
  percentage: number;

  @ApiProperty({ description: 'Letter grade' })
  letterGrade: string;

  @ApiProperty({ description: 'Grading scale used' })
  gradeScale: string;

  @ApiProperty({ description: 'Submission date' })
  submittedDate: Date;

  @ApiProperty({ description: 'Date graded' })
  gradedDate: Date;

  @ApiProperty({ description: 'Due date' })
  dueDate: Date;

  @ApiProperty({ description: 'Whether submission was late' })
  isLate: boolean;

  @ApiProperty({ description: 'Late penalty applied' })
  latePenalty: number;

  @ApiProperty({ description: 'Instructor feedback' })
  feedback: string;

  @ApiPropertyOptional({ description: 'Rubric assessment details', type: RubricGradeDetailsDto })
  rubricAssessment?: RubricGradeDetailsDto;

  @ApiProperty({ description: 'Grade tags', type: [String] })
  tags: string[];

  @ApiProperty({ description: 'Additional metadata' })
  metadata: any;
}

export class CourseGradeSummaryDto {
  @ApiProperty({ description: 'Course ID' })
  courseId: string;

  @ApiProperty({ description: 'Course name' })
  courseName: string;

  @ApiProperty({ description: 'Course code' })
  courseCode: string;

  @ApiProperty({ description: 'Semester' })
  semester: string;

  @ApiProperty({ description: 'Academic year' })
  year: number;

  @ApiProperty({ description: 'Instructor name' })
  instructorName: string;

  @ApiProperty({ description: 'Instructor email' })
  instructorEmail: string;

  @ApiProperty({ description: 'Current grade summary' })
  currentGrade: {
    percentage: number;
    letterGrade: string;
    points: number;
    possiblePoints: number;
  };

  @ApiProperty({ description: 'Grade breakdown by category' })
  categoryBreakdown: Array<{
    categoryName: string;
    weight: number;
    currentGrade: number;
    assessmentCount: number;
    lastAssessment: Date | null;
  }>;

  @ApiProperty({ description: 'Grade trend analysis' })
  trendAnalysis: {
    direction: TrendDirection;
    recentAverage: number;
    overallAverage: number;
    confidence: number;
  };

  @ApiProperty({ description: 'Upcoming assessments' })
  upcomingAssessments: Array<{
    name: string;
    type: string;
    dueDate: Date;
    pointsPossible: number;
    category: string;
  }>;

  @ApiProperty({ description: 'Attendance summary' })
  attendance: {
    attendanceRate: number;
    totalSessions: number;
    attendedSessions: number;
    tardyCount: number;
  };

  @ApiProperty({ description: 'Academic achievements', type: [Object] })
  achievements: Array<{
    type: AchievementType;
    title: string;
    description: string;
    date: Date;
    icon: string;
  }>;
}

export class StudentProgressDto {
  @ApiProperty({ description: 'Student ID' })
  studentId: string;

  @ApiProperty({ description: 'Current overall GPA' })
  overallGPA: number;

  @ApiProperty({ description: 'Cumulative GPA' })
  cumulativeGPA: number;

  @ApiProperty({ description: 'Credit hours summary' })
  creditHours: {
    completed: number;
    inProgress: number;
    remaining: number;
  };

  @ApiProperty({ description: 'Semester-by-semester summary' })
  semesterSummary: Array<{
    semester: string;
    year: number;
    gpa: number;
    creditHours: number;
    courses: Array<{
      courseCode: string;
      courseName: string;
      finalGrade: string;
      credits: number;
    }>;
  }>;

  @ApiProperty({ description: 'Degree progress tracking' })
  degreeProgress: {
    percentage: number;
    completedRequirements: string[];
    remainingRequirements: string[];
    projectedGraduation: string;
  };

  @ApiProperty({ description: 'Academic standing status' })
  academicStanding: {
    status: AcademicStanding;
    description: string;
    requirements: string[];
  };
}

export class GradeHistoryDto {
  @ApiProperty({ description: 'Assessment ID' })
  assessmentId: string;

  @ApiProperty({ description: 'Assessment name' })
  assessmentName: string;

  @ApiProperty({ description: 'Course name' })
  courseName: string;

  @ApiProperty({ description: 'Grade change history' })
  changes: Array<{
    id: string;
    previousGrade: number;
    newGrade: number;
    reason: string;
    changedBy: string;
    changedDate: Date;
    approved: boolean;
    comments: string;
  }>;

  @ApiProperty({ description: 'Current grade' })
  currentGrade: number;

  @ApiProperty({ description: 'Whether grade is disputed' })
  isDisputed: boolean;

  @ApiPropertyOptional({ description: 'Dispute details if applicable' })
  disputeDetails?: {
    reason: string;
    submittedDate: Date;
    status: DisputeStatus;
    response?: string;
  };
}

export class ParentAccessDto {
  @ApiProperty({ description: 'Student ID' })
  studentId: string;

  @ApiProperty({ description: 'Parent ID' })
  parentId: string;

  @ApiProperty({ description: 'Parent name' })
  parentName: string;

  @ApiProperty({ description: 'Parent email' })
  parentEmail: string;

  @ApiProperty({ description: 'Relationship to student' })
  relationship: string;

  @ApiProperty({ description: 'Access permissions' })
  permissions: {
    viewGrades: boolean;
    viewAttendance: boolean;
    viewProgress: boolean;
    receiveBulletins: boolean;
    contactInstructors: boolean;
  };

  @ApiProperty({ description: 'Whether access is active' })
  isActive: boolean;

  @ApiProperty({ description: 'Who approved the access' })
  approvedBy: string;

  @ApiProperty({ description: 'When access was approved' })
  approvedDate: Date;

  @ApiPropertyOptional({ description: 'When access expires' })
  expiryDate?: Date;
}

export class GradeAlertDto {
  @ApiProperty({ description: 'Alert ID' })
  id: string;

  @ApiProperty({ description: 'Student ID' })
  studentId: string;

  @ApiProperty({ description: 'Course ID' })
  courseId: string;

  @ApiProperty({ description: 'Alert type', enum: AlertType })
  alertType: AlertType;

  @ApiProperty({ description: 'Alert severity', enum: AlertSeverity })
  severity: AlertSeverity;

  @ApiProperty({ description: 'Alert title' })
  title: string;

  @ApiProperty({ description: 'Alert description' })
  description: string;

  @ApiProperty({ description: 'Recommended action' })
  recommendation: string;

  @ApiProperty({ description: 'Alert creation date' })
  createdDate: Date;

  @ApiProperty({ description: 'Whether alert has been read' })
  isRead: boolean;

  @ApiProperty({ description: 'Whether alert has been dismissed' })
  isDismissed: boolean;

  @ApiProperty({ description: 'Whether action is required' })
  actionRequired: boolean;

  @ApiPropertyOptional({ description: 'Action due date' })
  dueDate?: Date;

  @ApiProperty({ description: 'Additional alert metadata' })
  metadata: any;
}

export class StudyInsightsDto {
  @ApiProperty({ description: 'Performance analysis insights' })
  performanceAnalysis: {
    strongestSubjects: Array<{
      subject: string;
      averageGrade: number;
      consistency: number;
    }>;
    weakestSubjects: Array<{
      subject: string;
      averageGrade: number;
      improvementNeeded: number;
    }>;
    studyTimeRecommendations: Array<{
      subject: string;
      recommendedHours: number;
      currentPerformance: number;
      targetPerformance: number;
    }>;
  };

  @ApiProperty({ description: 'Time management insights' })
  timeManagement: {
    submissionPatterns: {
      earlySubmissions: number;
      onTimeSubmissions: number;
      lateSubmissions: number;
    };
    studyHabits: {
      consistentSchedule: boolean;
      peakPerformanceTimes: string[];
      improvementSuggestions: string[];
    };
  };

  @ApiProperty({ description: 'Goal tracking information' })
  goalTracking: {
    currentGoals: Array<{
      id: string;
      title: string;
      targetGrade: number;
      currentGrade: number;
      progress: number;
      deadline: Date;
    }>;
    achievements: Array<{
      goalId: string;
      achievedDate: Date;
      description: string;
    }>;
  };
}

// Search Response DTOs
export class GradeSearchResponseDto {
  @ApiProperty({ description: 'Student grades', type: [StudentGradeDto] })
  grades: StudentGradeDto[];

  @ApiProperty({ description: 'Total number of grades found' })
  total: number;

  @ApiProperty({ description: 'Current page' })
  page: number;

  @ApiProperty({ description: 'Items per page' })
  limit: number;

  @ApiProperty({ description: 'Total number of pages' })
  totalPages: number;

  @ApiProperty({ description: 'Whether there are more pages' })
  hasNext: boolean;

  @ApiProperty({ description: 'Whether there are previous pages' })
  hasPrevious: boolean;
}

// Operation Response DTOs
export class DisputeResponseDto {
  @ApiProperty({ description: 'Dispute ID' })
  disputeId: string;

  @ApiProperty({ description: 'Dispute status' })
  status: string;

  @ApiProperty({ description: 'Submission timestamp' })
  submittedAt: Date;

  @ApiProperty({ description: 'Expected resolution timeframe' })
  expectedResolution: string;
}

export class GoalResponseDto {
  @ApiProperty({ description: 'Goal ID' })
  goalId: string;

  @ApiProperty({ description: 'Goal status' })
  status: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Goal deadline' })
  deadline: Date;
}

export class ReportResponseDto {
  @ApiProperty({ description: 'Report data' })
  data: string;

  @ApiProperty({ description: 'Report filename' })
  filename: string;

  @ApiProperty({ description: 'MIME type' })
  mimeType: string;

  @ApiProperty({ description: 'Report generation timestamp' })
  generatedAt: Date;

  @ApiProperty({ description: 'Report metadata' })
  metadata: {
    studentId: string;
    dateRange: {
      start: Date;
      end: Date;
    };
    includedCourses: string[];
  };
}

// File Upload DTO
export class FileUploadDto {
  @ApiProperty({ type: 'string', format: 'binary', description: 'File to upload' })
  file: any;
}

// Validation Groups
export const ValidationGroups = {
  STUDENT: 'student',
  PARENT: 'parent',
  REPORT: 'report',
  DISPUTE: 'dispute'
} as const;