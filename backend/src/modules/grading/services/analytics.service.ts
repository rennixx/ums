import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';

export interface GradeDistribution {
  grade: string;
  count: number;
  percentage: number;
  gpaPoints?: number;
}

export interface StudentProgress {
  studentId: string;
  courseId: string;
  currentGrade: number;
  currentLetterGrade: string;
  gpa: number;
  assessmentsCompleted: number;
  assessmentsTotal: number;
  progression: Array<{
    assessmentId: string;
    name: string;
    score: number;
    date: Date;
    cumulativeGrade: number;
  }>;
  trendAnalysis: {
    trend: 'IMPROVING' | 'DECLINING' | 'STABLE';
    trendPercentage: number;
    recentPerformance: number;
  };
}

export interface GradePrediction {
  studentId: string;
  currentGrade: number;
  predictedFinalGrade: number;
  confidence: number;
  factors: Array<{
    factor: string;
    impact: number;
    description: string;
  }>;
  recommendations: string[];
}

export interface CourseStatistics {
  courseId: string;
  courseName: string;
  sectionId?: string;
  enrollmentCount: number;
  gradeDistribution: GradeDistribution[];
  averageGrade: number;
  medianGrade: number;
  standardDeviation: number;
  passingRate: number;
  highPerformers: number; // Students with A/B grades
  atRiskStudents: number; // Students with D/F grades
  gpaStats: {
    averageGPA: number;
    medianGPA: number;
    gpaDistribution: Array<{
      range: string;
      count: number;
    }>;
  };
}

export interface CurveAnalysis {
  currentDistribution: GradeDistribution[];
  suggestedCurve: {
    type: 'LINEAR' | 'SQUARE_ROOT' | 'BELL_CURVE' | 'CUSTOM';
    adjustment: number;
    description: string;
  };
  curvedDistribution: GradeDistribution[];
  impactAnalysis: {
    studentsHelped: number;
    studentsHurt: number;
    averageChange: number;
  };
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  // Generate grade distribution for a course/section
  async getGradeDistribution(
    courseId: string,
    sectionId?: string,
    assessmentId?: string
  ): Promise<GradeDistribution[]> {
    try {
      const whereClause: any = {};
      
      if (assessmentId) {
        whereClause.id = assessmentId;
      }

      // Get all grades for the specified criteria
      const grades = await this.prisma.grade.findMany({
        where: whereClause,
        select: {
          percentage: true,
          letterGrade: true,
        }
      });

      if (grades.length === 0) {
        return [];
      }

      // Count occurrences of each letter grade
      const gradeCount = new Map<string, number>();
      grades.forEach(grade => {
        const letter = grade.letterGrade || this.calculateLetterGrade(grade.percentage);
        gradeCount.set(letter, (gradeCount.get(letter) || 0) + 1);
      });

      // Convert to distribution format
      const totalGrades = grades.length;
      const distribution: GradeDistribution[] = [];

      ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'].forEach(grade => {
        const count = gradeCount.get(grade) || 0;
        if (count > 0) {
          distribution.push({
            grade,
            count,
            percentage: (count / totalGrades) * 100,
            gpaPoints: this.getGPAPoints(grade)
          });
        }
      });

