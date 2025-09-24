import { IsString, IsOptional, ValidateNested, IsEnum, IsNumber, Min, Max, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TimetableParametersDto {
  @ApiPropertyOptional({ description: 'Population size for genetic algorithm', minimum: 10, maximum: 200, default: 50 })
  @IsOptional()
  @IsNumber()
  @Min(10)
  @Max(200)
  populationSize?: number = 50;

  @ApiPropertyOptional({ description: 'Number of generations to evolve', minimum: 10, maximum: 500, default: 100 })
  @IsOptional()
  @IsNumber()
  @Min(10)
  @Max(500)
  generations?: number = 100;

  @ApiPropertyOptional({ description: 'Mutation rate (0.0 to 1.0)', minimum: 0, maximum: 1, default: 0.1 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  mutationRate?: number = 0.1;

  @ApiPropertyOptional({ description: 'Crossover rate (0.0 to 1.0)', minimum: 0, maximum: 1, default: 0.8 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  crossoverRate?: number = 0.8;

  @ApiPropertyOptional({ description: 'Elite size for selection', minimum: 1, maximum: 20, default: 5 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(20)
  eliteSize?: number = 5;

  @ApiPropertyOptional({ description: 'Tournament size for selection', minimum: 2, maximum: 10, default: 3 })
  @IsOptional()
  @IsNumber()
  @Min(2)
  @Max(10)
  tournamentSize?: number = 3;
}

export class TimetableGenerationDto {
  @ApiProperty({ description: 'Semester ID for timetable generation' })
  @IsString()
  @IsUUID()
  semesterId: string;

  @ApiPropertyOptional({ description: 'Department ID to filter courses' })
  @IsOptional()
  @IsString()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Generation algorithm parameters' })
  @IsOptional()
  @ValidateNested()
  @Type(() => TimetableParametersDto)
  parameters?: TimetableParametersDto;

  @ApiPropertyOptional({ description: 'Priority for optimization', enum: ['TIME_EFFICIENCY', 'RESOURCE_UTILIZATION', 'FACULTY_PREFERENCE', 'BALANCED'] })
  @IsOptional()
  @IsEnum(['TIME_EFFICIENCY', 'RESOURCE_UTILIZATION', 'FACULTY_PREFERENCE', 'BALANCED'])
  optimizationPriority?: 'TIME_EFFICIENCY' | 'RESOURCE_UTILIZATION' | 'FACULTY_PREFERENCE' | 'BALANCED' = 'BALANCED';

  @ApiPropertyOptional({ description: 'Whether to preserve existing schedule blocks' })
  @IsOptional()
  preserveExisting?: boolean = false;

  @ApiPropertyOptional({ description: 'Maximum conflicts allowed in generated schedule', minimum: 0, default: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxConflicts?: number = 5;
}