import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';

export interface RubricCriterion {
  id: string;
  name: string;
  description: string;
  weight: number;
  maxPoints: number;
  order: number;
  levels: RubricLevel[];
  isRequired: boolean;
  tags: string[];
}

export interface RubricLevel {
  id: string;
  name: string;
  description: string;
  points: number;
  order: number;
  qualityIndicators: string[];
  color?: string;
}

export interface Rubric {
  id: string;
  title: string;
  description: string;
  type: 'HOLISTIC' | 'ANALYTIC' | 'SINGLE_POINT' | 'DEVELOPMENTAL';
  subject: string;
  assessmentType: string;
  maxScore: number;
  passingScore: number;
  criteria: RubricCriterion[];
  isPublic: boolean;
  isTemplate: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  usageCount: number;
  tags: string[];
  metadata: any;
}

export interface RubricAssessment {
  id: string;
  rubricId: string;
  studentId: string;
  assessorId: string;
  submissionId?: string;
  scores: RubricScore[];
  overallScore: number;
  overallGrade: string;
  feedback: string;
  strengths: string[];
  improvements: string[];
  timeSpent: number;
  assessmentDate: Date;
  isFinalized: boolean;
  metadata: any;
}

export interface RubricScore {
  criterionId: string;
  levelId: string;
  points: number;
  feedback: string;
  isExcused: boolean;
  adjustmentReason?: string;
}

export interface RubricAnalytics {
  rubricId: string;
  totalAssessments: number;
  averageScore: number;
  scoreDistribution: Array<{
    range: string;
    count: number;
    percentage: number;
  }>;
  criteriaAnalysis: Array<{
    criterionId: string;
    name: string;
    averageScore: number;
    mostCommonLevel: string;
    strengthArea: boolean;
    improvementArea: boolean;
  }>;
  reliability: {
    interRaterAgreement: number;
    cronbachAlpha: number;
    consistency: 'HIGH' | 'MODERATE' | 'LOW';
  };
}

@Injectable()
export class RubricService {
  constructor(private readonly prisma: PrismaService) {}

  // Create a new rubric
  async createRubric(
    rubricData: Partial<Rubric>,
    facultyId: string
  ): Promise<Rubric> {
    try {
      // Validate rubric data
      this.validateRubricData(rubricData);

      // Calculate max score
      const maxScore = rubricData.criteria?.reduce(
        (total, criterion) => total + criterion.maxPoints,
        0
      ) || 0;

      const rubric: Rubric = {
        id: `rubric_${Date.now()}`,
        title: rubricData.title || 'Untitled Rubric',
        description: rubricData.description || '',
        type: rubricData.type || 'ANALYTIC',
        subject: rubricData.subject || '',
        assessmentType: rubricData.assessmentType || 'GENERAL',
        maxScore,
        passingScore: rubricData.passingScore || maxScore * 0.7,
        criteria: rubricData.criteria || [],
        isPublic: rubricData.isPublic ?? false,
        isTemplate: rubricData.isTemplate ?? false,
        createdBy: facultyId,
        createdAt: new Date(),
        updatedAt: new Date(),
        usageCount: 0,
        tags: rubricData.tags || [],
        metadata: rubricData.metadata || {}
      };

      // Store rubric (simplified - would use database in real implementation)
      return rubric;
    } catch (error) {
      throw new Error(`Failed to create rubric: ${error.message}`);
    }
  }

  // Get rubric by ID
  async getRubricById(rubricId: string): Promise<Rubric> {
    try {
      // Simplified - would query database in real implementation
      const rubric = this.mockGetRubric(rubricId);
      
      if (!rubric) {
        throw new NotFoundException('Rubric not found');
      }

      return rubric;
    } catch (error) {
      throw new Error(`Failed to get rubric: ${error.message}`);
    }
  }

