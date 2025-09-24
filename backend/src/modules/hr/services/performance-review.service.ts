import { Injectable, Logger, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';

// ============================================================================
// INTERFACES AND TYPES
// ============================================================================

export enum ReviewType {
  ANNUAL = 'annual',
  QUARTERLY = 'quarterly',
  MID_YEAR = 'mid_year',
  PROBATIONARY = 'probationary',
  PROJECT_BASED = 'project_based',
  PROMOTION = 'promotion',
  DISCIPLINARY = 'disciplinary',
  EXIT_INTERVIEW = 'exit_interview'
}

export enum ReviewStatus {
  DRAFT = 'draft',
  EMPLOYEE_INPUT = 'employee_input',
  SELF_ASSESSMENT = 'self_assessment',
  PEER_REVIEW = 'peer_review',
  MANAGER_REVIEW = 'manager_review',
  HR_REVIEW = 'hr_review',
  CALIBRATION = 'calibration',
  FINALIZED = 'finalized',
  ACKNOWLEDGED = 'acknowledged',
  CANCELLED = 'cancelled'
}

export enum GoalStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  OVERDUE = 'overdue'
}

export enum GoalType {
  PERFORMANCE = 'performance',
  DEVELOPMENT = 'development',
  BEHAVIOR = 'behavior',
  STRATEGIC = 'strategic',
  OPERATIONAL = 'operational',
  LEARNING = 'learning'
}

export enum ReviewCycleStatus {
  PLANNING = 'planning',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum FeedbackType {
  CONSTRUCTIVE = 'constructive',
  POSITIVE = 'positive',
  DEVELOPMENTAL = 'developmental',
  RECOGNITION = 'recognition',
  CORRECTIVE = 'corrective'
}

export enum RatingScale {
  EXCEEDS_EXPECTATIONS = 'exceeds_expectations',
  MEETS_EXPECTATIONS = 'meets_expectations',
  BELOW_EXPECTATIONS = 'below_expectations',
  UNSATISFACTORY = 'unsatisfactory',
  NOT_APPLICABLE = 'not_applicable'
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  reviewerId: string;
  reviewType: ReviewType;
  reviewCycleId: string;
  status: ReviewStatus;
  
  // Review Period
  reviewPeriodStart: Date;
  reviewPeriodEnd: Date;
  
  // Ratings and Scores
  overallRating: RatingScale;
  overallScore: number; // 1-5 scale
  competencyRatings: CompetencyRating[];
  goalAssessments: GoalAssessment[];
  
  // Content
  selfAssessment?: SelfAssessment;
  managerAssessment?: ManagerAssessment;
  peerFeedback: PeerFeedback[];
  developmentPlan?: DevelopmentPlan;
  
  // Workflow
  reviewSteps: ReviewStep[];
  approvals: ReviewApproval[];
  
  // Metadata
  isTemplate: boolean;
  templateId?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
}

export interface CompetencyRating {
  competencyId: string;
  competencyName: string;
  category: CompetencyCategory;
  rating: RatingScale;
  score: number;
  weight: number;
  comments: string;
  evidenceLinks: string[];
}

export enum CompetencyCategory {
  TECHNICAL = 'technical',
  LEADERSHIP = 'leadership',
  COMMUNICATION = 'communication',
  PROBLEM_SOLVING = 'problem_solving',
  TEAMWORK = 'teamwork',
  CUSTOMER_FOCUS = 'customer_focus',
  INNOVATION = 'innovation',
  ADAPTABILITY = 'adaptability'
}

export interface GoalAssessment {
  goalId: string;
  goalTitle: string;
  goalType: GoalType;
  targetDate: Date;
  status: GoalStatus;
  completionPercentage: number;
  rating: RatingScale;
  score: number;
  weight: number;
  achievements: string[];
  challenges: string[];
  learnings: string[];
  nextSteps: string[];
}

export interface Goal {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  type: GoalType;
  category: string;
  
  // Timeline
  startDate: Date;
  targetDate: Date;
  completedDate?: Date;
  
  // Progress
  status: GoalStatus;
  completionPercentage: number;
  
  // Metrics
  keyResults: KeyResult[];
  milestones: Milestone[];
  
  // Relationships
  parentGoalId?: string;
  linkedGoals: string[];
  supportingGoals: string[];
  
  // Assessment
  currentAssessment?: string;
  finalAssessment?: string;
  
