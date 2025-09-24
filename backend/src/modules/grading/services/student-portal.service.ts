import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';

export interface StudentGrade {
  id: string;
  courseId: string;
  courseName: string;
  courseCode: string;
  semester: string;
  year: number;
  instructorName: string;
  assessmentId: string;
  assessmentName: string;
  assessmentType: string;
  category: string;
  categoryWeight: number;
  pointsEarned: number;
  pointsPossible: number;
  percentage: number;
  letterGrade: string;
  gradeScale: string;
  submittedDate: Date;
  gradedDate: Date;
  dueDate: Date;
  isLate: boolean;
  latePenalty: number;
  feedback: string;
  rubricAssessment?: RubricGradeDetails;
  tags: string[];
  metadata: any;
}

export interface RubricGradeDetails {
  rubricId: string;
  rubricTitle: string;
  criteriaScores: Array<{
    criterionName: string;
    levelAchieved: string;
    pointsEarned: number;
    pointsPossible: number;
    feedback: string;
  }>;
  overallFeedback: string;
  strengths: string[];
  improvements: string[];
}

export interface CourseGradeSummary {
  courseId: string;
  courseName: string;
  courseCode: string;
  semester: string;
  year: number;
  instructorName: string;
  instructorEmail: string;
  currentGrade: {
    percentage: number;
    letterGrade: string;
    points: number;
    possiblePoints: number;
  };
  categoryBreakdown: Array<{
    categoryName: string;
    weight: number;
    currentGrade: number;
    assessmentCount: number;
    lastAssessment: Date | null;
  }>;
  trendAnalysis: {
    direction: 'IMPROVING' | 'DECLINING' | 'STABLE';
    recentAverage: number;
    overallAverage: number;
    confidence: number;
  };
  upcomingAssessments: Array<{
    name: string;
    type: string;
    dueDate: Date;
    pointsPossible: number;
    category: string;
  }>;
  attendance: {
    attendanceRate: number;
    totalSessions: number;
    attendedSessions: number;
    tardyCount: number;
  };
  achievements: Array<{
    type: 'HIGH_GRADE' | 'IMPROVEMENT' | 'PERFECT_ATTENDANCE' | 'EARLY_SUBMISSION';
    title: string;
    description: string;
    date: Date;
    icon: string;
  }>;
}

export interface StudentProgress {
  studentId: string;
  overallGPA: number;
  cumulativeGPA: number;
  creditHours: {
    completed: number;
    inProgress: number;
    remaining: number;
  };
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
  degreeProgress: {
    percentage: number;
    completedRequirements: string[];
    remainingRequirements: string[];
    projectedGraduation: string;
  };
  academicStanding: {
    status: 'GOOD_STANDING' | 'PROBATION' | 'SUSPENSION' | 'DEAN_LIST' | 'HONORS';
    description: string;
    requirements: string[];
  };
}

export interface GradeHistory {
  assessmentId: string;
  assessmentName: string;
  courseName: string;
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
  currentGrade: number;
  isDisputed: boolean;
  disputeDetails?: {
    reason: string;
    submittedDate: Date;
    status: 'PENDING' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';
    response?: string;
  };
}

export interface ParentAccess {
  studentId: string;
  parentId: string;
  parentName: string;
  parentEmail: string;
  relationship: string;
  permissions: {
    viewGrades: boolean;
    viewAttendance: boolean;
    viewProgress: boolean;
    receiveBulletins: boolean;
    contactInstructors: boolean;
  };
  isActive: boolean;
  approvedBy: string;
  approvedDate: Date;
  expiryDate?: Date;
}

export interface GradeAlert {
  id: string;
  studentId: string;
  courseId: string;
  alertType: 'LOW_GRADE' | 'MISSING_ASSIGNMENT' | 'IMPROVEMENT_NEEDED' | 'FAILING' | 'ACADEMIC_PROBATION';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  recommendation: string;
  createdDate: Date;
  isRead: boolean;
  isDismissed: boolean;
  actionRequired: boolean;
  dueDate?: Date;
  metadata: any;
}