  // Update rubric
  async updateRubric(
    rubricId: string,
    updates: Partial<Rubric>,
    facultyId: string
  ): Promise<Rubric> {
    try {
      const existingRubric = await this.getRubricById(rubricId);

      // Check permission
      if (existingRubric.createdBy !== facultyId) {
        throw new BadRequestException('Not authorized to update this rubric');
      }

      // Validate updates
      if (updates.criteria) {
        this.validateRubricData(updates);
      }

      // Calculate new max score if criteria changed
      if (updates.criteria) {
        updates.maxScore = updates.criteria.reduce(
          (total, criterion) => total + criterion.maxPoints,
          0
        );
      }

      const updatedRubric: Rubric = {
        ...existingRubric,
        ...updates,
        updatedAt: new Date()
      };

      return updatedRubric;
    } catch (error) {
      throw new Error(`Failed to update rubric: ${error.message}`);
    }
  }

  // Clone rubric
  async cloneRubric(
    rubricId: string,
    facultyId: string,
    newTitle?: string
  ): Promise<Rubric> {
    try {
      const originalRubric = await this.getRubricById(rubricId);

      const clonedRubric: Rubric = {
        ...originalRubric,
        id: `rubric_${Date.now()}`,
        title: newTitle || `${originalRubric.title} (Copy)`,
        createdBy: facultyId,
        createdAt: new Date(),
        updatedAt: new Date(),
        usageCount: 0,
        isTemplate: false
      };

      return clonedRubric;
    } catch (error) {
      throw new Error(`Failed to clone rubric: ${error.message}`);
    }
  }

  // Search rubrics
  async searchRubrics(
    filters: {
      query?: string;
      type?: string;
      subject?: string;
      tags?: string[];
      isPublic?: boolean;
      isTemplate?: boolean;
      createdBy?: string;
    } = {},
    pagination: { page: number; limit: number } = { page: 1, limit: 20 }
  ): Promise<{ rubrics: Rubric[]; total: number; page: number; limit: number }> {
    try {
      // Simplified search implementation
      const allRubrics = this.mockGetAllRubrics();
      
      let filteredRubrics = allRubrics.filter(rubric => {
        if (filters.query && !rubric.title.toLowerCase().includes(filters.query.toLowerCase())) {
          return false;
        }
        if (filters.type && rubric.type !== filters.type) {
          return false;
        }
        if (filters.subject && rubric.subject !== filters.subject) {
          return false;
        }
        if (filters.isPublic !== undefined && rubric.isPublic !== filters.isPublic) {
          return false;
        }
        if (filters.isTemplate !== undefined && rubric.isTemplate !== filters.isTemplate) {
          return false;
        }
        if (filters.createdBy && rubric.createdBy !== filters.createdBy) {
          return false;
        }
        return true;
      });

      const startIndex = (pagination.page - 1) * pagination.limit;
      const endIndex = startIndex + pagination.limit;
      const paginatedRubrics = filteredRubrics.slice(startIndex, endIndex);

      return {
        rubrics: paginatedRubrics,
        total: filteredRubrics.length,
        page: pagination.page,
        limit: pagination.limit
      };
    } catch (error) {
      throw new Error(`Failed to search rubrics: ${error.message}`);
    }
  }

  // Assess using rubric
  async assessWithRubric(
    rubricId: string,
    studentId: string,
    assessorId: string,
    scores: RubricScore[],
    feedback: string = '',
    submissionId?: string
  ): Promise<RubricAssessment> {
    try {
      const rubric = await this.getRubricById(rubricId);

      // Validate scores
      this.validateRubricScores(rubric, scores);

      // Calculate overall score
      const overallScore = this.calculateOverallScore(rubric, scores);
      const overallGrade = this.calculateLetterGrade(overallScore, rubric.maxScore);

      // Generate automated feedback
      const automatedFeedback = this.generateAutomatedFeedback(rubric, scores);

      const assessment: RubricAssessment = {
        id: `assessment_${Date.now()}`,
        rubricId,
        studentId,
        assessorId,
        submissionId,
        scores,
        overallScore,
        overallGrade,
        feedback,
        strengths: automatedFeedback.strengths,
        improvements: automatedFeedback.improvements,
        timeSpent: 0,
        assessmentDate: new Date(),
        isFinalized: true,
        metadata: {}
      };

      // Store assessment (simplified)
      return assessment;
    } catch (error) {
      throw new Error(`Failed to assess with rubric: ${error.message}`);
    }
  }

