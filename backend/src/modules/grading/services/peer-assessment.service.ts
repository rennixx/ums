import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';

// DTOs and Interfaces for Peer Assessment
export interface PeerAssessmentSetup {
  id: string;
  assessmentId: string;
  title: string;
  description: string;
  isAnonymous: boolean;
  reviewsPerStudent: number;
  reviewsPerSubmission: number;
  selfAssessmentEnabled: boolean;
  criteriaTemplate: AssessmentCriteria[];
  assignmentMethod: 'RANDOM' | 'INSTRUCTOR_ASSIGNED' | 'STUDENT_CHOICE';
  openDate: Date;
  dueDate: Date;
  status: 'DRAFT' | 'ACTIVE' | 'CLOSED' | 'COMPLETED';
  settings: PeerAssessmentSettings;
}

export interface AssessmentCriteria {
  id: string;
  name: string;
  description: string;
  weight: number;
  scale: CriteriaScale;
  isRequired: boolean;
  displayOrder: number;
}

export interface CriteriaScale {
  type: 'NUMERIC' | 'RUBRIC' | 'LIKERT' | 'BINARY';
  minValue: number;
  maxValue: number;
  labels?: ScaleLabel[];
  rubricLevels?: RubricLevel[];
}

export interface ScaleLabel {
  value: number;
  label: string;
  description?: string;
}

export interface RubricLevel {
  level: number;
  title: string;
  description: string;
  points: number;
}

export interface PeerAssessmentSettings {
  allowEditAfterSubmission: boolean;
  showReviewsToAuthors: boolean;
  showReviewerNames: boolean;
  requireJustification: boolean;
  minimumReviewLength: number;
  gradingMethod: 'AVERAGE' | 'MEDIAN' | 'WEIGHTED' | 'INSTRUCTOR_MODERATED';
  outlierDetection: boolean;
  qualityThreshold: number;
}

export interface PeerReview {
  id: string;
  peerAssessmentId: string;
  reviewerId: string;
  revieweeId: string;
  submissionId: string;
  status: 'ASSIGNED' | 'IN_PROGRESS' | 'SUBMITTED' | 'FLAGGED';
  criteriaScores: CriteriaScore[];
  overallScore: number;
  overallComments: string;
  strengthsComments: string;
  improvementsComments: string;
  submittedAt?: Date;
  timeSpentMinutes: number;
  qualityScore?: number;
  flags?: ReviewFlag[];
}

export interface CriteriaScore {
  criteriaId: string;
  score: number;
  comments?: string;
  confidence: number; // 1-5 scale
}

export interface ReviewFlag {
  type: 'INAPPROPRIATE_CONTENT' | 'INSUFFICIENT_FEEDBACK' | 'BIAS_DETECTED' | 'COPY_PASTE' | 'QUALITY_CONCERN';
  reason: string;
  flaggedBy: 'SYSTEM' | 'INSTRUCTOR' | 'STUDENT';
  flaggedAt: Date;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface PeerAssessmentResults {
  studentId: string;
  submissionId: string;
  receivedReviews: PeerReview[];
  givenReviews: PeerReview[];
  aggregatedScores: AggregatedScore[];
  finalScore: number;
  grade: string;
  reviewQualityScore: number;
  participationScore: number;
  feedback: ConsolidatedFeedback;
}

export interface AggregatedScore {
  criteriaId: string;
  scores: number[];
  mean: number;
  median: number;
  standardDeviation: number;
  weightedScore: number;
  outliers: number[];
}

export interface ConsolidatedFeedback {
  strengths: string[];
  improvements: string[];
  commonThemes: string[];
  actionableItems: string[];
}

@Injectable()
export class PeerAssessmentService {
  constructor(private readonly prisma: PrismaService) {}

  // Create a new peer assessment setup
  async createPeerAssessment(assessmentId: string, setup: Partial<PeerAssessmentSetup>): Promise<PeerAssessmentSetup> {
    // Validate assessment exists by checking if there are any grades for this assessment
    const existingGrades = await this.prisma.grade.findFirst({
      where: { id: assessmentId },
    });

    if (!existingGrades) {
      throw new NotFoundException('Assessment not found');
    }

    const peerAssessment: PeerAssessmentSetup = {
      id: `peer_${Date.now()}`,
      assessmentId,
      title: setup.title || 'Peer Assessment',
      description: setup.description || '',
      isAnonymous: setup.isAnonymous ?? true,
      reviewsPerStudent: setup.reviewsPerStudent || 3,
      reviewsPerSubmission: setup.reviewsPerSubmission || 3,
      selfAssessmentEnabled: setup.selfAssessmentEnabled ?? false,
      criteriaTemplate: setup.criteriaTemplate || this.getDefaultCriteria(),
      assignmentMethod: setup.assignmentMethod || 'RANDOM',
      openDate: setup.openDate || new Date(),
      dueDate: setup.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      status: 'DRAFT',
      settings: setup.settings || this.getDefaultSettings(),
    };

    // Store peer assessment (would need PeerAssessment model)
    console.log('Created peer assessment:', peerAssessment.id);

    return peerAssessment;
  }