export interface StudyInsights {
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

@Injectable()
export class StudentPortalService {
  constructor(private readonly prisma: PrismaService) {}

  // Get student's grades for all courses
  async getStudentGrades(
    studentId: string,
    filters: {
      courseId?: string;
      semester?: string;
      year?: number;
      category?: string;
      dateRange?: { start: Date; end: Date };
    } = {}
  ): Promise<StudentGrade[]> {
    try {
      // Mock implementation - would query actual database
      const grades = this.mockGetStudentGrades(studentId, filters);
      return grades;
    } catch (error) {
      throw new Error(`Failed to get student grades: ${error.message}`);
    }
  }

  // Get course summary with current standing
  async getCourseGradeSummary(
    studentId: string,
    courseId: string
  ): Promise<CourseGradeSummary> {
    try {
      const summary = this.mockGetCourseGradeSummary(studentId, courseId);
      return summary;
    } catch (error) {
      throw new NotFoundException(`Course not found or access denied: ${error.message}`);
    }
  }

  // Get all course summaries for student
  async getAllCourseSummaries(
    studentId: string,
    semester?: string,
    year?: number
  ): Promise<CourseGradeSummary[]> {
    try {
      const summaries = this.mockGetAllCourseSummaries(studentId, semester, year);
      return summaries;
    } catch (error) {
      throw new Error(`Failed to get course summaries: ${error.message}`);
    }
  }

  // Get comprehensive student progress
  async getStudentProgress(studentId: string): Promise<StudentProgress> {
    try {
      const progress = this.mockGetStudentProgress(studentId);
      return progress;
    } catch (error) {
      throw new Error(`Failed to get student progress: ${error.message}`);
    }
  }

  // Get grade history and changes
  async getGradeHistory(
    studentId: string,
    assessmentId?: string
  ): Promise<GradeHistory[]> {
    try {
      const history = this.mockGetGradeHistory(studentId, assessmentId);
      return history;
    } catch (error) {
      throw new Error(`Failed to get grade history: ${error.message}`);
    }
  }

  // Submit grade dispute
  async submitGradeDispute(
    studentId: string,
    assessmentId: string,
    reason: string,
    evidence?: string
  ): Promise<{ disputeId: string; status: string }> {
    try {
      // In real implementation, this would create a dispute record
      const disputeId = `dispute_${Date.now()}`;
      
      // Notify relevant faculty and administrators
      await this.notifyGradeDispute(studentId, assessmentId, disputeId);

      return {
        disputeId,
        status: 'PENDING'
      };
    } catch (error) {
      throw new BadRequestException(`Failed to submit grade dispute: ${error.message}`);
    }
  }

  // Get parent access permissions
  async getParentAccess(studentId: string): Promise<ParentAccess[]> {
    try {
      const parentAccess = this.mockGetParentAccess(studentId);
      return parentAccess;
    } catch (error) {
      throw new Error(`Failed to get parent access: ${error.message}`);
    }
  }

  // Grant parent access
  async grantParentAccess(
    studentId: string,
    parentEmail: string,
    permissions: Partial<ParentAccess['permissions']>,
    relationship: string
  ): Promise<ParentAccess> {
    try {
      // Validate student authorization
      await this.validateStudentAuthorization(studentId);

      const parentAccess: ParentAccess = {
        studentId,
        parentId: `parent_${Date.now()}`,
        parentName: 'Parent Name', // Would be fetched from parent profile
        parentEmail,
        relationship,
        permissions: {
          viewGrades: permissions.viewGrades ?? true,
          viewAttendance: permissions.viewAttendance ?? true,
          viewProgress: permissions.viewProgress ?? true,
          receiveBulletins: permissions.receiveBulletins ?? false,
          contactInstructors: permissions.contactInstructors ?? false
        },
        isActive: true,
        approvedBy: studentId,
        approvedDate: new Date(),
        expiryDate: undefined
      };

      // Send access notification to parent
      await this.sendParentAccessNotification(parentAccess);

      return parentAccess;
    } catch (error) {
      throw new BadRequestException(`Failed to grant parent access: ${error.message}`);
    }
  }