  // Bulk assess multiple students
  async bulkAssessWithRubric(
    rubricId: string,
    assessments: Array<{
      studentId: string;
      scores: RubricScore[];
      feedback?: string;
      submissionId?: string;
    }>,
    assessorId: string
  ): Promise<{
    successful: RubricAssessment[];
    failed: Array<{ studentId: string; error: string }>;
  }> {
    try {
      const successful: RubricAssessment[] = [];
      const failed: Array<{ studentId: string; error: string }> = [];

      for (const assessmentData of assessments) {
        try {
          const assessment = await this.assessWithRubric(
            rubricId,
            assessmentData.studentId,
            assessorId,
            assessmentData.scores,
            assessmentData.feedback || '',
            assessmentData.submissionId
          );
          successful.push(assessment);
        } catch (error) {
          failed.push({
            studentId: assessmentData.studentId,
            error: error.message
          });
        }
      }

      return { successful, failed };
    } catch (error) {
      throw new Error(`Failed to bulk assess: ${error.message}`);
    }
  }

  // Get rubric analytics
  async getRubricAnalytics(rubricId: string): Promise<RubricAnalytics> {
    try {
      const rubric = await this.getRubricById(rubricId);
      
      // Get all assessments for this rubric (simplified)
      const assessments = this.mockGetAssessments(rubricId);

      if (assessments.length === 0) {
        throw new NotFoundException('No assessments found for this rubric');
      }

      // Calculate analytics
      const totalAssessments = assessments.length;
      const averageScore = assessments.reduce((sum, a) => sum + a.overallScore, 0) / totalAssessments;

      // Score distribution
      const scoreDistribution = this.calculateScoreDistribution(assessments, rubric.maxScore);

      // Criteria analysis
      const criteriaAnalysis = this.analyzeCriteriaPerformance(rubric, assessments);

      // Reliability metrics (simplified)
      const reliability = {
        interRaterAgreement: 0.85,
        cronbachAlpha: 0.82,
        consistency: 'HIGH' as const
      };

      return {
        rubricId,
        totalAssessments,
        averageScore,
        scoreDistribution,
        criteriaAnalysis,
        reliability
      };
    } catch (error) {
      throw new Error(`Failed to get rubric analytics: ${error.message}`);
    }
  }

  // Generate rubric templates
  async generateRubricTemplate(
    type: 'ESSAY' | 'PRESENTATION' | 'PROJECT' | 'LAB_REPORT' | 'DISCUSSION' | 'CUSTOM',
    subject?: string
  ): Promise<Rubric> {
    try {
      const templates = {
        ESSAY: this.createEssayRubricTemplate(),
        PRESENTATION: this.createPresentationRubricTemplate(),
        PROJECT: this.createProjectRubricTemplate(),
        LAB_REPORT: this.createLabReportRubricTemplate(),
        DISCUSSION: this.createDiscussionRubricTemplate(),
        CUSTOM: this.createCustomRubricTemplate()
      };

      const template = templates[type];
      template.subject = subject || template.subject;
      template.isTemplate = true;

      return template;
    } catch (error) {
      throw new Error(`Failed to generate rubric template: ${error.message}`);
    }
  }