  private getDefaultCriteria(): AssessmentCriteria[] {
    return [
      {
        id: 'criteria_1',
        name: 'Content Quality',
        description: 'Relevance, accuracy, and depth of content',
        weight: 0.4,
        scale: {
          type: 'RUBRIC',
          minValue: 1,
          maxValue: 4,
          rubricLevels: [
            { level: 1, title: 'Poor', description: 'Content is unclear, inaccurate, or irrelevant', points: 1 },
            { level: 2, title: 'Fair', description: 'Content is somewhat clear but lacks depth', points: 2 },
            { level: 3, title: 'Good', description: 'Content is clear, accurate, and well-developed', points: 3 },
            { level: 4, title: 'Excellent', description: 'Content is exceptional, insightful, and comprehensive', points: 4 },
          ],
        },
        isRequired: true,
        displayOrder: 1,
      },
      {
        id: 'criteria_2',
        name: 'Organization',
        description: 'Structure, flow, and logical presentation',
        weight: 0.25,
        scale: {
          type: 'NUMERIC',
          minValue: 1,
          maxValue: 5,
          labels: [
            { value: 1, label: 'Poor', description: 'Disorganized and confusing' },
            { value: 2, label: 'Below Average', description: 'Some organization but unclear structure' },
            { value: 3, label: 'Average', description: 'Generally well-organized' },
            { value: 4, label: 'Good', description: 'Clear structure and logical flow' },
            { value: 5, label: 'Excellent', description: 'Exceptionally well-organized and coherent' },
          ],
        },
        isRequired: true,
        displayOrder: 2,
      },
      {
        id: 'criteria_3',
        name: 'Writing Quality',
        description: 'Grammar, style, and clarity of expression',
        weight: 0.2,
        scale: {
          type: 'LIKERT',
          minValue: 1,
          maxValue: 5,
          labels: [
            { value: 1, label: 'Strongly Disagree' },
            { value: 2, label: 'Disagree' },
            { value: 3, label: 'Neutral' },
            { value: 4, label: 'Agree' },
            { value: 5, label: 'Strongly Agree' },
          ],
        },
        isRequired: false,
        displayOrder: 3,
      },
      {
        id: 'criteria_4',
        name: 'Critical Thinking',
        description: 'Analysis, evaluation, and original thought',
        weight: 0.15,
        scale: {
          type: 'BINARY',
          minValue: 0,
          maxValue: 1,
          labels: [
            { value: 0, label: 'Not Demonstrated' },
            { value: 1, label: 'Demonstrated' },
          ],
        },
        isRequired: false,
        displayOrder: 4,
      },
    ];
  }

  private getDefaultSettings(): PeerAssessmentSettings {
    return {
      allowEditAfterSubmission: false,
      showReviewsToAuthors: true,
      showReviewerNames: false,
      requireJustification: true,
      minimumReviewLength: 100,
      gradingMethod: 'AVERAGE',
      outlierDetection: true,
      qualityThreshold: 3.0,
    };
  }

  // Assign reviews to students
  async assignReviews(peerAssessmentId: string): Promise<{ assignments: any[]; stats: any }> {
    const peerAssessment = await this.getPeerAssessment(peerAssessmentId);
    
    if (!peerAssessment) {
      throw new NotFoundException('Peer assessment not found');
    }

    // Get all submissions for this assessment
    const submissions = await this.getSubmissions(peerAssessment.assessmentId);
    
    if (submissions.length < 2) {
      throw new BadRequestException('At least 2 submissions required for peer assessment');
    }

    // Generate review assignments based on method
    const assignments = await this.generateReviewAssignments(
      peerAssessment,
      submissions,
    );

    // Store assignments (would need PeerReviewAssignment model)
    console.log('Generated', assignments.length, 'review assignments');

    const stats = {
      totalSubmissions: submissions.length,
      totalAssignments: assignments.length,
      averageReviewsPerStudent: assignments.length / submissions.length,
      assignmentMethod: peerAssessment.assignmentMethod,
    };

    return { assignments, stats };
  }