      return distribution;
    } catch (error) {
      throw new Error(`Failed to get grade distribution: ${error.message}`);
    }
  }

  // Track student progress over time
  async getStudentProgress(
    studentId: string,
    courseId?: string
  ): Promise<StudentProgress | StudentProgress[]> {
    try {
      const whereClause: any = {};

      // Get student's grades over time
      const grades = await this.prisma.grade.findMany({
        where: whereClause,
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          percentage: true,
          letterGrade: true,
          createdAt: true,
        }
      });

      if (courseId) {
        return this.calculateSingleCourseProgress(studentId, courseId, grades);
      } else {
        // Return progress for all courses
        const courseGroups = this.groupGradesByCourse(grades);
        const progressList: StudentProgress[] = [];

        for (const [course, courseGrades] of courseGroups.entries()) {
          const progress = this.calculateSingleCourseProgress(studentId, course, courseGrades);
          progressList.push(progress);
        }

        return progressList;
      }
    } catch (error) {
      throw new Error(`Failed to get student progress: ${error.message}`);
    }
  }

  // Predict final grades based on current performance
  async predictFinalGrades(
    studentId?: string,
    courseId?: string
  ): Promise<GradePrediction | GradePrediction[]> {
    try {
      if (studentId && courseId) {
        return this.predictSingleStudentGrade(studentId, courseId);
      } else if (courseId) {
        // Predict for all students in course
        const enrollments = await this.getEnrollmentsByCourse(courseId);
        const predictions: GradePrediction[] = [];

        for (const enrollment of enrollments) {
          const prediction = await this.predictSingleStudentGrade(enrollment.studentId, courseId);
          predictions.push(prediction);
        }

        return predictions;
      } else {
        throw new Error('Either studentId with courseId or courseId must be provided');
      }
    } catch (error) {
      throw new Error(`Failed to predict final grades: ${error.message}`);
    }
  }

  // Generate comprehensive course statistics
  async getCourseStatistics(
    courseId: string,
    sectionId?: string
  ): Promise<CourseStatistics> {
    try {
      // Get all grades for the course/section
      const grades = await this.prisma.grade.findMany({
        where: {},
        select: {
          percentage: true,
          letterGrade: true,
        }
      });

      if (grades.length === 0) {
        throw new NotFoundException('No grades found for the specified course');
      }

      const scores = grades.map(g => g.percentage).filter(s => s !== null);
      const letterGrades = grades.map(g => g.letterGrade || this.calculateLetterGrade(g.percentage));

      // Calculate basic statistics
      const averageGrade = scores.reduce((sum, score) => sum + score, 0) / scores.length;
      const sortedScores = [...scores].sort((a, b) => a - b);
      const medianGrade = this.calculateMedian(sortedScores);
      const standardDeviation = this.calculateStandardDeviation(scores, averageGrade);
      
      // Calculate passing rate (assuming C- or better is passing)
      const passingGrades = letterGrades.filter(grade => !['D+', 'D', 'D-', 'F'].includes(grade));
      const passingRate = (passingGrades.length / letterGrades.length) * 100;

      // Count performance categories
      const highPerformers = letterGrades.filter(grade => ['A+', 'A', 'A-', 'B+', 'B', 'B-'].includes(grade)).length;
      const atRiskStudents = letterGrades.filter(grade => ['D+', 'D', 'D-', 'F'].includes(grade)).length;

      // Calculate GPA statistics
      const gpaValues = letterGrades.map(grade => this.getGPAPoints(grade));
      const averageGPA = gpaValues.reduce((sum, gpa) => sum + gpa, 0) / gpaValues.length;
      const sortedGPAs = [...gpaValues].sort((a, b) => a - b);
      const medianGPA = this.calculateMedian(sortedGPAs);

      const statistics: CourseStatistics = {
        courseId,
        courseName: `Course ${courseId}`, // Would normally get from course table
        sectionId,
        enrollmentCount: grades.length,
        gradeDistribution: await this.getGradeDistribution(courseId, sectionId),
        averageGrade,
        medianGrade,
        standardDeviation,
        passingRate,
        highPerformers,
        atRiskStudents,
        gpaStats: {
          averageGPA,
          medianGPA,
          gpaDistribution: this.calculateGPADistribution(gpaValues)
        }
      };

      return statistics;
    } catch (error) {
      throw new Error(`Failed to get course statistics: ${error.message}`);
    }
  }

  // Analyze and suggest grade curves
  async analyzeCurveOptions(
    courseId: string,
    sectionId?: string
  ): Promise<CurveAnalysis> {
    try {
      const currentDistribution = await this.getGradeDistribution(courseId, sectionId);
      
      // Get raw scores for analysis
      const grades = await this.prisma.grade.findMany({
        where: {},
        select: { percentage: true }
      });

      const scores = grades.map(g => g.percentage).filter(s => s !== null);
      
      if (scores.length === 0) {
        throw new NotFoundException('No grades found for curve analysis');
      }

      // Analyze different curve options
      const curveOptions = [
        this.analyzeLinearCurve(scores),
        this.analyzeSquareRootCurve(scores),
        this.analyzeBellCurve(scores),
      ];

      // Select the best curve option based on criteria
      const bestCurve = this.selectBestCurve(curveOptions, currentDistribution);
      
      // Calculate curved distribution
      const curvedScores = this.applyCurve(scores, bestCurve);
      const curvedDistribution = this.createDistributionFromScores(curvedScores);

      // Analyze impact
      const impactAnalysis = this.calculateCurveImpact(scores, curvedScores);

      return {
        currentDistribution,
        suggestedCurve: bestCurve,
        curvedDistribution,
        impactAnalysis
      };
    } catch (error) {
      throw new Error(`Failed to analyze curve options: ${error.message}`);
    }
  }

  // Get comprehensive analytics dashboard data
  async getAnalyticsDashboard(
    facultyId: string,
    timeframe: 'CURRENT' | 'SEMESTER' | 'YEAR' = 'CURRENT'
  ): Promise<any> {
    try {
      // Get courses taught by faculty
      const courses = await this.getCoursesForFaculty(facultyId);
      
      const dashboardData = {
        overview: {
          totalStudents: 0,
          totalCourses: courses.length,
          averageClassGPA: 0,
          atRiskStudents: 0,
        },
        courseStatistics: [],
        gradeDistribution: [],
        trendAnalysis: {
          gradeTrends: [],
          performanceChanges: [],
        },
        alerts: [],
        recommendations: []
      };

      // Calculate statistics for each course
      for (const course of courses) {
        try {
          const stats = await this.getCourseStatistics(course.id);
          dashboardData.courseStatistics.push(stats);
          dashboardData.overview.totalStudents += stats.enrollmentCount;
          dashboardData.overview.atRiskStudents += stats.atRiskStudents;
        } catch (error) {
          console.warn(`Failed to get statistics for course ${course.id}:`, error.message);
        }
      }

      // Calculate overall averages
      if (dashboardData.courseStatistics.length > 0) {
        dashboardData.overview.averageClassGPA = 
          dashboardData.courseStatistics.reduce((sum, course) => sum + course.gpaStats.averageGPA, 0) / 
          dashboardData.courseStatistics.length;
      }

      // Generate alerts and recommendations
      dashboardData.alerts = this.generateAlerts(dashboardData.courseStatistics);
      dashboardData.recommendations = this.generateRecommendations(dashboardData.courseStatistics);

      return dashboardData;
    } catch (error) {
      throw new Error(`Failed to get analytics dashboard: ${error.message}`);
    }
  }

  // Private helper methods
  private calculateSingleCourseProgress(
    studentId: string,
    courseId: string,
    grades: any[]
  ): StudentProgress {
    const courseGrades = grades.filter(g => g.courseId === courseId);
    const currentGrade = this.calculateCurrentGrade(courseGrades);
    const currentLetterGrade = this.calculateLetterGrade(currentGrade);
    const gpa = this.getGPAPoints(currentLetterGrade);

    // Calculate progression
    const progression = courseGrades.map((grade, index) => {
      const previousGrades = courseGrades.slice(0, index + 1);
      const cumulativeGrade = this.calculateCurrentGrade(previousGrades);
      
      return {
        assessmentId: grade.id,
        name: `Assessment ${index + 1}`,
        score: grade.percentage || grade.score || 0,
        date: grade.createdAt,
        cumulativeGrade
      };
    });

    // Analyze trend
    const trendAnalysis = this.analyzeTrend(progression);

    return {
      studentId,
      courseId,
      currentGrade,
      currentLetterGrade,
      gpa,
      assessmentsCompleted: courseGrades.length,
      assessmentsTotal: courseGrades.length + 5, // Estimated remaining
      progression,
      trendAnalysis
    };
  }

  private async predictSingleStudentGrade(
    studentId: string,
    courseId: string
  ): Promise<GradePrediction> {
    // Get student's current performance
    const grades = await this.prisma.grade.findMany({
      where: {},
      orderBy: { createdAt: 'asc' }
    });

    const currentGrade = this.calculateCurrentGrade(grades);
    const recentPerformance = this.calculateRecentPerformance(grades);
    const trend = this.analyzeTrend(grades.map(g => ({ score: g.percentage, date: g.createdAt })));

    // Predict final grade using multiple factors
    let predictedFinalGrade = currentGrade;
    const factors = [];

    // Factor 1: Current performance trend
    if (trend.trend === 'IMPROVING') {
      predictedFinalGrade += trend.trendPercentage * 0.3;
      factors.push({
        factor: 'Performance Trend',
        impact: trend.trendPercentage * 0.3,
        description: 'Student shows improving performance trend'
      });
    } else if (trend.trend === 'DECLINING') {
      predictedFinalGrade += trend.trendPercentage * 0.3; // trendPercentage will be negative
      factors.push({
        factor: 'Performance Trend',
        impact: trend.trendPercentage * 0.3,
        description: 'Student shows declining performance trend'
      });
    }

    // Factor 2: Time remaining in course
    const timeRemaining = 0.4; // Estimated 40% of course remaining
    predictedFinalGrade = currentGrade * (1 - timeRemaining) + predictedFinalGrade * timeRemaining;

    // Calculate confidence based on data quality
    const confidence = Math.min(95, Math.max(60, grades.length * 10));

    // Generate recommendations
    const recommendations = this.generateStudentRecommendations(currentGrade, predictedFinalGrade, trend);

    return {
      studentId,
      currentGrade,
      predictedFinalGrade: Math.max(0, Math.min(100, predictedFinalGrade)),
      confidence,
      factors,
      recommendations
    };
  }

  private calculateLetterGrade(score: number): string {
    if (score >= 97) return 'A+';
    if (score >= 93) return 'A';
    if (score >= 90) return 'A-';
    if (score >= 87) return 'B+';
    if (score >= 83) return 'B';
    if (score >= 80) return 'B-';
    if (score >= 77) return 'C+';
    if (score >= 73) return 'C';
    if (score >= 70) return 'C-';
    if (score >= 67) return 'D+';
    if (score >= 63) return 'D';
    if (score >= 60) return 'D-';
    return 'F';
  }

  private getGPAPoints(letterGrade: string): number {
    const gpaMap: { [key: string]: number } = {
      'A+': 4.0, 'A': 4.0, 'A-': 3.7,
      'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7,
      'D+': 1.3, 'D': 1.0, 'D-': 0.7,
      'F': 0.0
    };
    return gpaMap[letterGrade] || 0.0;
  }

  private calculateMedian(sortedArray: number[]): number {
    const mid = Math.floor(sortedArray.length / 2);
    return sortedArray.length % 2 !== 0
      ? sortedArray[mid]
      : (sortedArray[mid - 1] + sortedArray[mid]) / 2;
  }

  private calculateStandardDeviation(values: number[], mean: number): number {
    const squaredDifferences = values.map(value => Math.pow(value - mean, 2));
    const variance = squaredDifferences.reduce((sum, sq) => sum + sq, 0) / values.length;
    return Math.sqrt(variance);
  }

  private calculateCurrentGrade(grades: any[]): number {
    if (grades.length === 0) return 0;
    return grades.reduce((sum, grade) => sum + (grade.percentage || grade.score || 0), 0) / grades.length;
  }

  private calculateRecentPerformance(grades: any[], recentCount: number = 3): number {
    const recentGrades = grades.slice(-recentCount);
    return this.calculateCurrentGrade(recentGrades);
  }

  private analyzeTrend(data: Array<{ score: number; date: Date | string }>): {
    trend: 'IMPROVING' | 'DECLINING' | 'STABLE';
    trendPercentage: number;
    recentPerformance: number;
  } {
    if (data.length < 2) {
      return { trend: 'STABLE', trendPercentage: 0, recentPerformance: data[0]?.score || 0 };
    }

    // Simple linear regression to determine trend
    const firstHalf = data.slice(0, Math.ceil(data.length / 2));
    const secondHalf = data.slice(Math.floor(data.length / 2));

    const firstAverage = firstHalf.reduce((sum, item) => sum + item.score, 0) / firstHalf.length;
    const secondAverage = secondHalf.reduce((sum, item) => sum + item.score, 0) / secondHalf.length;

    const trendPercentage = secondAverage - firstAverage;
    const recentPerformance = secondHalf.slice(-3).reduce((sum, item) => sum + item.score, 0) / Math.min(3, secondHalf.length);

    let trend: 'IMPROVING' | 'DECLINING' | 'STABLE';
    if (trendPercentage > 2) {
      trend = 'IMPROVING';
    } else if (trendPercentage < -2) {
      trend = 'DECLINING';
    } else {
      trend = 'STABLE';
    }

    return { trend, trendPercentage, recentPerformance };
  }

  private groupGradesByCourse(grades: any[]): Map<string, any[]> {
    const groups = new Map<string, any[]>();
    grades.forEach(grade => {
      const courseId = grade.courseId || 'unknown';
      if (!groups.has(courseId)) {
        groups.set(courseId, []);
      }
      groups.get(courseId)!.push(grade);
    });
    return groups;
  }

  private calculateGPADistribution(gpaValues: number[]): Array<{ range: string; count: number }> {
    const ranges = [
      { range: '3.5-4.0', min: 3.5, max: 4.0 },
      { range: '3.0-3.49', min: 3.0, max: 3.49 },
      { range: '2.5-2.99', min: 2.5, max: 2.99 },
      { range: '2.0-2.49', min: 2.0, max: 2.49 },
      { range: '1.5-1.99', min: 1.5, max: 1.99 },
      { range: '1.0-1.49', min: 1.0, max: 1.49 },
      { range: '0.0-0.99', min: 0.0, max: 0.99 },
    ];

    return ranges.map(range => ({
      range: range.range,
      count: gpaValues.filter(gpa => gpa >= range.min && gpa <= range.max).length
    }));
  }

  private analyzeLinearCurve(scores: number[]) {
    const maxScore = Math.max(...scores);
    const adjustment = 100 - maxScore;
    return {
      type: 'LINEAR' as const,
      adjustment,
      description: `Add ${adjustment} points to all scores`
    };
  }

  private analyzeSquareRootCurve(scores: number[]) {
    return {
      type: 'SQUARE_ROOT' as const,
      adjustment: 10,
      description: 'Apply square root curve transformation'
    };
  }

  private analyzeBellCurve(scores: number[]) {
    return {
      type: 'BELL_CURVE' as const,
      adjustment: 0,
      description: 'Normalize to bell curve distribution'
    };
  }

  private selectBestCurve(options: any[], currentDistribution: GradeDistribution[]) {
    // Simple heuristic: select linear curve if average is below 75
    const averageGrade = this.calculateAverageFromDistribution(currentDistribution);
    
    if (averageGrade < 75) {
      return options.find(opt => opt.type === 'LINEAR') || options[0];
    } else if (averageGrade > 85) {
      return options.find(opt => opt.type === 'BELL_CURVE') || options[0];
    } else {
      return options.find(opt => opt.type === 'SQUARE_ROOT') || options[0];
    }
  }

  private applyCurve(scores: number[], curve: any): number[] {
    switch (curve.type) {
      case 'LINEAR':
        return scores.map(score => Math.min(100, score + curve.adjustment));
      case 'SQUARE_ROOT':
        return scores.map(score => Math.min(100, Math.sqrt(score) * 10));
      case 'BELL_CURVE':
        // Normalize to bell curve (simplified)
        const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
        const std = this.calculateStandardDeviation(scores, mean);
        return scores.map(score => {
          const z = (score - mean) / std;
          return Math.max(0, Math.min(100, 75 + z * 15));
        });
      default:
        return scores;
    }
  }

  private createDistributionFromScores(scores: number[]): GradeDistribution[] {
    const letterGrades = scores.map(score => this.calculateLetterGrade(score));
    const gradeCount = new Map<string, number>();
    
    letterGrades.forEach(grade => {
      gradeCount.set(grade, (gradeCount.get(grade) || 0) + 1);
    });

    const total = scores.length;
    const distribution: GradeDistribution[] = [];

    ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'].forEach(grade => {
      const count = gradeCount.get(grade) || 0;
      if (count > 0) {
        distribution.push({
          grade,
          count,
          percentage: (count / total) * 100,
          gpaPoints: this.getGPAPoints(grade)
        });
      }
    });

    return distribution;
  }

  private calculateCurveImpact(originalScores: number[], curvedScores: number[]) {
    let studentsHelped = 0;
    let studentsHurt = 0;
    let totalChange = 0;

    for (let i = 0; i < originalScores.length; i++) {
      const change = curvedScores[i] - originalScores[i];
      totalChange += change;
      
      if (change > 0) studentsHelped++;
      else if (change < 0) studentsHurt++;
    }

    return {
      studentsHelped,
      studentsHurt,
      averageChange: totalChange / originalScores.length
    };
  }

  private calculateAverageFromDistribution(distribution: GradeDistribution[]): number {
    // Estimate average grade from distribution (simplified)
    const gradePoints: { [key: string]: number } = {
      'A+': 98, 'A': 95, 'A-': 91.5,
      'B+': 88.5, 'B': 85, 'B-': 81.5,
      'C+': 78.5, 'C': 75, 'C-': 71.5,
      'D+': 68.5, 'D': 65, 'D-': 61.5,
      'F': 50
    };

    let totalPoints = 0;
    let totalCount = 0;

    distribution.forEach(dist => {
      totalPoints += (gradePoints[dist.grade] || 0) * dist.count;
      totalCount += dist.count;
    });

    return totalCount > 0 ? totalPoints / totalCount : 0;
  }

  private async getCoursesForFaculty(facultyId: string): Promise<Array<{ id: string; name: string }>> {
    // Simplified - in real implementation would query course assignments
    return [
      { id: '1', name: 'Sample Course 1' },
      { id: '2', name: 'Sample Course 2' }
    ];
  }

  private async getEnrollmentsByCourse(courseId: string): Promise<Array<{ studentId: string }>> {
    // Simplified - get enrollments from database
    const enrollments = await this.prisma.enrollment.findMany({
      where: {},
      select: { studentId: true }
    });

    return enrollments;
  }

  private generateAlerts(courseStats: CourseStatistics[]): Array<{ type: string; message: string; severity: 'HIGH' | 'MEDIUM' | 'LOW' }> {
    const alerts = [];

    courseStats.forEach(course => {
      if (course.atRiskStudents > course.enrollmentCount * 0.25) {
        alerts.push({
          type: 'HIGH_FAILURE_RATE',
          message: `${course.courseName} has ${course.atRiskStudents} at-risk students (${((course.atRiskStudents / course.enrollmentCount) * 100).toFixed(1)}%)`,
          severity: 'HIGH' as const
        });
      }

      if (course.averageGrade < 70) {
        alerts.push({
          type: 'LOW_CLASS_AVERAGE',
          message: `${course.courseName} has a low class average of ${course.averageGrade.toFixed(1)}%`,
          severity: 'MEDIUM' as const
        });
      }
    });

    return alerts;
  }

  private generateRecommendations(courseStats: CourseStatistics[]): string[] {
    const recommendations = [];

    courseStats.forEach(course => {
      if (course.standardDeviation > 20) {
        recommendations.push(`Consider additional support for struggling students in ${course.courseName} due to high grade variance`);
      }

      if (course.passingRate < 80) {
        recommendations.push(`Review curriculum difficulty for ${course.courseName} - passing rate is ${course.passingRate.toFixed(1)}%`);
      }

      if (course.gpaStats.averageGPA > 3.5 && course.standardDeviation < 10) {
        recommendations.push(`Consider increasing challenge level in ${course.courseName} - grades may be inflated`);
      }
    });

    return recommendations;
  }

  private generateStudentRecommendations(
    currentGrade: number, 
    predictedGrade: number, 
    trend: { trend: string; trendPercentage: number }
  ): string[] {
    const recommendations = [];

    if (predictedGrade < 70) {
      recommendations.push('Consider meeting with instructor for additional support');
      recommendations.push('Attend office hours or tutoring sessions');
    }

    if (trend.trend === 'DECLINING') {
      recommendations.push('Review study strategies and time management');
      recommendations.push('Identify areas of difficulty and seek help early');
    }

    if (currentGrade > 85 && trend.trend === 'STABLE') {
      recommendations.push('Maintain current study habits');
      recommendations.push('Consider helping other students or pursuing advanced topics');
    }

    return recommendations;
  }
}