  // Export rubric
  async exportRubric(
    rubricId: string,
    format: 'JSON' | 'CSV' | 'PDF' = 'JSON'
  ): Promise<{ data: string | Buffer; filename: string; mimeType: string }> {
    try {
      const rubric = await this.getRubricById(rubricId);

      switch (format) {
        case 'JSON':
          return {
            data: JSON.stringify(rubric, null, 2),
            filename: `rubric-${rubric.title.replace(/\s+/g, '-')}.json`,
            mimeType: 'application/json'
          };
        case 'CSV':
          return {
            data: this.convertRubricToCSV(rubric),
            filename: `rubric-${rubric.title.replace(/\s+/g, '-')}.csv`,
            mimeType: 'text/csv'
          };
        case 'PDF':
          // Simplified PDF generation
          return {
            data: Buffer.from(`Rubric: ${rubric.title}\n\n${JSON.stringify(rubric, null, 2)}`),
            filename: `rubric-${rubric.title.replace(/\s+/g, '-')}.pdf`,
            mimeType: 'application/pdf'
          };
        default:
          throw new BadRequestException('Unsupported export format');
      }
    } catch (error) {
      throw new Error(`Failed to export rubric: ${error.message}`);
    }
  }

  // Import rubric
  async importRubric(
    rubricData: any,
    facultyId: string,
    format: 'JSON' | 'CSV' = 'JSON'
  ): Promise<Rubric> {
    try {
      let parsedRubric: Partial<Rubric>;

      if (format === 'JSON') {
        parsedRubric = typeof rubricData === 'string' ? JSON.parse(rubricData) : rubricData;
      } else {
        // CSV parsing would be more complex
        throw new BadRequestException('CSV import not yet implemented');
      }

      // Remove ID to create new rubric
      delete parsedRubric.id;
      parsedRubric.createdBy = facultyId;

      return await this.createRubric(parsedRubric, facultyId);
    } catch (error) {
      throw new Error(`Failed to import rubric: ${error.message}`);
    }
  }

  // Private helper methods
  private validateRubricData(rubricData: Partial<Rubric>): void {
    if (!rubricData.title || rubricData.title.trim().length === 0) {
      throw new BadRequestException('Rubric title is required');
    }

    if (!rubricData.criteria || rubricData.criteria.length === 0) {
      throw new BadRequestException('Rubric must have at least one criterion');
    }

    // Validate criteria
    rubricData.criteria.forEach((criterion, index) => {
      if (!criterion.name || criterion.name.trim().length === 0) {
        throw new BadRequestException(`Criterion ${index + 1} must have a name`);
      }

      if (criterion.weight < 0 || criterion.weight > 100) {
        throw new BadRequestException(`Criterion ${index + 1} weight must be between 0 and 100`);
      }

      if (!criterion.levels || criterion.levels.length === 0) {
        throw new BadRequestException(`Criterion ${index + 1} must have at least one level`);
      }

      // Validate levels
      criterion.levels.forEach((level, levelIndex) => {
        if (!level.name || level.name.trim().length === 0) {
          throw new BadRequestException(`Level ${levelIndex + 1} in criterion ${index + 1} must have a name`);
        }

        if (level.points < 0) {
          throw new BadRequestException(`Level ${levelIndex + 1} in criterion ${index + 1} must have non-negative points`);
        }
      });
    });
  }

  private validateRubricScores(rubric: Rubric, scores: RubricScore[]): void {
    // Check that all required criteria are scored
    const requiredCriteria = rubric.criteria.filter(c => c.isRequired);
    const scoredCriteria = scores.map(s => s.criterionId);

    for (const criterion of requiredCriteria) {
      if (!scoredCriteria.includes(criterion.id) && !scores.find(s => s.criterionId === criterion.id && s.isExcused)) {
        throw new BadRequestException(`Required criterion '${criterion.name}' must be scored`);
      }
    }

    // Validate each score
    scores.forEach(score => {
      const criterion = rubric.criteria.find(c => c.id === score.criterionId);
      if (!criterion) {
        throw new BadRequestException(`Invalid criterion ID: ${score.criterionId}`);
      }

      if (!score.isExcused) {
        const level = criterion.levels.find(l => l.id === score.levelId);
        if (!level) {
          throw new BadRequestException(`Invalid level ID for criterion '${criterion.name}': ${score.levelId}`);
        }

        if (score.points !== level.points) {
          throw new BadRequestException(`Score points must match level points for criterion '${criterion.name}'`);
        }
      }
    });
  }