  private async getPeerAssessment(id: string): Promise<PeerAssessmentSetup | null> {
    // Mock retrieval (would query database)
    return {
      id,
      assessmentId: 'assessment_1',
      title: 'Peer Review Assignment',
      description: 'Review your peers\' work',
      isAnonymous: true,
      reviewsPerStudent: 3,
      reviewsPerSubmission: 3,
      selfAssessmentEnabled: false,
      criteriaTemplate: this.getDefaultCriteria(),
      assignmentMethod: 'RANDOM',
      openDate: new Date(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE',
      settings: this.getDefaultSettings(),
    };
  }

  private async getSubmissions(assessmentId: string): Promise<any[]> {
    // Mock submissions (would query database)
    return [
      { id: 'sub_1', studentId: 'student_1', content: 'Submission 1 content' },
      { id: 'sub_2', studentId: 'student_2', content: 'Submission 2 content' },
      { id: 'sub_3', studentId: 'student_3', content: 'Submission 3 content' },
      { id: 'sub_4', studentId: 'student_4', content: 'Submission 4 content' },
      { id: 'sub_5', studentId: 'student_5', content: 'Submission 5 content' },
    ];
  }

  private async generateReviewAssignments(
    peerAssessment: PeerAssessmentSetup,
    submissions: any[],
  ): Promise<any[]> {
    const assignments: any[] = [];
    
    switch (peerAssessment.assignmentMethod) {
      case 'RANDOM':
        return this.generateRandomAssignments(peerAssessment, submissions);
      case 'INSTRUCTOR_ASSIGNED':
        return this.generateInstructorAssignments(peerAssessment, submissions);
      case 'STUDENT_CHOICE':
        return this.generateChoiceBasedAssignments(peerAssessment, submissions);
      default:
        return this.generateRandomAssignments(peerAssessment, submissions);
    }
  }

  private generateRandomAssignments(peerAssessment: PeerAssessmentSetup, submissions: any[]): any[] {
    const assignments: any[] = [];
    const reviewsPerStudent = peerAssessment.reviewsPerStudent;
    
    // Create a copy of submissions for each student to select from
    submissions.forEach(reviewerSubmission => {
      const availableSubmissions = submissions.filter(
        sub => sub.studentId !== reviewerSubmission.studentId
      );
      
      // Randomly select submissions to review
      const shuffled = availableSubmissions.sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, Math.min(reviewsPerStudent, shuffled.length));
      
      selected.forEach(revieweeSubmission => {
        assignments.push({
          id: `assignment_${assignments.length + 1}`,
          peerAssessmentId: peerAssessment.id,
          reviewerId: reviewerSubmission.studentId,
          revieweeId: revieweeSubmission.studentId,
          submissionId: revieweeSubmission.id,
          assignedAt: new Date(),
          status: 'ASSIGNED',
        });
      });
    });
    
    return assignments;
  }

  private generateInstructorAssignments(peerAssessment: PeerAssessmentSetup, submissions: any[]): any[] {
    // Placeholder for instructor-defined assignments
    // In practice, this would use pre-defined assignment rules
    return this.generateRandomAssignments(peerAssessment, submissions);
  }

  private generateChoiceBasedAssignments(peerAssessment: PeerAssessmentSetup, submissions: any[]): any[] {
    // Placeholder for student choice assignments
    // Students would be presented with available submissions to choose from
    return this.generateRandomAssignments(peerAssessment, submissions);
  }