  // Revoke parent access
  async revokeParentAccess(
    studentId: string,
    parentId: string
  ): Promise<void> {
    try {
      // Validate student authorization
      await this.validateStudentAuthorization(studentId);

      // In real implementation, would update database
      // await this.prisma.parentAccess.update({
      //   where: { studentId_parentId: { studentId, parentId } },
      //   data: { isActive: false }
      // });

      // Notify parent of access revocation
      await this.notifyParentAccessRevoked(studentId, parentId);
    } catch (error) {
      throw new BadRequestException(`Failed to revoke parent access: ${error.message}`);
    }
  }

  // Get grade alerts
  async getGradeAlerts(
    studentId: string,
    includeRead: boolean = false
  ): Promise<GradeAlert[]> {
    try {
      const alerts = this.mockGetGradeAlerts(studentId, includeRead);
      return alerts;
    } catch (error) {
      throw new Error(`Failed to get grade alerts: ${error.message}`);
    }
  }

  // Mark alert as read
  async markAlertAsRead(
    studentId: string,
    alertId: string
  ): Promise<void> {
    try {
      // Validate alert belongs to student
      const alert = await this.getAlertById(alertId);
      if (alert.studentId !== studentId) {
        throw new ForbiddenException('Alert does not belong to student');
      }

      // In real implementation, would update database
      // await this.prisma.gradeAlert.update({
      //   where: { id: alertId },
      //   data: { isRead: true }
      // });
    } catch (error) {
      throw new Error(`Failed to mark alert as read: ${error.message}`);
    }
  }

  // Dismiss alert
  async dismissAlert(
    studentId: string,
    alertId: string
  ): Promise<void> {
    try {
      // Validate alert belongs to student
      const alert = await this.getAlertById(alertId);
      if (alert.studentId !== studentId) {
        throw new ForbiddenException('Alert does not belong to student');
      }

      // In real implementation, would update database
      // await this.prisma.gradeAlert.update({
      //   where: { id: alertId },
      //   data: { isDismissed: true }
      // });
    } catch (error) {
      throw new Error(`Failed to dismiss alert: ${error.message}`);
    }
  }

  // Get study insights and recommendations
  async getStudyInsights(studentId: string): Promise<StudyInsights> {
    try {
      const insights = this.mockGetStudyInsights(studentId);
      return insights;
    } catch (error) {
      throw new Error(`Failed to get study insights: ${error.message}`);
    }
  }

  // Set academic goal
  async setAcademicGoal(
    studentId: string,
    goalData: {
      title: string;
      targetGrade: number;
      courseId?: string;
      deadline: Date;
    }
  ): Promise<{ goalId: string; status: string }> {
    try {
      const goalId = `goal_${Date.now()}`;
      
      // In real implementation, would save to database
      // await this.prisma.academicGoal.create({
      //   data: {
      //     id: goalId,
      //     studentId,
      //     ...goalData
      //   }
      // });

      return {
        goalId,
        status: 'CREATED'
      };
    } catch (error) {
      throw new BadRequestException(`Failed to set academic goal: ${error.message}`);
    }
  }

  // Update goal progress
  async updateGoalProgress(
    studentId: string,
    goalId: string,
    currentGrade: number
  ): Promise<void> {
    try {
      // Validate goal belongs to student
      // In real implementation, would check database

      // Calculate progress percentage
      // const progress = (currentGrade / targetGrade) * 100;

      // Update database
      // await this.prisma.academicGoal.update({
      //   where: { id: goalId },
      //   data: { currentGrade, progress }
      // });
    } catch (error) {
      throw new Error(`Failed to update goal progress: ${error.message}`);
    }
  }