  private calculateOverallScore(rubric: Rubric, scores: RubricScore[]): number {
    let totalWeightedScore = 0;
    let totalWeight = 0;

    scores.forEach(score => {
      if (!score.isExcused) {
        const criterion = rubric.criteria.find(c => c.id === score.criterionId);
        if (criterion) {
          totalWeightedScore += score.points * (criterion.weight / 100);
          totalWeight += criterion.weight / 100;
        }
      }
    });

    return totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
  }

  private calculateLetterGrade(score: number, maxScore: number): string {
    const percentage = (score / maxScore) * 100;
    
    if (percentage >= 97) return 'A+';
    if (percentage >= 93) return 'A';
    if (percentage >= 90) return 'A-';
    if (percentage >= 87) return 'B+';
    if (percentage >= 83) return 'B';
    if (percentage >= 80) return 'B-';
    if (percentage >= 77) return 'C+';
    if (percentage >= 73) return 'C';
    if (percentage >= 70) return 'C-';
    if (percentage >= 67) return 'D+';
    if (percentage >= 63) return 'D';
    if (percentage >= 60) return 'D-';
    return 'F';
  }

  private generateAutomatedFeedback(rubric: Rubric, scores: RubricScore[]): {
    strengths: string[];
    improvements: string[];
  } {
    const strengths: string[] = [];
    const improvements: string[] = [];

    scores.forEach(score => {
      const criterion = rubric.criteria.find(c => c.id === score.criterionId);
      const level = criterion?.levels.find(l => l.id === score.levelId);

      if (criterion && level) {
        const isHighPerformance = level.points >= criterion.maxPoints * 0.8;
        const isLowPerformance = level.points <= criterion.maxPoints * 0.5;

        if (isHighPerformance) {
          strengths.push(`Strong performance in ${criterion.name}: ${level.name}`);
        } else if (isLowPerformance) {
          improvements.push(`Area for improvement in ${criterion.name}: ${level.description}`);
        }
      }
    });

    return { strengths, improvements };
  }

  private calculateScoreDistribution(assessments: RubricAssessment[], maxScore: number) {
    const ranges = [
      { min: 0.9 * maxScore, max: maxScore, label: 'Excellent (90-100%)' },
      { min: 0.8 * maxScore, max: 0.89 * maxScore, label: 'Good (80-89%)' },
      { min: 0.7 * maxScore, max: 0.79 * maxScore, label: 'Satisfactory (70-79%)' },
      { min: 0.6 * maxScore, max: 0.69 * maxScore, label: 'Needs Improvement (60-69%)' },
      { min: 0, max: 0.59 * maxScore, label: 'Unsatisfactory (0-59%)' }
    ];

    return ranges.map(range => {
      const count = assessments.filter(a => a.overallScore >= range.min && a.overallScore <= range.max).length;
      return {
        range: range.label,
        count,
        percentage: (count / assessments.length) * 100
      };
    });
  }

  private analyzeCriteriaPerformance(rubric: Rubric, assessments: RubricAssessment[]) {
    return rubric.criteria.map(criterion => {
      const criterionScores = assessments.flatMap(a => 
        a.scores.filter(s => s.criterionId === criterion.id && !s.isExcused)
      );

      const averageScore = criterionScores.length > 0 
        ? criterionScores.reduce((sum, s) => sum + s.points, 0) / criterionScores.length
        : 0;

      // Find most common level
      const levelCounts = new Map<string, number>();
      criterionScores.forEach(score => {
        levelCounts.set(score.levelId, (levelCounts.get(score.levelId) || 0) + 1);
      });

      const mostCommonLevelId = Array.from(levelCounts.entries())
        .sort((a, b) => b[1] - a[1])[0]?.[0];
      const mostCommonLevel = criterion.levels.find(l => l.id === mostCommonLevelId)?.name || 'N/A';

      const strengthArea = averageScore >= criterion.maxPoints * 0.8;
      const improvementArea = averageScore <= criterion.maxPoints * 0.6;

      return {
        criterionId: criterion.id,
        name: criterion.name,
        averageScore,
        mostCommonLevel,
        strengthArea,
        improvementArea
      };
    });
  }

