import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, ValidateNested, IsEnum, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Plagiarism Detection DTOs
export class PlagiarismScanOptionsDto {
  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  checkInternet?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  checkDatabase?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  checkStudentPapers?: boolean;

  @ApiPropertyOptional({ enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' })
  @IsOptional()
  @IsEnum(['LOW', 'MEDIUM', 'HIGH'])
  sensitivityLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
}

export class PlagiarismMatchDto {
  @ApiProperty()
  @IsString()
  id: string;

  @ApiProperty()
  @IsString()
  sourceId: string;

  @ApiProperty({ enum: ['INTERNET', 'DATABASE', 'STUDENT_PAPER', 'PUBLICATION'] })
  @IsEnum(['INTERNET', 'DATABASE', 'STUDENT_PAPER', 'PUBLICATION'])
  sourceType: 'INTERNET' | 'DATABASE' | 'STUDENT_PAPER' | 'PUBLICATION';

  @ApiProperty()
  @IsNumber()
  similarityPercentage: number;

  @ApiProperty()
  @IsString()
  matchedText: string;

  @ApiProperty()
  @IsString()
  sourceText: string;

  @ApiProperty()
  @IsNumber()
  startPosition: number;

  @ApiProperty()
  @IsNumber()
  endPosition: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  url?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  author?: string;
}

export class TextAnalysisDto {
  @ApiProperty()
  @IsNumber()
  wordCount: number;

  @ApiProperty()
  @IsNumber()
  characterCount: number;

  @ApiProperty()
  @IsNumber()
  paragraphCount: number;

  @ApiProperty()
  @IsNumber()
  sentenceCount: number;

  @ApiProperty()
  @IsNumber()
  readabilityScore: number;

  @ApiProperty()
  @IsString()
  languageDetected: string;
}

export class PlagiarismDetectionResultDto {
  @ApiProperty()
  @IsString()
  submissionId: string;

  @ApiProperty()
  @IsNumber()
  overallSimilarityScore: number;

  @ApiProperty({ enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] })
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  suspiciousLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

  @ApiProperty({ type: [PlagiarismMatchDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlagiarismMatchDto)
  matches: PlagiarismMatchDto[];

  @ApiProperty({ type: TextAnalysisDto })
  @ValidateNested()
  @Type(() => TextAnalysisDto)
  textAnalysis: TextAnalysisDto;

  @ApiProperty()
  @IsString()
  recommendedAction: string;

  @ApiProperty()
  @IsDate()
  detectionTimestamp: Date;
}

// Violation Report DTOs
export class IntegrityEvidenceDto {
  @ApiProperty({ enum: ['PLAGIARISM_REPORT', 'SUBMISSION_LOGS', 'WITNESS_STATEMENT', 'DOCUMENT', 'SCREENSHOT'] })
  @IsEnum(['PLAGIARISM_REPORT', 'SUBMISSION_LOGS', 'WITNESS_STATEMENT', 'DOCUMENT', 'SCREENSHOT'])
  type: 'PLAGIARISM_REPORT' | 'SUBMISSION_LOGS' | 'WITNESS_STATEMENT' | 'DOCUMENT' | 'SCREENSHOT';

  @ApiProperty()
  @IsString()
  content: string;

  @ApiPropertyOptional()
  @IsOptional()
  metadata?: any;
}

export class CreateViolationReportDto {
  @ApiProperty()
  @IsString()
  studentId: string;

  @ApiProperty()
  @IsString()
  assessmentId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  submissionId?: string;

  @ApiProperty({ enum: ['PLAGIARISM', 'COLLUSION', 'CONTRACT_CHEATING', 'FALSIFICATION', 'UNAUTHORIZED_AID'] })
  @IsEnum(['PLAGIARISM', 'COLLUSION', 'CONTRACT_CHEATING', 'FALSIFICATION', 'UNAUTHORIZED_AID'])
  violationType: 'PLAGIARISM' | 'COLLUSION' | 'CONTRACT_CHEATING' | 'FALSIFICATION' | 'UNAUTHORIZED_AID';

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional({ type: [IntegrityEvidenceDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IntegrityEvidenceDto)
  evidence?: IntegrityEvidenceDto[];
}

export class IntegrityViolationReportDto {
  @ApiProperty()
  @IsString()
  id: string;

  @ApiProperty()
  @IsString()
  studentId: string;

  @ApiProperty()
  @IsString()
  assessmentId: string;

  @ApiProperty({ enum: ['PLAGIARISM', 'COLLUSION', 'CONTRACT_CHEATING', 'FALSIFICATION', 'UNAUTHORIZED_AID'] })
  @IsEnum(['PLAGIARISM', 'COLLUSION', 'CONTRACT_CHEATING', 'FALSIFICATION', 'UNAUTHORIZED_AID'])
  violationType: 'PLAGIARISM' | 'COLLUSION' | 'CONTRACT_CHEATING' | 'FALSIFICATION' | 'UNAUTHORIZED_AID';

  @ApiProperty({ enum: ['MINOR', 'MODERATE', 'MAJOR', 'SEVERE'] })
  @IsEnum(['MINOR', 'MODERATE', 'MAJOR', 'SEVERE'])
  severityLevel: 'MINOR' | 'MODERATE' | 'MAJOR' | 'SEVERE';

  @ApiProperty({ enum: ['REPORTED', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'] })
  @IsEnum(['REPORTED', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'])
  status: 'REPORTED' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsDate()
  reportedAt: Date;
}

// Peer Assessment DTOs
export class CriteriaScoreDto {
  @ApiProperty()
  @IsString()
  criteriaId: string;

  @ApiProperty()
  @IsNumber()
  score: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comments?: string;

  @ApiProperty({ minimum: 1, maximum: 5 })
  @IsNumber()
  confidence: number;
}

export class SubmitPeerReviewDto {
  @ApiProperty()
  @IsString()
  peerAssessmentId: string;

  @ApiProperty()
  @IsString()
  submissionId: string;

  @ApiProperty({ type: [CriteriaScoreDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CriteriaScoreDto)
  criteriaScores: CriteriaScoreDto[];

  @ApiProperty()
  @IsString()
  overallComments: string;

  @ApiProperty()
  @IsString()
  strengthsComments: string;

  @ApiProperty()
  @IsString()
  improvementsComments: string;

  @ApiProperty()
  @IsNumber()
  timeSpentMinutes: number;
}

export class AssessmentCriteriaDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsNumber()
  weight: number;

  @ApiProperty({ enum: ['NUMERIC', 'RUBRIC', 'LIKERT', 'BINARY'] })
  @IsEnum(['NUMERIC', 'RUBRIC', 'LIKERT', 'BINARY'])
  scaleType: 'NUMERIC' | 'RUBRIC' | 'LIKERT' | 'BINARY';

  @ApiProperty()
  @IsNumber()
  minValue: number;

  @ApiProperty()
  @IsNumber()
  maxValue: number;

  @ApiProperty()
  @IsBoolean()
  isRequired: boolean;
}

export class PeerAssessmentSetupDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;

  @ApiPropertyOptional({ default: 3 })
  @IsOptional()
  @IsNumber()
  reviewsPerStudent?: number;

  @ApiPropertyOptional({ default: 3 })
  @IsOptional()
  @IsNumber()
  reviewsPerSubmission?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  selfAssessmentEnabled?: boolean;

  @ApiPropertyOptional({ type: [AssessmentCriteriaDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AssessmentCriteriaDto)
  criteriaTemplate?: AssessmentCriteriaDto[];

  @ApiPropertyOptional({ enum: ['RANDOM', 'INSTRUCTOR_ASSIGNED', 'STUDENT_CHOICE'], default: 'RANDOM' })
  @IsOptional()
  @IsEnum(['RANDOM', 'INSTRUCTOR_ASSIGNED', 'STUDENT_CHOICE'])
  assignmentMethod?: 'RANDOM' | 'INSTRUCTOR_ASSIGNED' | 'STUDENT_CHOICE';

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  openDate: Date;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  dueDate: Date;
}

export class PeerReviewDto {
  @ApiProperty()
  @IsString()
  id: string;

  @ApiProperty()
  @IsString()
  reviewerId: string;

  @ApiProperty()
  @IsString()
  revieweeId: string;

  @ApiProperty()
  @IsString()
  submissionId: string;

  @ApiProperty({ enum: ['ASSIGNED', 'IN_PROGRESS', 'SUBMITTED', 'FLAGGED'] })
  @IsEnum(['ASSIGNED', 'IN_PROGRESS', 'SUBMITTED', 'FLAGGED'])
  status: 'ASSIGNED' | 'IN_PROGRESS' | 'SUBMITTED' | 'FLAGGED';

  @ApiProperty({ type: [CriteriaScoreDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CriteriaScoreDto)
  criteriaScores: CriteriaScoreDto[];

  @ApiProperty()
  @IsNumber()
  overallScore: number;

  @ApiProperty()
  @IsString()
  overallComments: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  submittedAt?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  qualityScore?: number;
}

export class PeerAssessmentResultsDto {
  @ApiProperty()
  @IsString()
  studentId: string;

  @ApiProperty()
  @IsString()
  submissionId: string;

  @ApiProperty({ type: [PeerReviewDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PeerReviewDto)
  receivedReviews: PeerReviewDto[];

  @ApiProperty({ type: [PeerReviewDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PeerReviewDto)
  givenReviews: PeerReviewDto[];

  @ApiProperty()
  @IsNumber()
  finalScore: number;

  @ApiProperty()
  @IsString()
  grade: string;

  @ApiProperty()
  @IsNumber()
  reviewQualityScore: number;

  @ApiProperty()
  @IsNumber()
  participationScore: number;
}

// Statistics DTOs
export class IntegrityStatisticsDto {
  @ApiProperty()
  @IsNumber()
  totalSubmissions: number;

  @ApiProperty()
  @IsNumber()
  submissionsScanned: number;

  @ApiProperty()
  @IsNumber()
  violationsReported: number;

  @ApiProperty()
  @IsNumber()
  violationsUnderReview: number;

  @ApiProperty()
  @IsNumber()
  violationsResolved: number;

  @ApiProperty()
  @IsNumber()
  averageSimilarityScore: number;

  @ApiPropertyOptional()
  @IsOptional()
  riskDistribution?: any;

  @ApiPropertyOptional()
  @IsOptional()
  topViolationTypes?: any[];
}

export class IntegrityReportFiltersDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  violationType?: string;
}