  // Metadata
  priority: GoalPriority;
  visibility: GoalVisibility;
  tags: string[];
  createdBy: string;
  approvedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum GoalPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum GoalVisibility {
  PRIVATE = 'private',
  MANAGER = 'manager',
  TEAM = 'team',
  DEPARTMENT = 'department',
  PUBLIC = 'public'
}

export interface KeyResult {
  id: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  isBoolean: boolean;
  completionPercentage: number;
  lastUpdated: Date;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  completedDate?: Date;
  isCompleted: boolean;
  evidence: string[];
}

export interface SelfAssessment {
  achievements: string[];
  challenges: string[];
  learnings: string[];
  strengths: string[];
  areasForImprovement: string[];
  careerAspirations: string[];
  trainingRequests: string[];
  additionalComments: string;
  submittedAt: Date;
}

export interface ManagerAssessment {
  strengths: string[];
  areasForImprovement: string[];
  achievements: string[];
  behavioralObservations: string[];
  recommendedActions: string[];
  careerDiscussion: string;
  promotionReadiness: PromotionReadiness;
  retentionRisk: RetentionRisk;
  additionalComments: string;
  submittedAt: Date;
}

export enum PromotionReadiness {
  READY_NOW = 'ready_now',
  READY_IN_6_MONTHS = 'ready_in_6_months',
  READY_IN_1_YEAR = 'ready_in_1_year',
  NEEDS_DEVELOPMENT = 'needs_development',
  NOT_READY = 'not_ready'
}

export enum RetentionRisk {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface PeerFeedback {
  id: string;
  reviewerId: string;
  reviewerName: string;
  relationship: PeerRelationship;
  
  // Feedback Content
  strengths: string[];
  areasForImprovement: string[];
  collaborationExamples: string[];
  communicationFeedback: string;
  overallRating: RatingScale;
  
  // Specific Questions
  questionResponses: QuestionResponse[];
  
  // Metadata
  isAnonymous: boolean;
  submittedAt: Date;
  isComplete: boolean;
}

export enum PeerRelationship {
  DIRECT_REPORT = 'direct_report',
  PEER = 'peer',
  CROSS_FUNCTIONAL = 'cross_functional',
  INTERNAL_CUSTOMER = 'internal_customer',
  EXTERNAL_CUSTOMER = 'external_customer',
  VENDOR_PARTNER = 'vendor_partner'
}

export interface QuestionResponse {
  questionId: string;
  question: string;
  response: string;
  rating?: RatingScale;
}

export interface DevelopmentPlan {
  objectives: DevelopmentObjective[];
  skillGaps: SkillGap[];
  trainingRecommendations: TrainingRecommendation[];
  mentorshipOpportunities: MentorshipOpportunity[];
  stretchAssignments: StretchAssignment[];
  careerPath: CareerPathDiscussion;
  timeline: DevelopmentTimeline;
  resources: DevelopmentResource[];
}

export interface DevelopmentObjective {
  id: string;
  objective: string;
  targetSkills: string[];
  successCriteria: string[];
  timeline: string;
  resources: string[];
  progress: string;
}

export interface SkillGap {
  skillArea: string;
  currentLevel: SkillLevel;
  targetLevel: SkillLevel;
  priority: GoalPriority;
  developmentActions: string[];
}

export enum SkillLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert'
}

export interface TrainingRecommendation {
  trainingType: TrainingType;
  title: string;
  provider: string;
  duration: string;
  cost: number;
  priority: GoalPriority;
  targetCompletionDate: Date;
}

export enum TrainingType {
  INTERNAL = 'internal',
  EXTERNAL = 'external',
  ONLINE = 'online',
  CERTIFICATION = 'certification',
  CONFERENCE = 'conference',
  WORKSHOP = 'workshop'
}

export interface MentorshipOpportunity {
  mentorType: MentorType;
  skills: string[];
  duration: string;
  frequency: string;
  suggestedMentors: string[];
}

export enum MentorType {
  INTERNAL = 'internal',
  EXTERNAL = 'external',
  PEER = 'peer',
  REVERSE = 'reverse'
}

export interface StretchAssignment {
  title: string;
  description: string;
  skills: string[];
  duration: string;
  complexity: AssignmentComplexity;
  successMetrics: string[];
}

export enum AssignmentComplexity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export interface CareerPathDiscussion {
  currentRole: string;
  aspirations: string[];
  potentialPaths: CareerPath[];
  timeframe: string;
  requiredSkills: string[];
  blockers: string[];
  supportNeeded: string[];
}

export interface CareerPath {
  role: string;
  department: string;
  level: string;
  timeToRole: string;
  probability: CareerPathProbability;
  requiredExperience: string[];
  skillRequirements: string[];
}

export enum CareerPathProbability {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

export interface DevelopmentTimeline {
  shortTerm: string[]; // 3-6 months
  mediumTerm: string[]; // 6-12 months
  longTerm: string[]; // 1-2 years
}

export interface DevelopmentResource {
  type: ResourceType;
  title: string;
  description: string;
  url?: string;
  cost?: number;
}

export enum ResourceType {
  BOOK = 'book',
  ARTICLE = 'article',
  VIDEO = 'video',
  COURSE = 'course',
  TOOL = 'tool',
  TEMPLATE = 'template'
}

export interface ReviewCycle {
  id: string;
  name: string;
  description: string;
  reviewType: ReviewType;
  