  // Mock data methods (would be replaced with actual database queries)
  private mockGetRubric(rubricId: string): Rubric {
    return {
      id: rubricId,
      title: 'Sample Essay Rubric',
      description: 'A comprehensive rubric for evaluating essay assignments',
      type: 'ANALYTIC',
      subject: 'English',
      assessmentType: 'ESSAY',
      maxScore: 100,
      passingScore: 70,
      criteria: [
        {
          id: 'criterion_1',
          name: 'Content and Ideas',
          description: 'Quality and relevance of ideas presented',
          weight: 40,
          maxPoints: 25,
          order: 1,
          levels: [
            {
              id: 'level_1_1',
              name: 'Excellent',
              description: 'Ideas are sophisticated, well-developed, and highly relevant',
              points: 25,
              order: 1,
              qualityIndicators: ['Clear thesis', 'Strong supporting evidence', 'Original insights']
            },
            {
              id: 'level_1_2',
              name: 'Good',
              description: 'Ideas are clear and relevant with adequate development',
              points: 20,
              order: 2,
              qualityIndicators: ['Adequate thesis', 'Some supporting evidence', 'Basic insights']
            },
            {
              id: 'level_1_3',
              name: 'Needs Improvement',
              description: 'Ideas lack clarity or development',
              points: 15,
              order: 3,
              qualityIndicators: ['Unclear thesis', 'Limited evidence', 'Superficial insights']
            }
          ],
          isRequired: true,
          tags: ['content', 'ideas']
        }
      ],
      isPublic: false,
      isTemplate: false,
      createdBy: 'faculty_1',
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 5,
      tags: ['essay', 'writing'],
      metadata: {}
    };
  }

  private mockGetAllRubrics(): Rubric[] {
    return [this.mockGetRubric('rubric_1')];
  }

  private mockGetAssessments(rubricId: string): RubricAssessment[] {
    return [
      {
        id: 'assessment_1',
        rubricId,
        studentId: 'student_1',
        assessorId: 'faculty_1',
        scores: [
          {
            criterionId: 'criterion_1',
            levelId: 'level_1_2',
            points: 20,
            feedback: 'Good content overall',
            isExcused: false
          }
        ],
        overallScore: 80,
        overallGrade: 'B',
        feedback: 'Well done overall',
        strengths: ['Clear writing'],
        improvements: ['Need more evidence'],
        timeSpent: 15,
        assessmentDate: new Date(),
        isFinalized: true,
        metadata: {}
      }
    ];
  }

  private convertRubricToCSV(rubric: Rubric): string {
    const rows = [];
    
    // Header
    rows.push(['Criterion', 'Weight', 'Level', 'Points', 'Description'].join(','));
    
    // Data rows
    rubric.criteria.forEach(criterion => {
      criterion.levels.forEach(level => {
        rows.push([
          `"${criterion.name}"`,
          criterion.weight,
          `"${level.name}"`,
          level.points,
          `"${level.description}"`
        ].join(','));
      });
    });
    
    return rows.join('\n');
  }

