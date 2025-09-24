import { IsString, IsNumber, IsDate, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class RealTimeStatsDto {
  @ApiProperty()
  @IsString()
  semesterId: string;

  @ApiProperty()
  @IsString()
  semesterName: string;

  @ApiProperty()
  @IsNumber()
  totalEnrollments: number;

  @ApiProperty()
  @IsNumber()
  totalWaitlisted: number;

  @ApiProperty()
  @IsNumber()
  totalSections: number;

  @ApiProperty()
  @IsNumber()
  activeCarts: number;

  @ApiProperty()
  @IsNumber()
  pendingValidations: number;

  @ApiProperty()
  @IsNumber()
  conflictCount: number;

  @ApiProperty()
  @IsNumber()
  totalCapacity: number;

  @ApiProperty()
  @IsNumber()
  utilizationRate: number;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  lastUpdated: Date;
}

export class EnrollmentTrendDto {
  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  date: Date;

  @ApiProperty()
  @IsNumber()
  count: number;
}

export class DepartmentStatsDto {
  @ApiProperty()
  @IsString()
  departmentName: string;

  @ApiProperty()
  @IsNumber()
  enrollmentCount: number;
}

export class PopularCourseDto {
  @ApiProperty()
  @IsString()
  courseCode: string;

  @ApiProperty()
  @IsString()
  courseName: string;

  @ApiProperty()
  @IsNumber()
  enrollmentCount: number;
}

export class WaitlistStatusDto {
  @ApiProperty()
  @IsString()
  status: string;

  @ApiProperty()
  @IsNumber()
  count: number;
}

export class SemesterAnalyticsDto {
  @ApiProperty()
  @IsString()
  semesterId: string;

  @ApiProperty()
  @IsString()
  semesterName: string;

  @ApiProperty({ type: [EnrollmentTrendDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EnrollmentTrendDto)
  enrollmentTrends: EnrollmentTrendDto[];

  @ApiProperty({ type: [DepartmentStatsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DepartmentStatsDto)
  departmentStats: DepartmentStatsDto[];

  @ApiProperty({ type: [PopularCourseDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PopularCourseDto)
  popularCourses: PopularCourseDto[];

  @ApiProperty({ type: [WaitlistStatusDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WaitlistStatusDto)
  waitlistStats: WaitlistStatusDto[];

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  generatedAt: Date;
}

export class CourseEnrollmentDto {
  @ApiProperty()
  @IsString()
  courseCode: string;

  @ApiProperty()
  @IsString()
  courseName: string;

  @ApiProperty()
  @IsNumber()
  enrollmentCount: number;
}

export class SectionUtilizationDto {
  @ApiProperty()
  @IsString()
  sectionId: string;

  @ApiProperty()
  @IsNumber()
  capacity: number;

  @ApiProperty()
  @IsNumber()
  enrolled: number;

  @ApiProperty()
  @IsNumber()
  utilizationRate: number;
}

export class CapacityUtilizationDto {
  @ApiProperty({ type: [SectionUtilizationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SectionUtilizationDto)
  sections: SectionUtilizationDto[];

  @ApiProperty()
  @IsNumber()
  averageUtilization: number;
}

export class DepartmentAnalyticsDto {
  @ApiProperty()
  @IsString()
  departmentId: string;

  @ApiProperty()
  @IsString()
  departmentName: string;

  @ApiProperty()
  @IsNumber()
  totalEnrollments: number;

  @ApiProperty({ type: [CourseEnrollmentDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CourseEnrollmentDto)
  courseEnrollments: CourseEnrollmentDto[];

  @ApiProperty()
  @ValidateNested()
  @Type(() => CapacityUtilizationDto)
  capacityUtilization: CapacityUtilizationDto;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  generatedAt: Date;
}

export class SectionStatsDto {
  @ApiProperty()
  @IsString()
  sectionCode: string;

  @ApiProperty()
  @IsNumber()
  capacity: number;

  @ApiProperty()
  @IsNumber()
  enrolled: number;

  @ApiProperty()
  @IsNumber()
  waitlisted: number;

  @ApiProperty()
  @IsNumber()
  utilizationRate: number;
}

export class CourseAnalyticsDto {
  @ApiProperty()
  @IsString()
  courseId: string;

  @ApiProperty()
  @IsString()
  courseCode: string;

  @ApiProperty()
  @IsString()
  courseName: string;

  @ApiProperty()
  @IsNumber()
  totalEnrolled: number;

  @ApiProperty()
  @IsNumber()
  totalWaitlisted: number;

  @ApiProperty()
  @IsNumber()
  totalCapacity: number;

  @ApiProperty()
  @IsNumber()
  overallUtilization: number;

  @ApiProperty({ type: [SectionStatsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SectionStatsDto)
  sectionStats: SectionStatsDto[];

  @ApiProperty({ type: [EnrollmentTrendDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EnrollmentTrendDto)
  enrollmentHistory: EnrollmentTrendDto[];

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  generatedAt: Date;
}

export class WaitlistedCourseDto {
  @ApiProperty()
  @IsString()
  courseCode: string;

  @ApiProperty()
  @IsString()
  courseName: string;

  @ApiProperty()
  @IsString()
  sectionCode: string;

  @ApiProperty()
  @IsNumber()
  waitlistCount: number;
}

export class WaitlistAnalyticsDto {
  @ApiProperty({ type: [WaitlistStatusDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WaitlistStatusDto)
  overallStats: WaitlistStatusDto[];

  @ApiProperty({ type: [WaitlistedCourseDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WaitlistedCourseDto)
  topWaitlistedCourses: WaitlistedCourseDto[];

  @ApiProperty()
  @IsNumber()
  averageWaitTime: number;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  generatedAt: Date;
}

export class EnrollmentSummaryDto {
  @ApiProperty()
  @IsNumber()
  totalEnrollments: number;

  @ApiProperty()
  @IsNumber()
  totalWaitlisted: number;

  @ApiProperty()
  @IsNumber()
  utilizationRate: number;

  @ApiProperty()
  @IsNumber()
  activeCarts: number;
}

export class EnrollmentAnalyticsDataDto {
  @ApiProperty()
  @ValidateNested()
  @Type(() => SemesterAnalyticsDto)
  semesterAnalytics: SemesterAnalyticsDto;

  @ApiProperty()
  @ValidateNested()
  @Type(() => WaitlistAnalyticsDto)
  waitlistAnalytics: WaitlistAnalyticsDto;
}

export class EnrollmentReportDto {
  @ApiProperty()
  @IsString()
  semesterId: string;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  generatedAt: Date;

  @ApiProperty()
  @ValidateNested()
  @Type(() => EnrollmentSummaryDto)
  summary: EnrollmentSummaryDto;

  @ApiProperty()
  @ValidateNested()
  @Type(() => EnrollmentAnalyticsDataDto)
  analytics: EnrollmentAnalyticsDataDto;

  @ApiProperty({ type: [DepartmentAnalyticsDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DepartmentAnalyticsDto)
  departmentAnalytics?: DepartmentAnalyticsDto[];
}

export class EnrollmentStatisticsCreateDto {
  @ApiProperty()
  @IsString()
  semesterId: string;

  @ApiProperty()
  @IsNumber()
  totalEnrollments: number;

  @ApiProperty()
  @IsNumber()
  totalWaitlisted: number;

  @ApiProperty()
  @IsNumber()
  utilizationRate: number;

  @ApiProperty()
  @IsNumber()
  conflictCount: number;

  @ApiProperty()
  @IsString()
  reportType: 'HOURLY' | 'DAILY' | 'WEEKLY';

  @ApiProperty({ required: false })
  @IsOptional()
  metadata?: any;
}