  // Timeline
  startDate: Date;
  endDate: Date;
  selfAssessmentDeadline: Date;
  peerFeedbackDeadline: Date;
  managerReviewDeadline: Date;
  hrReviewDeadline: Date;
  calibrationDate: Date;
  finalizationDeadline: Date;
  acknowledgmentDeadline: Date;
  
  // Configuration
  status: ReviewCycleStatus;
  template: ReviewTemplate;
  eligibilityRules: EligibilityRule[];
  notifications: NotificationSetting[];
  
  // Participants
  participantCount: number;
  completedCount: number;
  
  // Metadata
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewTemplate {
  id: string;
  name: string;
  competencies: TemplateCompetency[];
  questions: TemplateQuestion[];
  ratingScale: RatingScale[];
  sections: TemplateSection[];
}

export interface TemplateCompetency {
  id: string;
  name: string;
  description: string;
  category: CompetencyCategory;
  weight: number;
  isRequired: boolean;
}

export interface TemplateQuestion {
  id: string;
  section: string;
  question: string;
  questionType: QuestionType;
  isRequired: boolean;
  options?: string[];
  hasRating: boolean;
}

export enum QuestionType {
  TEXT = 'text',
  TEXTAREA = 'textarea',
  MULTIPLE_CHOICE = 'multiple_choice',
  RATING = 'rating',
  YES_NO = 'yes_no'
}

export interface TemplateSection {
  id: string;
  name: string;
  description: string;
  order: number;
  isRequired: boolean;
}

export interface EligibilityRule {
  criteria: EligibilityCriteria;
  operator: RuleOperator;
  value: string;
}

export enum EligibilityCriteria {
  HIRE_DATE = 'hire_date',
  DEPARTMENT = 'department',
  JOB_LEVEL = 'job_level',
  LOCATION = 'location',
  EMPLOYMENT_TYPE = 'employment_type',
  MANAGER = 'manager'
}

export enum RuleOperator {
  EQUALS = 'equals',
  NOT_EQUALS = 'not_equals',
  GREATER_THAN = 'greater_than',
  LESS_THAN = 'less_than',
  CONTAINS = 'contains',
  IN = 'in'
}

export interface NotificationSetting {
  event: NotificationEvent;
  recipients: NotificationRecipient[];
  template: string;
  timing: NotificationTiming;
}

export enum NotificationEvent {
  CYCLE_START = 'cycle_start',
  SELF_ASSESSMENT_DUE = 'self_assessment_due',
  PEER_FEEDBACK_DUE = 'peer_feedback_due',
  MANAGER_REVIEW_DUE = 'manager_review_due',
  REVIEW_COMPLETE = 'review_complete',
  OVERDUE_REMINDER = 'overdue_reminder'
}

export enum NotificationRecipient {
  EMPLOYEE = 'employee',
  MANAGER = 'manager',
  HR = 'hr',
  ADMIN = 'admin'
}

export interface NotificationTiming {
  daysBeforeDeadline: number;
  reminderFrequency: number; // days
  maxReminders: number;
}

export interface ReviewStep {
  id: string;
  stepType: ReviewStepType;
  assignedTo: string;
  status: StepStatus;
  dueDate: Date;
  completedDate?: Date;
  comments?: string;
  order: number;
}

export enum ReviewStepType {
  SELF_ASSESSMENT = 'self_assessment',
  PEER_FEEDBACK = 'peer_feedback',
  MANAGER_REVIEW = 'manager_review',
  HR_REVIEW = 'hr_review',
  CALIBRATION = 'calibration',
  FINALIZATION = 'finalization',
  ACKNOWLEDGMENT = 'acknowledgment'
}

export enum StepStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  OVERDUE = 'overdue',
  SKIPPED = 'skipped'
}

export interface ReviewApproval {
  id: string;
  approverRole: ApproverRole;
  approverId: string;
  approvedAt: Date;
  comments: string;
  level: number;
}

export enum ApproverRole {
  DIRECT_MANAGER = 'direct_manager',
  SKIP_LEVEL_MANAGER = 'skip_level_manager',
  HR_BUSINESS_PARTNER = 'hr_business_partner',
  HR_DIRECTOR = 'hr_director',
  DEPARTMENT_HEAD = 'department_head'
}

export interface PerformanceAnalytics {
  reportId: string;
  reportType: AnalyticsReportType;
  parameters: AnalyticsParameters;
  generatedAt: Date;
  generatedBy: string;
  data: any;
  insights: PerformanceInsight[];
}

export enum AnalyticsReportType {
  PERFORMANCE_DISTRIBUTION = 'performance_distribution',
  GOAL_COMPLETION = 'goal_completion',
  COMPETENCY_ANALYSIS = 'competency_analysis',
  TREND_ANALYSIS = 'trend_analysis',
  CALIBRATION_ANALYSIS = 'calibration_analysis',
  DEVELOPMENT_EFFECTIVENESS = 'development_effectiveness'
}

export interface AnalyticsParameters {
  dateRange: {
    startDate: Date;
    endDate: Date;
  };
  organizationLevel: OrganizationLevel;
  includeSubordinates: boolean;
  reviewTypes: ReviewType[];
  groupBy: AnalyticsGroupBy;
}

export enum OrganizationLevel {
  INDIVIDUAL = 'individual',
  TEAM = 'team',
  DEPARTMENT = 'department',
  DIVISION = 'division',
  COMPANY = 'company'
}

export enum AnalyticsGroupBy {
  EMPLOYEE = 'employee',
  MANAGER = 'manager',
  DEPARTMENT = 'department',
  JOB_LEVEL = 'job_level',
  TENURE = 'tenure'
}

export interface PerformanceInsight {
  type: InsightType;
  title: string;
  description: string;
  impact: InsightImpact;
  recommendations: string[];
  data: any;
}

export enum InsightType {
  TREND = 'trend',
  OUTLIER = 'outlier',
  CORRELATION = 'correlation',
  OPPORTUNITY = 'opportunity',
  RISK = 'risk'
}

export enum InsightImpact {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

// ============================================================================
// SERVICE IMPLEMENTATION
// ============================================================================

@Injectable()
export class PerformanceReviewService {
  private readonly logger = new Logger(PerformanceReviewService.name);
  