  // Generate grade report
  async generateGradeReport(
    studentId: string,
    options: {
      format: 'PDF' | 'HTML' | 'CSV';
      includeComments: boolean;
      includeTrends: boolean;
      courseIds?: string[];
      dateRange?: { start: Date; end: Date };
    }
  ): Promise<{ data: string | Buffer; filename: string; mimeType: string }> {
    try {
      const grades = await this.getStudentGrades(studentId, {
        courseId: options.courseIds?.[0],
        dateRange: options.dateRange
      });

      const progress = await this.getStudentProgress(studentId);

      switch (options.format) {
        case 'PDF':
          return {
            data: Buffer.from(`Grade Report for Student ${studentId}\n\n${JSON.stringify(grades, null, 2)}`),
            filename: `grade-report-${studentId}-${new Date().toISOString().split('T')[0]}.pdf`,
            mimeType: 'application/pdf'
          };
        case 'HTML':
          return {
            data: this.generateHTMLReport(grades, progress, options),
            filename: `grade-report-${studentId}-${new Date().toISOString().split('T')[0]}.html`,
            mimeType: 'text/html'
          };
        case 'CSV':
          return {
            data: this.generateCSVReport(grades),
            filename: `grade-report-${studentId}-${new Date().toISOString().split('T')[0]}.csv`,
            mimeType: 'text/csv'
          };
        default:
          throw new BadRequestException('Unsupported report format');
      }
    } catch (error) {
      throw new Error(`Failed to generate grade report: ${error.message}`);
    }
  }

  // Private helper methods
  private async validateStudentAuthorization(studentId: string): Promise<void> {
    // In real implementation, would verify student exists and is active
    // const student = await this.prisma.student.findUnique({
    //   where: { id: studentId }
    // });
    // if (!student) {
    //   throw new NotFoundException('Student not found');
    // }
  }

  private async notifyGradeDispute(
    studentId: string,
    assessmentId: string,
    disputeId: string
  ): Promise<void> {
    // Send notifications to relevant parties
    console.log(`Grade dispute ${disputeId} submitted for assessment ${assessmentId} by student ${studentId}`);
  }

  private async sendParentAccessNotification(parentAccess: ParentAccess): Promise<void> {
    // Send email notification to parent
    console.log(`Parent access granted to ${parentAccess.parentEmail} for student ${parentAccess.studentId}`);
  }

  private async notifyParentAccessRevoked(studentId: string, parentId: string): Promise<void> {
    // Send notification about access revocation
    console.log(`Parent access revoked for parent ${parentId} from student ${studentId}`);
  }

  private async getAlertById(alertId: string): Promise<GradeAlert> {
    // Mock alert retrieval
    return {
      id: alertId,
      studentId: 'student_1',
      courseId: 'course_1',
      alertType: 'LOW_GRADE',
      severity: 'MEDIUM',
      title: 'Low Grade Alert',
      description: 'Your grade in this course is below expectations',
      recommendation: 'Schedule office hours with instructor',
      createdDate: new Date(),
      isRead: false,
      isDismissed: false,
      actionRequired: true,
      metadata: {}
    };
  }

  private generateHTMLReport(
    grades: StudentGrade[],
    progress: StudentProgress,
    options: any
  ): string {
    return `
      <html>
        <head><title>Grade Report</title></head>
        <body>
          <h1>Grade Report</h1>
          <h2>Overall Progress</h2>
          <p>GPA: ${progress.overallGPA}</p>
          <h2>Grades</h2>
          <table border="1">
            <tr>
              <th>Course</th>
              <th>Assessment</th>
              <th>Grade</th>
              <th>Percentage</th>
            </tr>
            ${grades.map(grade => `
              <tr>
                <td>${grade.courseName}</td>
                <td>${grade.assessmentName}</td>
                <td>${grade.letterGrade}</td>
                <td>${grade.percentage}%</td>
              </tr>
            `).join('')}
          </table>
        </body>
      </html>
    `;
  }