  // Submit a peer review
  async submitPeerReview(reviewData: {
    peerAssessmentId: string;
    reviewerId: string;
    submissionId: string;
    criteriaScores: CriteriaScore[];
    overallComments: string;
    strengthsComments: string;
    improvementsComments: string;
    timeSpentMinutes: number;
  }): Promise<PeerReview> {
    // Validate review assignment exists
    const assignment = await this.getReviewAssignment(
      reviewData.peerAssessmentId,
      reviewData.reviewerId,
      reviewData.submissionId,
    );

    if (!assignment) {
      throw new NotFoundException('Review assignment not found');
    }

    // Calculate overall score from criteria scores
    const peerAssessment = await this.getPeerAssessment(reviewData.peerAssessmentId);
    const overallScore = this.calculateOverallScore(
      reviewData.criteriaScores,
      peerAssessment!.criteriaTemplate,
    );

    const review: PeerReview = {
      id: `review_${Date.now()}`,
      peerAssessmentId: reviewData.peerAssessmentId,
      reviewerId: reviewData.reviewerId,
      revieweeId: assignment.revieweeId,
      submissionId: reviewData.submissionId,
      status: 'SUBMITTED',
      criteriaScores: reviewData.criteriaScores,
      overallScore,
      overallComments: reviewData.overallComments,
      strengthsComments: reviewData.strengthsComments,
      improvementsComments: reviewData.improvementsComments,
      submittedAt: new Date(),
      timeSpentMinutes: reviewData.timeSpentMinutes,
    };

    // Perform quality checks
    const qualityFlags = await this.performQualityChecks(review, peerAssessment!);
    if (qualityFlags.length > 0) {
      review.flags = qualityFlags;
      review.status = 'FLAGGED';
    }

    review.qualityScore = await this.calculateReviewQuality(review, peerAssessment!);

    // Store review (would need PeerReview model)
    console.log('Submitted peer review:', review.id);

    return review;
  }

  private async getReviewAssignment(peerAssessmentId: string, reviewerId: string, submissionId: string): Promise<any> {
    // Mock assignment lookup (would query database)
    return {
      peerAssessmentId,
      reviewerId,
      revieweeId: 'student_target',
      submissionId,
      assignedAt: new Date(),
      status: 'ASSIGNED',
    };
  }

  private calculateOverallScore(criteriaScores: CriteriaScore[], criteria: AssessmentCriteria[]): number {
    let weightedSum = 0;
    let totalWeight = 0;

    criteriaScores.forEach(score => {
      const criterion = criteria.find(c => c.id === score.criteriaId);
      if (criterion) {
        weightedSum += score.score * criterion.weight;
        totalWeight += criterion.weight;
      }
    });

    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  }

  private async performQualityChecks(review: PeerReview, peerAssessment: PeerAssessmentSetup): Promise<ReviewFlag[]> {
    const flags: ReviewFlag[] = [];

    // Check minimum comment length
    const totalCommentLength = 
      (review.overallComments?.length || 0) + 
      (review.strengthsComments?.length || 0) + 
      (review.improvementsComments?.length || 0);

    if (totalCommentLength < peerAssessment.settings.minimumReviewLength) {
      flags.push({
        type: 'INSUFFICIENT_FEEDBACK',
        reason: `Total comment length (${totalCommentLength}) below minimum (${peerAssessment.settings.minimumReviewLength})`,
        flaggedBy: 'SYSTEM',
        flaggedAt: new Date(),
        severity: 'MEDIUM',
      });
    }

    // Check for copy-paste patterns
    if (this.detectCopyPaste(review)) {
      flags.push({
        type: 'COPY_PASTE',
        reason: 'Potential copy-paste detected in comments',
        flaggedBy: 'SYSTEM',
        flaggedAt: new Date(),
        severity: 'HIGH',
      });
    }

    // Check for inappropriate content
    if (this.detectInappropriateContent(review)) {
      flags.push({
        type: 'INAPPROPRIATE_CONTENT',
        reason: 'Potentially inappropriate content detected',
        flaggedBy: 'SYSTEM',
        flaggedAt: new Date(),
        severity: 'HIGH',
      });
    }

    return flags;
  }

  private detectCopyPaste(review: PeerReview): boolean {
    // Simple pattern detection (in production, use more sophisticated methods)
    const comments = [
      review.overallComments,
      review.strengthsComments,
      review.improvementsComments,
    ].filter(Boolean);

    // Check for repeated phrases
    const phrases = comments.join(' ').toLowerCase().split(/[.!?]+/);
    const phraseCounts = new Map<string, number>();
    
    phrases.forEach(phrase => {
      const trimmed = phrase.trim();
      if (trimmed.length > 10) {
        phraseCounts.set(trimmed, (phraseCounts.get(trimmed) || 0) + 1);
      }
    });

    // Flag if any phrase appears more than twice
    return Array.from(phraseCounts.values()).some(count => count > 2);
  }

  private detectInappropriateContent(review: PeerReview): boolean {
    // Simple content filtering (in production, use professional content moderation services)
    const inappropriateWords = [
      'stupid', 'dumb', 'terrible', 'awful', 'hate', 'worst', 'garbage',
      // Add more as needed
    ];

    const allText = [
      review.overallComments,
      review.strengthsComments,
      review.improvementsComments,
    ].join(' ').toLowerCase();

    return inappropriateWords.some(word => allText.includes(word));
  }