  // In-memory storage for demo purposes
  private performanceReviews: Map<string, PerformanceReview> = new Map();
  private goals: Map<string, Goal> = new Map();
  private reviewCycles: Map<string, ReviewCycle> = new Map();
  private reviewTemplates: Map<string, ReviewTemplate> = new Map();

  constructor() {
    this.initializeDefaultData();
  }

  // ============================================================================
  // PERFORMANCE REVIEW MANAGEMENT
  // ============================================================================

  async createPerformanceReview(reviewData: {
    employeeId: string;
    reviewerId: string;
    reviewType: ReviewType;
    reviewCycleId: string;
    reviewPeriodStart: Date;
    reviewPeriodEnd: Date;
    templateId?: string;
    createdBy: string;
  }): Promise<PerformanceReview> {
    try {
      const review: PerformanceReview = {
        id: this.generateId('review'),
        employeeId: reviewData.employeeId,
        reviewerId: reviewData.reviewerId,
        reviewType: reviewData.reviewType,
        reviewCycleId: reviewData.reviewCycleId,
        status: ReviewStatus.DRAFT,
        reviewPeriodStart: reviewData.reviewPeriodStart,
        reviewPeriodEnd: reviewData.reviewPeriodEnd,
        overallRating: RatingScale.NOT_APPLICABLE,
        overallScore: 0,
        competencyRatings: [],
        goalAssessments: [],
        peerFeedback: [],
        reviewSteps: [],
        approvals: [],
        isTemplate: false,
        templateId: reviewData.templateId,
        createdBy: reviewData.createdBy,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Initialize review steps based on review type
      review.reviewSteps = await this.initializeReviewSteps(review);

      // Load template if specified
      if (reviewData.templateId) {
        await this.applyTemplate(review, reviewData.templateId);
      }

      await this.savePerformanceReview(review);
      
      this.logger.log(`Performance review created: ${review.id} for employee ${reviewData.employeeId}`);
      return review;
    } catch (error) {
      throw new BadRequestException(`Failed to create performance review: ${error.message}`);
    }
  }

  async updateReviewStatus(reviewId: string, status: ReviewStatus, updatedBy: string): Promise<PerformanceReview> {
    const review = this.performanceReviews.get(reviewId);
    if (!review) {
      throw new NotFoundException('Performance review not found');
    }

    review.status = status;
    review.updatedAt = new Date();

    // Update current step status
    const currentStep = review.reviewSteps.find(step => step.status === StepStatus.IN_PROGRESS);
    if (currentStep) {
      currentStep.status = StepStatus.COMPLETED;
      currentStep.completedDate = new Date();
    }

    // Activate next step
    await this.activateNextReviewStep(review);

    this.performanceReviews.set(reviewId, review);
    
    this.logger.log(`Review status updated: ${reviewId} -> ${status}`);
    return review;
  }

  async submitSelfAssessment(reviewId: string, selfAssessment: SelfAssessment): Promise<PerformanceReview> {
    const review = this.performanceReviews.get(reviewId);
    if (!review) {
      throw new NotFoundException('Performance review not found');
    }

    if (review.status !== ReviewStatus.EMPLOYEE_INPUT && review.status !== ReviewStatus.SELF_ASSESSMENT) {
      throw new BadRequestException('Review is not in the correct status for self-assessment');
    }

    review.selfAssessment = {
      ...selfAssessment,
      submittedAt: new Date()
    };

    await this.updateReviewStatus(reviewId, ReviewStatus.PEER_REVIEW, 'employee');
    
    this.logger.log(`Self-assessment submitted for review: ${reviewId}`);
    return review;
  }

  async submitPeerFeedback(reviewId: string, peerFeedback: Omit<PeerFeedback, 'id' | 'submittedAt' | 'isComplete'>): Promise<PerformanceReview> {
    const review = this.performanceReviews.get(reviewId);
    if (!review) {
      throw new NotFoundException('Performance review not found');
    }

    const feedback: PeerFeedback = {
      ...peerFeedback,
      id: this.generateId('feedback'),
      submittedAt: new Date(),
      isComplete: true
    };

    review.peerFeedback.push(feedback);
    review.updatedAt = new Date();

    this.performanceReviews.set(reviewId, review);
    
    this.logger.log(`Peer feedback submitted for review: ${reviewId} by ${feedback.reviewerId}`);
    return review;
  }

  async submitManagerAssessment(reviewId: string, managerAssessment: ManagerAssessment): Promise<PerformanceReview> {
    const review = this.performanceReviews.get(reviewId);
    if (!review) {
      throw new NotFoundException('Performance review not found');
    }

    if (review.status !== ReviewStatus.MANAGER_REVIEW) {
      throw new BadRequestException('Review is not in the correct status for manager assessment');
    }

    review.managerAssessment = {
      ...managerAssessment,
      submittedAt: new Date()
    };

    await this.updateReviewStatus(reviewId, ReviewStatus.HR_REVIEW, 'manager');
    
    this.logger.log(`Manager assessment submitted for review: ${reviewId}`);
    return review;
  }

  // ============================================================================
  // GOAL MANAGEMENT
  // ============================================================================

  async createGoal(goalData: {
    employeeId: string;
    title: string;
    description: string;
    type: GoalType;
    category: string;
    startDate: Date;
    targetDate: Date;
    keyResults: Omit<KeyResult, 'id' | 'completionPercentage' | 'lastUpdated'>[];
    priority: GoalPriority;
    visibility: GoalVisibility;
    createdBy: string;
  }): Promise<Goal> {
    try {
      const goal: Goal = {
        id: this.generateId('goal'),
        employeeId: goalData.employeeId,
        title: goalData.title,
        description: goalData.description,
        type: goalData.type,
        category: goalData.category,
        startDate: goalData.startDate,
        targetDate: goalData.targetDate,
        status: GoalStatus.DRAFT,
        completionPercentage: 0,
        keyResults: goalData.keyResults.map(kr => ({
          ...kr,
          id: this.generateId('kr'),
          completionPercentage: 0,
          lastUpdated: new Date()
        })),
        milestones: [],
        linkedGoals: [],
        supportingGoals: [],
        priority: goalData.priority,
        visibility: goalData.visibility,
        tags: [],
        createdBy: goalData.createdBy,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveGoal(goal);
      
      this.logger.log(`Goal created: ${goal.id} for employee ${goalData.employeeId}`);
      return goal;
    } catch (error) {
      throw new BadRequestException(`Failed to create goal: ${error.message}`);
    }
  }

  async updateGoalProgress(goalId: string, progressData: {
    completionPercentage: number;
    keyResultUpdates?: { id: string; currentValue: number }[];
    milestoneCompletions?: string[];
    assessment?: string;
    updatedBy: string;
  }): Promise<Goal> {
    const goal = this.goals.get(goalId);
    if (!goal) {
      throw new NotFoundException('Goal not found');
    }

    goal.completionPercentage = progressData.completionPercentage;
    goal.currentAssessment = progressData.assessment;
    goal.updatedAt = new Date();

    // Update key results
    if (progressData.keyResultUpdates) {
      progressData.keyResultUpdates.forEach(update => {
        const keyResult = goal.keyResults.find(kr => kr.id === update.id);
        if (keyResult) {
          keyResult.currentValue = update.currentValue;
          keyResult.completionPercentage = (keyResult.currentValue / keyResult.targetValue) * 100;
          keyResult.lastUpdated = new Date();
        }
      });
    }

    // Complete milestones
    if (progressData.milestoneCompletions) {
      progressData.milestoneCompletions.forEach(milestoneId => {
        const milestone = goal.milestones.find(m => m.id === milestoneId);
        if (milestone && !milestone.isCompleted) {
          milestone.isCompleted = true;
          milestone.completedDate = new Date();
        }
      });
    }

    // Update goal status based on completion
    if (goal.completionPercentage >= 100) {
      goal.status = GoalStatus.COMPLETED;
      goal.completedDate = new Date();
    } else if (goal.completionPercentage > 0) {
      goal.status = GoalStatus.IN_PROGRESS;
    }

    this.goals.set(goalId, goal);
    
    this.logger.log(`Goal progress updated: ${goalId} - ${goal.completionPercentage}%`);
    return goal;
  }

  // ============================================================================
  // REVIEW CYCLE MANAGEMENT
  // ============================================================================

  async createReviewCycle(cycleData: {
    name: string;
    description: string;
    reviewType: ReviewType;
    startDate: Date;
    endDate: Date;
    templateId: string;
    eligibilityRules: EligibilityRule[];
    createdBy: string;
  }): Promise<ReviewCycle> {
    try {
      const cycle: ReviewCycle = {
        id: this.generateId('cycle'),
        name: cycleData.name,
        description: cycleData.description,
        reviewType: cycleData.reviewType,
        startDate: cycleData.startDate,
        endDate: cycleData.endDate,
        
        // Calculate deadlines based on cycle duration
        selfAssessmentDeadline: this.addDays(cycleData.startDate, 14),
        peerFeedbackDeadline: this.addDays(cycleData.startDate, 21),
        managerReviewDeadline: this.addDays(cycleData.startDate, 35),
        hrReviewDeadline: this.addDays(cycleData.startDate, 42),
        calibrationDate: this.addDays(cycleData.startDate, 49),
        finalizationDeadline: this.addDays(cycleData.startDate, 56),
        acknowledgmentDeadline: this.addDays(cycleData.startDate, 63),
        
        status: ReviewCycleStatus.PLANNING,
        template: this.reviewTemplates.get(cycleData.templateId) || this.getDefaultTemplate(),
        eligibilityRules: cycleData.eligibilityRules,
        notifications: this.getDefaultNotificationSettings(),
        participantCount: 0,
        completedCount: 0,
        createdBy: cycleData.createdBy,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveReviewCycle(cycle);
      
      this.logger.log(`Review cycle created: ${cycle.id}`);
      return cycle;
    } catch (error) {
      throw new BadRequestException(`Failed to create review cycle: ${error.message}`);
    }
  }

  async startReviewCycle(cycleId: string): Promise<ReviewCycle> {
    const cycle = this.reviewCycles.get(cycleId);
    if (!cycle) {
      throw new NotFoundException('Review cycle not found');
    }

    if (cycle.status !== ReviewCycleStatus.PLANNING) {
      throw new BadRequestException('Review cycle is not in planning status');
    }

    cycle.status = ReviewCycleStatus.ACTIVE;
    cycle.updatedAt = new Date();

    // Generate reviews for eligible employees
    await this.generateReviewsForCycle(cycle);

    this.reviewCycles.set(cycleId, cycle);
    
    this.logger.log(`Review cycle started: ${cycleId}`);
    return cycle;
  }

  // ============================================================================
  // ANALYTICS AND REPORTING
  // ============================================================================

  async generatePerformanceAnalytics(analyticsData: {
    reportType: AnalyticsReportType;
    parameters: AnalyticsParameters;
    generatedBy: string;
  }): Promise<PerformanceAnalytics> {
    try {
      const reportId = this.generateId('analytics');
      
      let data: any = {};
      let insights: PerformanceInsight[] = [];
      
      switch (analyticsData.reportType) {
        case AnalyticsReportType.PERFORMANCE_DISTRIBUTION:
          data = await this.generatePerformanceDistributionData(analyticsData.parameters);
          insights = await this.generatePerformanceInsights(data);
          break;
        case AnalyticsReportType.GOAL_COMPLETION:
          data = await this.generateGoalCompletionData(analyticsData.parameters);
          insights = await this.generateGoalInsights(data);
          break;
        case AnalyticsReportType.COMPETENCY_ANALYSIS:
          data = await this.generateCompetencyAnalysisData(analyticsData.parameters);
          insights = await this.generateCompetencyInsights(data);
          break;
        default:
          throw new BadRequestException('Unsupported analytics report type');
      }
      
      const analytics: PerformanceAnalytics = {
        reportId,
        reportType: analyticsData.reportType,
        parameters: analyticsData.parameters,
        generatedAt: new Date(),
        generatedBy: analyticsData.generatedBy,
        data,
        insights
      };
      
      this.logger.log(`Performance analytics generated: ${analyticsData.reportType} by ${analyticsData.generatedBy}`);
      return analytics;
    } catch (error) {
      throw new BadRequestException(`Failed to generate performance analytics: ${error.message}`);
    }
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private async savePerformanceReview(review: PerformanceReview): Promise<void> {
    this.performanceReviews.set(review.id, review);
  }

  private async saveGoal(goal: Goal): Promise<void> {
    this.goals.set(goal.id, goal);
  }

  private async saveReviewCycle(cycle: ReviewCycle): Promise<void> {
    this.reviewCycles.set(cycle.id, cycle);
  }

  private async initializeReviewSteps(review: PerformanceReview): Promise<ReviewStep[]> {
    const baseDate = new Date();
    return [
      {
        id: this.generateId('step'),
        stepType: ReviewStepType.SELF_ASSESSMENT,
        assignedTo: review.employeeId,
        status: StepStatus.PENDING,
        dueDate: this.addDays(baseDate, 14),
        order: 1
      },
      {
        id: this.generateId('step'),
        stepType: ReviewStepType.PEER_FEEDBACK,
        assignedTo: 'peers',
        status: StepStatus.PENDING,
        dueDate: this.addDays(baseDate, 21),
        order: 2
      },
      {
        id: this.generateId('step'),
        stepType: ReviewStepType.MANAGER_REVIEW,
        assignedTo: review.reviewerId,
        status: StepStatus.PENDING,
        dueDate: this.addDays(baseDate, 35),
        order: 3
      },
      {
        id: this.generateId('step'),
        stepType: ReviewStepType.HR_REVIEW,
        assignedTo: 'hr',
        status: StepStatus.PENDING,
        dueDate: this.addDays(baseDate, 42),
        order: 4
      },
      {
        id: this.generateId('step'),
        stepType: ReviewStepType.FINALIZATION,
        assignedTo: review.reviewerId,
        status: StepStatus.PENDING,
        dueDate: this.addDays(baseDate, 56),
        order: 5
      },
      {
        id: this.generateId('step'),
        stepType: ReviewStepType.ACKNOWLEDGMENT,
        assignedTo: review.employeeId,
        status: StepStatus.PENDING,
        dueDate: this.addDays(baseDate, 63),
        order: 6
      }
    ];
  }

  private async applyTemplate(review: PerformanceReview, templateId: string): Promise<void> {
    const template = this.reviewTemplates.get(templateId);
    if (!template) return;

    // Initialize competency ratings from template
    review.competencyRatings = template.competencies.map(comp => ({
      competencyId: comp.id,
      competencyName: comp.name,
      category: comp.category,
      rating: RatingScale.NOT_APPLICABLE,
      score: 0,
      weight: comp.weight,
      comments: '',
      evidenceLinks: []
    }));
  }

  private async activateNextReviewStep(review: PerformanceReview): Promise<void> {
    const nextStep = review.reviewSteps
      .filter(step => step.status === StepStatus.PENDING)
      .sort((a, b) => a.order - b.order)[0];

    if (nextStep) {
      nextStep.status = StepStatus.IN_PROGRESS;
    }
  }

  private async generateReviewsForCycle(cycle: ReviewCycle): Promise<void> {
    // Mock implementation - would normally query employee database
    const eligibleEmployees = ['emp001', 'emp002', 'emp003']; // Mock data
    
    for (const employeeId of eligibleEmployees) {
      await this.createPerformanceReview({
        employeeId,
        reviewerId: 'mgr001', // Mock manager
        reviewType: cycle.reviewType,
        reviewCycleId: cycle.id,
        reviewPeriodStart: cycle.startDate,
        reviewPeriodEnd: cycle.endDate,
        templateId: cycle.template.id,
        createdBy: 'system'
      });
    }
    
    cycle.participantCount = eligibleEmployees.length;
  }

  private async generatePerformanceDistributionData(parameters: AnalyticsParameters): Promise<any> {
    // Mock implementation
    return {
      distribution: {
        [RatingScale.EXCEEDS_EXPECTATIONS]: 15,
        [RatingScale.MEETS_EXPECTATIONS]: 70,
        [RatingScale.BELOW_EXPECTATIONS]: 12,
        [RatingScale.UNSATISFACTORY]: 3
      },
      totalReviews: 100,
      averageScore: 3.2
    };
  }

  private async generateGoalCompletionData(parameters: AnalyticsParameters): Promise<any> {
    // Mock implementation
    return {
      totalGoals: 250,
      completedGoals: 180,
      overallCompletionRate: 72,
      byType: {
        [GoalType.PERFORMANCE]: { total: 100, completed: 78, rate: 78 },
        [GoalType.DEVELOPMENT]: { total: 80, completed: 65, rate: 81 },
        [GoalType.STRATEGIC]: { total: 70, completed: 37, rate: 53 }
      }
    };
  }

  private async generateCompetencyAnalysisData(parameters: AnalyticsParameters): Promise<any> {
    // Mock implementation
    return {
      competencies: [
        { name: 'Technical Skills', averageRating: 3.4, trend: 'improving' },
        { name: 'Leadership', averageRating: 3.1, trend: 'stable' },
        { name: 'Communication', averageRating: 3.6, trend: 'improving' }
      ]
    };
  }

  private async generatePerformanceInsights(data: any): Promise<PerformanceInsight[]> {
    return [
      {
        type: InsightType.TREND,
        title: 'Performance Distribution Trend',
        description: 'Performance ratings show normal distribution with 70% meeting expectations',
        impact: InsightImpact.MEDIUM,
        recommendations: [
          'Focus development efforts on bottom 15% performers',
          'Create stretch assignments for top performers'
        ],
        data: data.distribution
      }
    ];
  }

  private async generateGoalInsights(data: any): Promise<PerformanceInsight[]> {
    return [
      {
        type: InsightType.OPPORTUNITY,
        title: 'Strategic Goal Completion Gap',
        description: 'Strategic goals have lower completion rate (53%) compared to other goal types',
        impact: InsightImpact.HIGH,
        recommendations: [
          'Review strategic goal clarity and feasibility',
          'Provide additional support for strategic initiatives'
        ],
        data: data.byType
      }
    ];
  }

  private async generateCompetencyInsights(data: any): Promise<PerformanceInsight[]> {
    return [
      {
        type: InsightType.TREND,
        title: 'Communication Skills Leading',
        description: 'Communication competency shows highest average rating and improving trend',
        impact: InsightImpact.MEDIUM,
        recommendations: [
          'Leverage communication strengths for knowledge sharing',
          'Focus on technical skills development'
        ],
        data: data.competencies
      }
    ];
  }

  private getDefaultTemplate(): ReviewTemplate {
    return {
      id: 'default_template',
      name: 'Standard Performance Review',
      competencies: [
        {
          id: 'comp1',
          name: 'Technical Skills',
          description: 'Job-specific technical competencies',
          category: CompetencyCategory.TECHNICAL,
          weight: 30,
          isRequired: true
        },
        {
          id: 'comp2',
          name: 'Communication',
          description: 'Verbal and written communication skills',
          category: CompetencyCategory.COMMUNICATION,
          weight: 25,
          isRequired: true
        },
        {
          id: 'comp3',
          name: 'Teamwork',
          description: 'Collaboration and team participation',
          category: CompetencyCategory.TEAMWORK,
          weight: 25,
          isRequired: true
        },
        {
          id: 'comp4',
          name: 'Problem Solving',
          description: 'Analytical thinking and problem resolution',
          category: CompetencyCategory.PROBLEM_SOLVING,
          weight: 20,
          isRequired: true
        }
      ],
      questions: [],
      ratingScale: [
        RatingScale.EXCEEDS_EXPECTATIONS,
        RatingScale.MEETS_EXPECTATIONS,
        RatingScale.BELOW_EXPECTATIONS,
        RatingScale.UNSATISFACTORY
      ],
      sections: []
    };
  }

  private getDefaultNotificationSettings(): NotificationSetting[] {
    return [
      {
        event: NotificationEvent.CYCLE_START,
        recipients: [NotificationRecipient.EMPLOYEE, NotificationRecipient.MANAGER],
        template: 'cycle_start_notification',
        timing: { daysBeforeDeadline: 0, reminderFrequency: 7, maxReminders: 3 }
      },
      {
        event: NotificationEvent.SELF_ASSESSMENT_DUE,
        recipients: [NotificationRecipient.EMPLOYEE],
        template: 'self_assessment_reminder',
        timing: { daysBeforeDeadline: 3, reminderFrequency: 2, maxReminders: 3 }
      }
    ];
  }

  private addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializeDefaultData(): void {
    // Initialize default review template
    const defaultTemplate = this.getDefaultTemplate();
    this.reviewTemplates.set(defaultTemplate.id, defaultTemplate);
    
    this.logger.log('Performance Review Service initialized with default data');
  }
}