import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';

// DTOs and Interfaces for Academic Integrity
export interface PlagiarismDetectionResult {
  submissionId: string;
  overallSimilarityScore: number;
  suspiciousLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  matches: PlagiarismMatch[];
  sources: PlagiarismSource[];
  textAnalysis: TextAnalysis;
  flaggedSections: FlaggedSection[];
  recommendedAction: string;
  detectionTimestamp: Date;
}

export interface PlagiarismMatch {
  id: string;
  sourceId: string;
  sourceType: 'INTERNET' | 'DATABASE' | 'STUDENT_PAPER' | 'PUBLICATION';
  similarityPercentage: number;
  matchedText: string;
  sourceText: string;
  startPosition: number;
  endPosition: number;
  url?: string;
  title?: string;
  author?: string;
  publicationDate?: Date;
}

export interface PlagiarismSource {
  id: string;
  type: 'INTERNET' | 'DATABASE' | 'STUDENT_PAPER' | 'PUBLICATION';
  title: string;
  author?: string;
  url?: string;
  totalMatches: number;
  highestSimilarity: number;
  publicationDate?: Date;
}

export interface TextAnalysis {
  wordCount: number;
  characterCount: number;
  paragraphCount: number;
  sentenceCount: number;
  readabilityScore: number;
  languageDetected: string;
  writingStyle: WritingStyleAnalysis;
}

export interface WritingStyleAnalysis {
  averageSentenceLength: number;
  vocabularyComplexity: number;
  grammarErrors: number;
  styleConsistency: number;
  authorshipFingerprint: string;
}

export interface FlaggedSection {
  startPosition: number;
  endPosition: number;
  text: string;
  flagReason: 'HIGH_SIMILARITY' | 'EXACT_MATCH' | 'PARAPHRASED' | 'CITATION_MISSING';
  severityLevel: number;
  suggestedAction: string;
}

export interface IntegrityViolationReport {
  id: string;
  studentId: string;
  assessmentId: string;
  submissionId: string;
  violationType: 'PLAGIARISM' | 'COLLUSION' | 'CONTRACT_CHEATING' | 'FALSIFICATION' | 'UNAUTHORIZED_AID';
  severityLevel: 'MINOR' | 'MODERATE' | 'MAJOR' | 'SEVERE';
  status: 'REPORTED' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
  reportedBy: string;
  reportedAt: Date;
  description: string;
  evidence: IntegrityEvidence[];
  investigation: IntegrityInvestigation;
  resolution?: IntegrityResolution;
}

export interface IntegrityEvidence {
  type: 'PLAGIARISM_REPORT' | 'SUBMISSION_LOGS' | 'WITNESS_STATEMENT' | 'DOCUMENT' | 'SCREENSHOT';
  content: string;
  metadata: any;
  uploadedAt: Date;
  uploadedBy: string;
}

export interface IntegrityInvestigation {
  investigatorId: string;
  startedAt: Date;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  findings: string;
  recommendedSanction?: string;
  completedAt?: Date;
}

export interface IntegrityResolution {
  resolvedBy: string;
  resolvedAt: Date;
  decision: 'NO_VIOLATION' | 'WARNING' | 'GRADE_REDUCTION' | 'ASSIGNMENT_REDO' | 'COURSE_FAILURE' | 'ACADEMIC_PROBATION' | 'SUSPENSION' | 'EXPULSION';
  reasoning: string;
  sanctions: IntegritySanction[];
  appealDeadline?: Date;
}

export interface IntegritySanction {
  type: 'GRADE_PENALTY' | 'ASSIGNMENT_REDO' | 'EDUCATIONAL_PROGRAM' | 'PROBATION' | 'SUSPENSION';
  description: string;
  startDate: Date;
  endDate?: Date;
  completionRequired: boolean;
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'VIOLATED';
}

@Injectable()
export class AcademicIntegrityService {
  constructor(private readonly prisma: PrismaService) {}

  // Run plagiarism detection on a submission
  async runPlagiarismDetection(submissionId: string, options?: {
    checkInternet?: boolean;
    checkDatabase?: boolean;
    checkStudentPapers?: boolean;
    sensitivityLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  }): Promise<PlagiarismDetectionResult> {
    // Get submission details
    const submission = await this.prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: true,
        student: true,
      },
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    // Simulate plagiarism detection (in real implementation, this would integrate with services like Turnitin, Copyscape, etc.)
    const detectionResult = await this.performPlagiarismAnalysis(submission, options);