  private async calculateReviewQuality(review: PeerReview, peerAssessment: PeerAssessmentSetup): Promise<number> {
    let qualityScore = 5.0; // Start with perfect score

    // Deduct for flags
    if (review.flags) {
      review.flags.forEach(flag => {
        switch (flag.severity) {
          case 'HIGH':
            qualityScore -= 2.0;
            break;
          case 'MEDIUM':
            qualityScore -= 1.0;
            break;
          case 'LOW':
            qualityScore -= 0.5;
            break;
        }
      });
    }

    // Consider comment length and detail
    const totalCommentLength = 
      (review.overallComments?.length || 0) + 
      (review.strengthsComments?.length || 0) + 
      (review.improvementsComments?.length || 0);

    if (totalCommentLength > peerAssessment.settings.minimumReviewLength * 2) {
      qualityScore += 0.5; // Bonus for detailed feedback
    }

    // Consider time spent (reasonable range suggests thoughtful review)
    if (review.timeSpentMinutes >= 10 && review.timeSpentMinutes <= 120) {
      qualityScore += 0.5;
    }

    return Math.max(0, Math.min(5, qualityScore));
  }

  // Calculate final peer assessment results
  async calculatePeerAssessmentResults(peerAssessmentId: string, studentId: string): Promise<PeerAssessmentResults> {
    // Get all reviews for this student's submission
    const receivedReviews = await this.getReceivedReviews(peerAssessmentId, studentId);
    
    // Get all reviews given by this student
    const givenReviews = await this.getGivenReviews(peerAssessmentId, studentId);

    // Calculate aggregated scores
    const aggregatedScores = this.calculateAggregatedScores(receivedReviews);
    
    // Calculate final score
    const peerAssessment = await this.getPeerAssessment(peerAssessmentId);
    const finalScore = this.calculateFinalScore(aggregatedScores, peerAssessment!.settings);

    // Generate consolidated feedback
    const feedback = this.generateConsolidatedFeedback(receivedReviews);

    // Calculate participation and review quality scores
    const reviewQualityScore = this.calculateAverageReviewQuality(givenReviews);
    const participationScore = this.calculateParticipationScore(givenReviews, peerAssessment!);

    return {
      studentId,
      submissionId: receivedReviews[0]?.submissionId || '',
      receivedReviews,
      givenReviews,
      aggregatedScores,
      finalScore,
      grade: this.convertScoreToGrade(finalScore),
      reviewQualityScore,
      participationScore,
      feedback,
    };
  }

  private async getReceivedReviews(peerAssessmentId: string, studentId: string): Promise<PeerReview[]> {
    // Mock received reviews (would query database)
    return [
      {
        id: 'review_1',
        peerAssessmentId,
        reviewerId: 'reviewer_1',
        revieweeId: studentId,
        submissionId: 'submission_1',
        status: 'SUBMITTED',
        criteriaScores: [
          { criteriaId: 'criteria_1', score: 3.5, confidence: 4 },
          { criteriaId: 'criteria_2', score: 4.0, confidence: 5 },
        ],
        overallScore: 3.75,
        overallComments: 'Good work overall with room for improvement',
        strengthsComments: 'Clear writing and good organization',
        improvementsComments: 'Could use more detailed analysis',
        submittedAt: new Date(),
        timeSpentMinutes: 25,
        qualityScore: 4.2,
      },
      // More reviews...
    ];
  }

  private async getGivenReviews(peerAssessmentId: string, studentId: string): Promise<PeerReview[]> {
    // Mock given reviews (would query database)
    return [
      {
        id: 'review_given_1',
        peerAssessmentId,
        reviewerId: studentId,
        revieweeId: 'student_2',
        submissionId: 'submission_2',
        status: 'SUBMITTED',
        criteriaScores: [
          { criteriaId: 'criteria_1', score: 4.0, confidence: 4 },
          { criteriaId: 'criteria_2', score: 3.5, confidence: 3 },
        ],
        overallScore: 3.75,
        overallComments: 'Well-structured paper with good insights',
        strengthsComments: 'Excellent research and citations',
        improvementsComments: 'Minor grammar issues',
        submittedAt: new Date(),
        timeSpentMinutes: 30,
        qualityScore: 4.5,
      },
      // More reviews...
    ];
  }