  private generateCSVReport(grades: StudentGrade[]): string {
    const headers = ['Course', 'Assessment', 'Type', 'Points Earned', 'Points Possible', 'Percentage', 'Letter Grade', 'Date'];
    const rows = grades.map(grade => [
      grade.courseName,
      grade.assessmentName,
      grade.assessmentType,
      grade.pointsEarned,
      grade.pointsPossible,
      grade.percentage,
      grade.letterGrade,
      grade.gradedDate.toISOString()
    ]);

    return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
  }

  // Mock data methods (would be replaced with actual database queries)
  private mockGetStudentGrades(studentId: string, filters: any): StudentGrade[] {
    return [
      {
        id: 'grade_1',
        courseId: 'course_1',
        courseName: 'Advanced Mathematics',
        courseCode: 'MATH 301',
        semester: 'Fall',
        year: 2025,
        instructorName: 'Dr. Smith',
        assessmentId: 'assessment_1',
        assessmentName: 'Midterm Exam',
        assessmentType: 'EXAM',
        category: 'Exams',
        categoryWeight: 40,
        pointsEarned: 85,
        pointsPossible: 100,
        percentage: 85,
        letterGrade: 'B',
        gradeScale: 'Standard',
        submittedDate: new Date('2025-09-15'),
        gradedDate: new Date('2025-09-18'),
        dueDate: new Date('2025-09-15'),
        isLate: false,
        latePenalty: 0,
        feedback: 'Good understanding of concepts, minor calculation errors',
        tags: ['exam', 'mathematics'],
        metadata: {}
      }
    ];
  }

  private mockGetCourseGradeSummary(studentId: string, courseId: string): CourseGradeSummary {
    return {
      courseId,
      courseName: 'Advanced Mathematics',
      courseCode: 'MATH 301',
      semester: 'Fall',
      year: 2025,
      instructorName: 'Dr. Smith',
      instructorEmail: 'smith@university.edu',
      currentGrade: {
        percentage: 87.5,
        letterGrade: 'B+',
        points: 350,
        possiblePoints: 400
      },
      categoryBreakdown: [
        {
          categoryName: 'Exams',
          weight: 40,
          currentGrade: 85,
          assessmentCount: 2,
          lastAssessment: new Date('2025-09-18')
        },
        {
          categoryName: 'Homework',
          weight: 30,
          currentGrade: 92,
          assessmentCount: 8,
          lastAssessment: new Date('2025-09-20')
        }
      ],
      trendAnalysis: {
        direction: 'IMPROVING',
        recentAverage: 89,
        overallAverage: 87.5,
        confidence: 0.85
      },
      upcomingAssessments: [
        {
          name: 'Final Exam',
          type: 'EXAM',
          dueDate: new Date('2025-12-15'),
          pointsPossible: 150,
          category: 'Exams'
        }
      ],
      attendance: {
        attendanceRate: 95,
        totalSessions: 20,
        attendedSessions: 19,
        tardyCount: 1
      },
      achievements: [
        {
          type: 'HIGH_GRADE',
          title: 'Excellent Homework Performance',
          description: 'Maintained 90%+ average on homework assignments',
          date: new Date('2025-09-20'),
          icon: '🏆'
        }
      ]
    };
  }

  private mockGetAllCourseSummaries(studentId: string, semester?: string, year?: number): CourseGradeSummary[] {
    return [this.mockGetCourseGradeSummary(studentId, 'course_1')];
  }

