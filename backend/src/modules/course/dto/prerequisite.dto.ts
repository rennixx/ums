import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsArray,
  ValidateNested,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PrerequisiteType, CorequisiteType } from '@prisma/client';

export class PrerequisiteDto {
  @ApiProperty({
    description: 'ID of the prerequisite course',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  prerequisiteCourseId: string;

  @ApiProperty({
    description: 'Type of prerequisite relationship',
    enum: PrerequisiteType,
    example: PrerequisiteType.REQUIRED,
  })
  @IsEnum(PrerequisiteType)
  type: PrerequisiteType;

  @ApiPropertyOptional({
    description: 'Minimum grade required in prerequisite course',
    example: 'C',
  })
  @IsOptional()
  @IsString()
  minimumGrade?: string;

  @ApiPropertyOptional({
    description: 'Whether this prerequisite can be waived',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  waivable?: boolean;

  @ApiPropertyOptional({
    description: 'Additional notes or conditions for this prerequisite',
    example: 'Permission from instructor required if waived',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CorequisiteDto {
  @ApiProperty({
    description: 'ID of the corequisite course',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  corequisiteCourseId: string;

  @ApiProperty({
    description: 'Type of corequisite relationship',
    enum: CorequisiteType,
    example: CorequisiteType.CONCURRENT,
  })
  @IsEnum(CorequisiteType)
  type: CorequisiteType;

  @ApiPropertyOptional({
    description: 'Whether this corequisite can be waived',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  waivable?: boolean;

  @ApiPropertyOptional({
    description: 'Additional notes or conditions for this corequisite',
    example: 'Lab component must be taken concurrently',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreatePrerequisiteDto {
  @ApiProperty({
    description: 'ID of the course that has prerequisites',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  courseId: string;

  @ApiProperty({
    description: 'List of prerequisite courses',
    type: [PrerequisiteDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PrerequisiteDto)
  prerequisites: PrerequisiteDto[];
}

export class CreateCorequisiteDto {
  @ApiProperty({
    description: 'ID of the course that has corequisites',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  courseId: string;

  @ApiProperty({
    description: 'List of corequisite courses',
    type: [CorequisiteDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CorequisiteDto)
  corequisites: CorequisiteDto[];
}

export class PrerequisiteValidationResult {
  @ApiProperty({
    description: 'Whether all prerequisites are met',
    example: true,
  })
  isValid: boolean;

  @ApiProperty({
    description: 'List of missing prerequisites',
    type: [String],
    example: ['MATH101', 'PHYS201'],
  })
  missingPrerequisites: string[];

  @ApiProperty({
    description: 'List of prerequisites with insufficient grades',
    type: [String],
    example: ['CHEM101'],
  })
  insufficientGrades: string[];

  @ApiProperty({
    description: 'List of waivable prerequisites that are missing',
    type: [String],
    example: ['ENGL101'],
  })
  waivablePrerequisites: string[];

  @ApiPropertyOptional({
    description: 'Additional validation notes',
    example: 'Student may enroll with instructor permission',
  })
  notes?: string;
}

export class PrerequisiteChainDto {
  @ApiProperty({
    description: 'Course ID at this level',
    example: 'clpv8k123abc456def789xyz',
  })
  courseId: string;

  @ApiProperty({
    description: 'Course code',
    example: 'CS301',
  })
  courseCode: string;

  @ApiProperty({
    description: 'Course title',
    example: 'Data Structures and Algorithms',
  })
  title: string;

  @ApiProperty({
    description: 'Prerequisites for this course',
    type: [PrerequisiteChainDto],
  })
  prerequisites: PrerequisiteChainDto[];

  @ApiProperty({
    description: 'Depth level in the prerequisite chain',
    example: 2,
  })
  level: number;
}

export class UpdatePrerequisiteDto {
  @ApiPropertyOptional({
    description: 'Updated prerequisite type',
    enum: PrerequisiteType,
  })
  @IsOptional()
  @IsEnum(PrerequisiteType)
  type?: PrerequisiteType;

  @ApiPropertyOptional({
    description: 'Updated minimum grade requirement',
    example: 'B-',
  })
  @IsOptional()
  @IsString()
  minimumGrade?: string;

  @ApiPropertyOptional({
    description: 'Updated waivable status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  waivable?: boolean;

  @ApiPropertyOptional({
    description: 'Updated notes',
    example: 'Updated requirement with new policy',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class PrerequisiteSearchDto {
  @ApiPropertyOptional({
    description: 'Course ID to search prerequisites for',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiPropertyOptional({
    description: 'Prerequisite course ID',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  prerequisiteCourseId?: string;

  @ApiPropertyOptional({
    description: 'Type of prerequisite',
    enum: PrerequisiteType,
  })
  @IsOptional()
  @IsEnum(PrerequisiteType)
  type?: PrerequisiteType;

  @ApiPropertyOptional({
    description: 'Whether to include waivable prerequisites',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  includeWaivable?: boolean;

  @ApiPropertyOptional({
    description: 'Include full prerequisite chain',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  includeChain?: boolean;
}