  private calculateAggregatedScores(reviews: PeerReview[]): AggregatedScore[] {
    const scoresByCriteria = new Map<string, number[]>();

    reviews.forEach(review => {
      review.criteriaScores.forEach(score => {
        if (!scoresByCriteria.has(score.criteriaId)) {
          scoresByCriteria.set(score.criteriaId, []);
        }
        scoresByCriteria.get(score.criteriaId)!.push(score.score);
      });
    });

    return Array.from(scoresByCriteria.entries()).map(([criteriaId, scores]) => {
      const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
      const sortedScores = [...scores].sort((a, b) => a - b);
      const median = sortedScores.length % 2 === 0
        ? (sortedScores[sortedScores.length / 2 - 1] + sortedScores[sortedScores.length / 2]) / 2
        : sortedScores[Math.floor(sortedScores.length / 2)];

      const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
      const standardDeviation = Math.sqrt(variance);

      // Identify outliers (scores more than 2 standard deviations from mean)
      const outliers = scores.filter(score => Math.abs(score - mean) > 2 * standardDeviation);

      return {
        criteriaId,
        scores,
        mean,
        median,
        standardDeviation,
        weightedScore: median, // Use median to reduce outlier impact
        outliers,
      };
    });
  }

  private calculateFinalScore(aggregatedScores: AggregatedScore[], settings: PeerAssessmentSettings): number {
    switch (settings.gradingMethod) {
      case 'AVERAGE':
        return aggregatedScores.reduce((sum, score) => sum + score.mean, 0) / aggregatedScores.length;
      case 'MEDIAN':
        return aggregatedScores.reduce((sum, score) => sum + score.median, 0) / aggregatedScores.length;
      case 'WEIGHTED':
        return aggregatedScores.reduce((sum, score) => sum + score.weightedScore, 0) / aggregatedScores.length;
      default:
        return aggregatedScores.reduce((sum, score) => sum + score.median, 0) / aggregatedScores.length;
    }
  }

  private generateConsolidatedFeedback(reviews: PeerReview[]): ConsolidatedFeedback {
    const strengths: string[] = [];
    const improvements: string[] = [];

    reviews.forEach(review => {
      if (review.strengthsComments) {
        strengths.push(review.strengthsComments);
      }
      if (review.improvementsComments) {
        improvements.push(review.improvementsComments);
      }
    });

    // Extract common themes (simplified)
    const commonThemes = this.extractCommonThemes([...strengths, ...improvements]);
    const actionableItems = this.extractActionableItems(improvements);

    return {
      strengths,
      improvements,
      commonThemes,
      actionableItems,
    };
  }

  private extractCommonThemes(comments: string[]): string[] {
    // Simplified theme extraction (in production, use NLP)
    const keywords = ['organization', 'content', 'writing', 'analysis', 'research', 'clarity'];
    const themes: string[] = [];

    keywords.forEach(keyword => {
      const mentionCount = comments.filter(comment => 
        comment.toLowerCase().includes(keyword)
      ).length;

      if (mentionCount >= 2) {
        themes.push(`${keyword} (mentioned ${mentionCount} times)`);
      }
    });

    return themes;
  }

  private extractActionableItems(improvements: string[]): string[] {
    // Extract actionable feedback items (simplified)
    const actionWords = ['improve', 'add', 'include', 'consider', 'revise', 'expand'];
    
    return improvements.filter(improvement => 
      actionWords.some(word => improvement.toLowerCase().includes(word))
    ).slice(0, 5); // Limit to top 5
  }

  private calculateAverageReviewQuality(reviews: PeerReview[]): number {
    if (reviews.length === 0) return 0;
    
    const totalQuality = reviews.reduce((sum, review) => sum + (review.qualityScore || 0), 0);
    return totalQuality / reviews.length;
  }

  private calculateParticipationScore(reviews: PeerReview[], peerAssessment: PeerAssessmentSetup): number {
    const expectedReviews = peerAssessment.reviewsPerStudent;
    const completedReviews = reviews.filter(r => r.status === 'SUBMITTED').length;
    
    return (completedReviews / expectedReviews) * 100;
  }

  private convertScoreToGrade(score: number): string {
    if (score >= 4.5) return 'A+';
    if (score >= 4.0) return 'A';
    if (score >= 3.7) return 'A-';
    if (score >= 3.3) return 'B+';
    if (score >= 3.0) return 'B';
    if (score >= 2.7) return 'B-';
    if (score >= 2.3) return 'C+';
    if (score >= 2.0) return 'C';
    if (score >= 1.7) return 'C-';
    if (score >= 1.3) return 'D+';
    if (score >= 1.0) return 'D';
    return 'F';
  }
}