  private mockGetStudentProgress(studentId: string): StudentProgress {
    return {
      studentId,
      overallGPA: 3.45,
      cumulativeGPA: 3.42,
      creditHours: {
        completed: 84,
        inProgress: 16,
        remaining: 20
      },
      semesterSummary: [
        {
          semester: 'Fall',
          year: 2025,
          gpa: 3.6,
          creditHours: 16,
          courses: [
            {
              courseCode: 'MATH 301',
              courseName: 'Advanced Mathematics',
              finalGrade: 'B+',
              credits: 4
            }
          ]
        }
      ],
      degreeProgress: {
        percentage: 83.3,
        completedRequirements: ['Core Mathematics', 'General Education'],
        remainingRequirements: ['Senior Capstone', 'Electives'],
        projectedGraduation: 'Spring 2026'
      },
      academicStanding: {
        status: 'GOOD_STANDING',
        description: 'Student is in good academic standing',
        requirements: []
      }
    };
  }

  private mockGetGradeHistory(studentId: string, assessmentId?: string): GradeHistory[] {
    return [
      {
        assessmentId: 'assessment_1',
        assessmentName: 'Midterm Exam',
        courseName: 'Advanced Mathematics',
        changes: [
          {
            id: 'change_1',
            previousGrade: 83,
            newGrade: 85,
            reason: 'Grading error correction',
            changedBy: 'Dr. Smith',
            changedDate: new Date('2025-09-19'),
            approved: true,
            comments: 'Found additional partial credit'
          }
        ],
        currentGrade: 85,
        isDisputed: false
      }
    ];
  }

  private mockGetParentAccess(studentId: string): ParentAccess[] {
    return [
      {
        studentId,
        parentId: 'parent_1',
        parentName: 'John Doe',
        parentEmail: 'john.doe@email.com',
        relationship: 'Father',
        permissions: {
          viewGrades: true,
          viewAttendance: true,
          viewProgress: true,
          receiveBulletins: false,
          contactInstructors: false
        },
        isActive: true,
        approvedBy: studentId,
        approvedDate: new Date('2025-08-15'),
        expiryDate: new Date('2026-08-15')
      }
    ];
  }

  private mockGetGradeAlerts(studentId: string, includeRead: boolean): GradeAlert[] {
    const alerts = [
      {
        id: 'alert_1',
        studentId,
        courseId: 'course_1',
        alertType: 'LOW_GRADE' as const,
        severity: 'MEDIUM' as const,
        title: 'Grade Below Target',
        description: 'Your current grade in Advanced Mathematics is below your target',
        recommendation: 'Schedule study session and review recent assignments',
        createdDate: new Date('2025-09-20'),
        isRead: false,
        isDismissed: false,
        actionRequired: true,
        metadata: { targetGrade: 90, currentGrade: 87.5 }
      }
    ];

    return includeRead ? alerts : alerts.filter(alert => !alert.isRead);
  }

  private mockGetStudyInsights(studentId: string): StudyInsights {
    return {
      performanceAnalysis: {
        strongestSubjects: [
          {
            subject: 'Mathematics',
            averageGrade: 87.5,
            consistency: 0.92
          }
        ],
        weakestSubjects: [
          {
            subject: 'Physics',
            averageGrade: 78.2,
            improvementNeeded: 12
          }
        ],
        studyTimeRecommendations: [
          {
            subject: 'Physics',
            recommendedHours: 8,
            currentPerformance: 78.2,
            targetPerformance: 85
          }
        ]
      },
      timeManagement: {
        submissionPatterns: {
          earlySubmissions: 15,
          onTimeSubmissions: 20,
          lateSubmissions: 2
        },
        studyHabits: {
          consistentSchedule: true,
          peakPerformanceTimes: ['Morning', 'Early Evening'],
          improvementSuggestions: ['Break down large assignments', 'Use active recall techniques']
        }
      },
      goalTracking: {
        currentGoals: [
          {
            id: 'goal_1',
            title: 'Achieve 90% in Mathematics',
            targetGrade: 90,
            currentGrade: 87.5,
            progress: 97.2,
            deadline: new Date('2025-12-15')
          }
        ],
        achievements: [
          {
            goalId: 'goal_prev',
            achievedDate: new Date('2025-08-30'),
            description: 'Maintained 85%+ average for entire semester'
          }
        ]
      }
    };
  }
}