  // Template creation methods
  private createEssayRubricTemplate(): Rubric {
    return {
      id: 'template_essay',
      title: 'Essay Writing Rubric',
      description: 'Comprehensive rubric for evaluating essay assignments',
      type: 'ANALYTIC',
      subject: 'English',
      assessmentType: 'ESSAY',
      maxScore: 100,
      passingScore: 70,
      criteria: [
        {
          id: 'essay_content',
          name: 'Content and Ideas',
          description: 'Quality, relevance, and development of ideas',
          weight: 30,
          maxPoints: 30,
          order: 1,
          levels: [
            {
              id: 'content_excellent',
              name: 'Excellent',
              description: 'Ideas are sophisticated, well-developed, and highly relevant',
              points: 30,
              order: 1,
              qualityIndicators: ['Clear thesis', 'Strong supporting evidence', 'Original insights']
            },
            {
              id: 'content_good',
              name: 'Good',
              description: 'Ideas are clear and relevant with adequate development',
              points: 24,
              order: 2,
              qualityIndicators: ['Adequate thesis', 'Some supporting evidence', 'Basic insights']
            },
            {
              id: 'content_satisfactory',
              name: 'Satisfactory',
              description: 'Ideas are present but may lack depth or clarity',
              points: 18,
              order: 3,
              qualityIndicators: ['Basic thesis', 'Limited evidence', 'Surface-level insights']
            },
            {
              id: 'content_needs_improvement',
              name: 'Needs Improvement',
              description: 'Ideas are unclear, irrelevant, or poorly developed',
              points: 12,
              order: 4,
              qualityIndicators: ['Unclear thesis', 'Little evidence', 'Confused ideas']
            }
          ],
          isRequired: true,
          tags: ['content', 'ideas', 'thesis']
        },
        {
          id: 'essay_organization',
          name: 'Organization and Structure',
          description: 'Logical flow and structure of the essay',
          weight: 25,
          maxPoints: 25,
          order: 2,
          levels: [
            {
              id: 'org_excellent',
              name: 'Excellent',
              description: 'Clear, logical structure with smooth transitions',
              points: 25,
              order: 1,
              qualityIndicators: ['Clear introduction/conclusion', 'Logical flow', 'Smooth transitions']
            },
            {
              id: 'org_good',
              name: 'Good',
              description: 'Generally well-organized with adequate structure',
              points: 20,
              order: 2,
              qualityIndicators: ['Adequate intro/conclusion', 'Generally logical', 'Some transitions']
            },
            {
              id: 'org_satisfactory',
              name: 'Satisfactory',
              description: 'Basic organization but may lack coherence',
              points: 15,
              order: 3,
              qualityIndicators: ['Basic structure', 'Some logic', 'Few transitions']
            },
            {
              id: 'org_needs_improvement',
              name: 'Needs Improvement',
              description: 'Poor organization with unclear structure',
              points: 10,
              order: 4,
              qualityIndicators: ['Unclear structure', 'Illogical flow', 'No transitions']
            }
          ],
          isRequired: true,
          tags: ['organization', 'structure', 'flow']
        }
      ],
      isPublic: true,
      isTemplate: true,
      createdBy: 'system',
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 0,
      tags: ['essay', 'writing', 'template'],
      metadata: {}
    };
  }

  private createPresentationRubricTemplate(): Rubric {
    return {
      id: 'template_presentation',
      title: 'Presentation Rubric',
      description: 'Rubric for evaluating oral presentations',
      type: 'ANALYTIC',
      subject: 'General',
      assessmentType: 'PRESENTATION',
      maxScore: 100,
      passingScore: 70,
      criteria: [
        {
          id: 'pres_content',
          name: 'Content Knowledge',
          description: 'Depth and accuracy of content presented',
          weight: 35,
          maxPoints: 35,
          order: 1,
          levels: [
            {
              id: 'content_mastery',
              name: 'Mastery',
              description: 'Demonstrates complete understanding with accurate, detailed content',
              points: 35,
              order: 1,
              qualityIndicators: ['Accurate information', 'Comprehensive coverage', 'Expert-level understanding']
            },
            {
              id: 'content_proficient',
              name: 'Proficient',
              description: 'Shows good understanding with mostly accurate content',
              points: 28,
              order: 2,
              qualityIndicators: ['Mostly accurate', 'Good coverage', 'Solid understanding']
            },
            {
              id: 'content_developing',
              name: 'Developing',
              description: 'Basic understanding with some inaccuracies',
              points: 21,
              order: 3,
              qualityIndicators: ['Some inaccuracies', 'Basic coverage', 'Surface understanding']
            },
            {
              id: 'content_beginning',
              name: 'Beginning',
              description: 'Limited understanding with significant gaps',
              points: 14,
              order: 4,
              qualityIndicators: ['Many inaccuracies', 'Incomplete coverage', 'Minimal understanding']
            }
          ],
          isRequired: true,
          tags: ['content', 'knowledge', 'accuracy']
        },
        {
          id: 'pres_delivery',
          name: 'Delivery and Presentation Skills',
          description: 'Speaking skills, eye contact, and overall delivery',
          weight: 30,
          maxPoints: 30,
          order: 2,
          levels: [
            {
              id: 'delivery_excellent',
              name: 'Excellent',
              description: 'Confident, engaging delivery with excellent speaking skills',
              points: 30,
              order: 1,
              qualityIndicators: ['Clear speech', 'Good eye contact', 'Confident posture']
            },
            {
              id: 'delivery_good',
              name: 'Good',
              description: 'Generally good delivery with minor areas for improvement',
              points: 24,
              order: 2,
              qualityIndicators: ['Mostly clear speech', 'Some eye contact', 'Generally confident']
            },
            {
              id: 'delivery_satisfactory',
              name: 'Satisfactory',
              description: 'Adequate delivery but lacks confidence or clarity',
              points: 18,
              order: 3,
              qualityIndicators: ['Sometimes unclear', 'Limited eye contact', 'Some nervousness']
            },
            {
              id: 'delivery_needs_improvement',
              name: 'Needs Improvement',
              description: 'Poor delivery affecting audience engagement',
              points: 12,
              order: 4,
              qualityIndicators: ['Unclear speech', 'No eye contact', 'Very nervous']
            }
          ],
          isRequired: true,
          tags: ['delivery', 'speaking', 'confidence']
        }
      ],
      isPublic: true,
      isTemplate: true,
      createdBy: 'system',
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 0,
      tags: ['presentation', 'speaking', 'template'],
      metadata: {}
    };
  }