    // Store detection results
    await this.storePlagiarismResults(submissionId, detectionResult);

    // Check if automatic violation reporting is needed
    if (detectionResult.suspiciousLevel === 'HIGH' || detectionResult.suspiciousLevel === 'CRITICAL') {
      await this.createAutomaticViolationReport(submissionId, detectionResult);
    }

    return detectionResult;
  }

  private async performPlagiarismAnalysis(submission: any, options: any): Promise<PlagiarismDetectionResult> {
    // Simulated plagiarism detection logic
    // In production, this would integrate with external plagiarism detection services
    
    const textContent = submission.content || submission.filePath; // Assume we have content
    const textAnalysis = this.analyzeText(textContent);
    
    // Simulate various similarity checks
    const matches = await this.findSimilarityMatches(textContent, options);
    const sources = this.aggregateSources(matches);
    const flaggedSections = this.identifyFlaggedSections(matches);
    
    const overallSimilarityScore = this.calculateOverallSimilarity(matches);
    const suspiciousLevel = this.determineSuspiciousLevel(overallSimilarityScore, matches.length);
    
    return {
      submissionId: submission.id,
      overallSimilarityScore,
      suspiciousLevel,
      matches,
      sources,
      textAnalysis,
      flaggedSections,
      recommendedAction: this.getRecommendedAction(suspiciousLevel, overallSimilarityScore),
      detectionTimestamp: new Date(),
    };
  }

  private analyzeText(content: string): TextAnalysis {
    // Basic text analysis (in production, use more sophisticated NLP)
    const words = content.split(/\s+/).filter(word => word.length > 0);
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const paragraphs = content.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    
    return {
      wordCount: words.length,
      characterCount: content.length,
      paragraphCount: paragraphs.length,
      sentenceCount: sentences.length,
      readabilityScore: this.calculateReadabilityScore(words, sentences),
      languageDetected: 'en', // Simplified
      writingStyle: {
        averageSentenceLength: words.length / sentences.length,
        vocabularyComplexity: this.calculateVocabularyComplexity(words),
        grammarErrors: 0, // Would use grammar checking service
        styleConsistency: 0.85, // Simulated
        authorshipFingerprint: this.generateAuthorshipFingerprint(content),
      },
    };
  }

  private async findSimilarityMatches(content: string, options: any): Promise<PlagiarismMatch[]> {
    // Simulated similarity matching
    const matches: PlagiarismMatch[] = [];
    
    // Simulate finding matches (in production, query external databases)
    if (options?.checkInternet !== false) {
      matches.push({
        id: 'match_1',
        sourceId: 'web_source_1',
        sourceType: 'INTERNET',
        similarityPercentage: 15,
        matchedText: 'Sample matched text from internet source',
        sourceText: 'Original text from internet source',
        startPosition: 100,
        endPosition: 200,
        url: 'https://example.com/article',
        title: 'Sample Article Title',
        author: 'John Doe',
      });
    }

    if (options?.checkStudentPapers !== false) {
      matches.push({
        id: 'match_2',
        sourceId: 'student_paper_1',
        sourceType: 'STUDENT_PAPER',
        similarityPercentage: 8,
        matchedText: 'Sample matched text from another student',
        sourceText: 'Original text from student paper',
        startPosition: 300,
        endPosition: 400,
        title: 'Previous Student Submission',
        author: 'Jane Smith',
      });
    }

    return matches;
  }

  private aggregateSources(matches: PlagiarismMatch[]): PlagiarismSource[] {
    const sourceMap = new Map<string, PlagiarismSource>();
    
    matches.forEach(match => {
      if (!sourceMap.has(match.sourceId)) {
        sourceMap.set(match.sourceId, {
          id: match.sourceId,
          type: match.sourceType,
          title: match.title || 'Unknown Source',
          author: match.author,
          url: match.url,
          totalMatches: 0,
          highestSimilarity: 0,
          publicationDate: match.publicationDate,
        });
      }
      
      const source = sourceMap.get(match.sourceId)!;
      source.totalMatches++;
      source.highestSimilarity = Math.max(source.highestSimilarity, match.similarityPercentage);
    });
    
    return Array.from(sourceMap.values());
  }

  private identifyFlaggedSections(matches: PlagiarismMatch[]): FlaggedSection[] {
    return matches
      .filter(match => match.similarityPercentage > 10)
      .map(match => ({
        startPosition: match.startPosition,
        endPosition: match.endPosition,
        text: match.matchedText,
        flagReason: match.similarityPercentage > 90 ? 'EXACT_MATCH' : 'HIGH_SIMILARITY',
        severityLevel: Math.round(match.similarityPercentage / 10),
        suggestedAction: match.similarityPercentage > 50 ? 'Investigate for plagiarism' : 'Review citation',
      }));
  }

  private calculateOverallSimilarity(matches: PlagiarismMatch[]): number {
    if (matches.length === 0) return 0;
    
    // Weight by match length and similarity percentage
    const totalSimilarity = matches.reduce((sum, match) => {
      const matchLength = match.endPosition - match.startPosition;
      return sum + (match.similarityPercentage * matchLength);
    }, 0);
    
    const totalLength = matches.reduce((sum, match) => 
      sum + (match.endPosition - match.startPosition), 0);
    
    return totalLength > 0 ? totalSimilarity / totalLength : 0;
  }

  private determineSuspiciousLevel(overallSimilarity: number, matchCount: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (overallSimilarity > 70 || matchCount > 20) return 'CRITICAL';
    if (overallSimilarity > 40 || matchCount > 10) return 'HIGH';
    if (overallSimilarity > 20 || matchCount > 5) return 'MEDIUM';
    return 'LOW';
  }

  private getRecommendedAction(suspiciousLevel: string, similarity: number): string {
    switch (suspiciousLevel) {
      case 'CRITICAL':
        return 'Immediate investigation required. Consider academic integrity violation report.';
      case 'HIGH':
        return 'Manual review recommended. Check citations and sources.';
      case 'MEDIUM':
        return 'Review flagged sections. Provide feedback on proper citation.';
      case 'LOW':
        return 'No immediate action required. Consider educational feedback.';
      default:
        return 'Continue with normal grading process.';
    }
  }

  private calculateReadabilityScore(words: string[], sentences: any[]): number {
    // Simplified Flesch Reading Ease score
    const avgWordsPerSentence = words.length / sentences.length;
    const avgSyllablesPerWord = 1.5; // Simplified
    
    return 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
  }

  private calculateVocabularyComplexity(words: string[]): number {
    const uniqueWords = new Set(words.map(w => w.toLowerCase()));
    return uniqueWords.size / words.length;
  }

  private generateAuthorshipFingerprint(content: string): string {
    // Simplified authorship fingerprint based on writing patterns
    const features = {
      avgWordLength: content.split(/\s+/).reduce((sum, word) => sum + word.length, 0) / content.split(/\s+/).length,
      punctuationRatio: (content.match(/[.,;:!?]/g) || []).length / content.length,
      complexWordRatio: (content.match(/\w{7,}/g) || []).length / content.split(/\s+/).length,
    };
    
    return btoa(JSON.stringify(features));
  }

  private async storePlagiarismResults(submissionId: string, result: PlagiarismDetectionResult): Promise<void> {
    // Store results in database (would need PlagiarismDetection model)
    console.log('Storing plagiarism results for submission:', submissionId);
    console.log('Overall similarity:', result.overallSimilarityScore, '%');
    console.log('Suspicious level:', result.suspiciousLevel);
  }

  // Create academic integrity violation report
  async createViolationReport(data: {
    studentId: string;
    assessmentId: string;
    submissionId?: string;
    violationType: string;
    description: string;
    reportedBy: string;
    evidence?: IntegrityEvidence[];
  }): Promise<IntegrityViolationReport> {
    const report: IntegrityViolationReport = {
      id: `report_${Date.now()}`,
      studentId: data.studentId,
      assessmentId: data.assessmentId,
      submissionId: data.submissionId || '',
      violationType: data.violationType as any,
      severityLevel: this.determineSeverityLevel(data.violationType, data.description),
      status: 'REPORTED',
      reportedBy: data.reportedBy,
      reportedAt: new Date(),
      description: data.description,
      evidence: data.evidence || [],
      investigation: {
        investigatorId: '', // To be assigned
        startedAt: new Date(),
        status: 'PENDING',
        findings: '',
      },
    };

    // Store report (would need IntegrityViolationReport model)
    console.log('Created integrity violation report:', report.id);
    
    return report;
  }

  private async createAutomaticViolationReport(submissionId: string, detectionResult: PlagiarismDetectionResult): Promise<void> {
    // Get submission details
    const submission = await this.prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: true,
        student: true,
      },
    });

    if (submission) {
      await this.createViolationReport({
        studentId: submission.studentId,
        assessmentId: submission.assignmentId,
        submissionId,
        violationType: 'PLAGIARISM',
        description: `Automatic plagiarism detection flagged this submission with ${detectionResult.overallSimilarityScore}% similarity and ${detectionResult.suspiciousLevel} risk level.`,
        reportedBy: 'system',
        evidence: [{
          type: 'PLAGIARISM_REPORT',
          content: JSON.stringify(detectionResult),
          metadata: { detectionTimestamp: detectionResult.detectionTimestamp },
          uploadedAt: new Date(),
          uploadedBy: 'system',
        }],
      });
    }
  }

  private determineSeverityLevel(violationType: string, description: string): 'MINOR' | 'MODERATE' | 'MAJOR' | 'SEVERE' {
    // Logic to determine severity based on violation type and context
    switch (violationType) {
      case 'PLAGIARISM':
        if (description.includes('CRITICAL')) return 'SEVERE';
        if (description.includes('HIGH')) return 'MAJOR';
        if (description.includes('MEDIUM')) return 'MODERATE';
        return 'MINOR';
      case 'CONTRACT_CHEATING':
        return 'SEVERE';
      case 'COLLUSION':
        return 'MAJOR';
      case 'FALSIFICATION':
        return 'MAJOR';
      case 'UNAUTHORIZED_AID':
        return 'MODERATE';
      default:
        return 'MINOR';
    }
  }

  // Get integrity statistics for a section
  async getIntegrityStatistics(sectionId: string): Promise<any> {
    // Mock statistics (would query actual database)
    return {
      totalSubmissions: 150,
      submissionsScanned: 145,
      violationsReported: 8,
      violationsUnderReview: 3,
      violationsResolved: 5,
      averageSimilarityScore: 12.5,
      riskDistribution: {
        LOW: 120,
        MEDIUM: 20,
        HIGH: 4,
        CRITICAL: 1,
      },
      topViolationTypes: [
        { type: 'PLAGIARISM', count: 6 },
        { type: 'UNAUTHORIZED_AID', count: 2 },
      ],
      integrityTrends: {
        thisMonth: 8,
        lastMonth: 5,
        trend: 'INCREASING',
      },
    };
  }

  // Generate integrity report for institution
  async generateIntegrityReport(filters: {
    startDate?: Date;
    endDate?: Date;
    departmentId?: string;
    courseId?: string;
    violationType?: string;
  }): Promise<any> {
    // Generate comprehensive integrity report
    return {
      reportId: `integrity_report_${Date.now()}`,
      generatedAt: new Date(),
      filters,
      summary: {
        totalViolations: 45,
        resolvedViolations: 38,
        pendingViolations: 7,
        averageResolutionTime: 14, // days
      },
      violationsByType: [
        { type: 'PLAGIARISM', count: 28, percentage: 62.2 },
        { type: 'COLLUSION', count: 8, percentage: 17.8 },
        { type: 'UNAUTHORIZED_AID', count: 6, percentage: 13.3 },
        { type: 'CONTRACT_CHEATING', count: 3, percentage: 6.7 },
      ],
      violationsBySeverity: [
        { severity: 'MINOR', count: 18, percentage: 40 },
        { severity: 'MODERATE', count: 15, percentage: 33.3 },
        { severity: 'MAJOR', count: 9, percentage: 20 },
        { severity: 'SEVERE', count: 3, percentage: 6.7 },
      ],
      resolutionOutcomes: [
        { outcome: 'WARNING', count: 20 },
        { outcome: 'GRADE_REDUCTION', count: 12 },
        { outcome: 'ASSIGNMENT_REDO', count: 4 },
        { outcome: 'NO_VIOLATION', count: 2 },
      ],
      recommendations: [
        'Increase plagiarism detection coverage across all courses',
        'Implement proactive academic integrity education programs',
        'Review and update academic integrity policies',
        'Enhance faculty training on integrity violation detection',
      ],
    };
  }
}