  private createProjectRubricTemplate(): Rubric {
    // Similar structure for project rubric
    return this.createBasicTemplate('Project Rubric', 'PROJECT', 'General');
  }

  private createLabReportRubricTemplate(): Rubric {
    // Similar structure for lab report rubric
    return this.createBasicTemplate('Lab Report Rubric', 'LAB_REPORT', 'Science');
  }

  private createDiscussionRubricTemplate(): Rubric {
    // Similar structure for discussion rubric
    return this.createBasicTemplate('Discussion Rubric', 'DISCUSSION', 'General');
  }

  private createCustomRubricTemplate(): Rubric {
    // Basic customizable template
    return this.createBasicTemplate('Custom Rubric', 'CUSTOM', 'General');
  }

  private createBasicTemplate(title: string, type: string, subject: string): Rubric {
    return {
      id: `template_${type.toLowerCase()}`,
      title,
      description: `Template for ${type.toLowerCase()} assessments`,
      type: 'ANALYTIC',
      subject,
      assessmentType: type,
      maxScore: 100,
      passingScore: 70,
      criteria: [
        {
          id: 'basic_criterion',
          name: 'Quality',
          description: 'Overall quality of work',
          weight: 100,
          maxPoints: 100,
          order: 1,
          levels: [
            {
              id: 'excellent',
              name: 'Excellent',
              description: 'Exceeds expectations',
              points: 100,
              order: 1,
              qualityIndicators: ['High quality', 'Exceeds requirements']
            },
            {
              id: 'good',
              name: 'Good',
              description: 'Meets expectations',
              points: 80,
              order: 2,
              qualityIndicators: ['Good quality', 'Meets requirements']
            },
            {
              id: 'satisfactory',
              name: 'Satisfactory',
              description: 'Partially meets expectations',
              points: 60,
              order: 3,
              qualityIndicators: ['Adequate quality', 'Partial requirements']
            },
            {
              id: 'needs_improvement',
              name: 'Needs Improvement',
              description: 'Below expectations',
              points: 40,
              order: 4,
              qualityIndicators: ['Poor quality', 'Missing requirements']
            }
          ],
          isRequired: true,
          tags: ['quality']
        }
      ],
      isPublic: true,
      isTemplate: true,
      createdBy: 'system',
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 0,
      tags: [type.toLowerCase(), 'template'],
      metadata: {}
    };
  }
}