import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TimetableGenerationService } from '../services/timetable-generation.service';
import { ConflictDetectionService } from '../services/conflict-detection.service';
import { ScheduleBlockService } from '../services/schedule-block.service';
import { TimetableGenerationDto, ConflictDetectionDto } from '../dto';

@ApiTags('Scheduling')
@Controller('scheduling')
export class SchedulingController {
  constructor(
    private readonly timetableGenerationService: TimetableGenerationService,
    private readonly conflictDetectionService: ConflictDetectionService,
    private readonly scheduleBlockService: ScheduleBlockService,
  ) {}

  @Post('timetable/generate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate optimized timetable using genetic algorithms' })
  @ApiResponse({
    status: 200,
    description: 'Timetable generated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        data: {
          type: 'object',
          properties: {
            schedule: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  title: { type: 'string' },
                  course: { type: 'object' },
                  section: { type: 'object' },
                  faculty: { type: 'object' },
                  room: { type: 'object' },
                  timeSlot: { type: 'object' }
                }
              }
            },
            fitness: { type: 'number' },
            conflicts: { type: 'number' },
            generationCount: { type: 'number' },
            executionTime: { type: 'number' }
          }
        },
        message: { type: 'string' }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid generation parameters' })
  @ApiResponse({ status: 500, description: 'Generation failed' })
  async generateTimetable(@Body() dto: TimetableGenerationDto): Promise<any> {
    try {
      const result = await this.timetableGenerationService.generateTimetable(dto);
      
      return {
        success: true,
        data: result,
        message: 'Timetable generated successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('conflicts/detect')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Detect scheduling conflicts in real-time' })
  @ApiResponse({
    status: 200,
    description: 'Conflict detection completed',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        data: {
          type: 'object',
          properties: {
            conflicts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  type: { type: 'string' },
                  severity: { type: 'string' },
                  description: { type: 'string' },
                  conflictingBlocks: { type: 'array', items: { type: 'string' } },
                  suggestions: { type: 'array', items: { type: 'string' } }
                }
              }
            },
            summary: {
              type: 'object',
              properties: {
                totalConflicts: { type: 'number' },
                critical: { type: 'number' },
                high: { type: 'number' },
                medium: { type: 'number' },
                low: { type: 'number' }
              }
            }
          }
        },
        message: { type: 'string' }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid detection parameters' })
  async detectConflicts(@Body() dto: ConflictDetectionDto) {
    try {
      const conflicts = await this.conflictDetectionService.detectConflicts(dto);
      
      // Generate summary statistics
      const summary = {
        totalConflicts: conflicts.length,
        critical: conflicts.filter(c => c.severity === 'CRITICAL').length,
        high: conflicts.filter(c => c.severity === 'HIGH').length,
        medium: conflicts.filter(c => c.severity === 'MEDIUM').length,
        low: conflicts.filter(c => c.severity === 'LOW').length
      };

      return {
        success: true,
        data: {
          conflicts,
          summary
        },
        message: 'Conflict detection completed successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('conflicts/real-time/:semesterId')
  @ApiOperation({ summary: 'Get real-time conflicts for a semester' })
  @ApiResponse({
    status: 200,
    description: 'Real-time conflicts retrieved successfully'
  })
  async getRealTimeConflicts(
    @Param('semesterId', ParseUUIDPipe) semesterId: string,
    @Query('severity') severity?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  ) {
    try {
      const conflicts = await this.conflictDetectionService.detectConflicts({
        semesterId,
        severity
      });

      return {
        success: true,
        data: conflicts,
        message: 'Real-time conflicts retrieved successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('schedule-blocks')
  @ApiOperation({ summary: 'Create a new schedule block' })
  @ApiResponse({ status: 201, description: 'Schedule block created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid schedule block data' })
  @ApiResponse({ status: 409, description: 'Schedule conflict detected' })
  async createScheduleBlock(@Body() createScheduleBlockDto: any) {
    try {
      const scheduleBlock = await this.scheduleBlockService.create(createScheduleBlockDto);
      
      return {
        success: true,
        data: scheduleBlock,
        message: 'Schedule block created successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('schedule-blocks')
  @ApiOperation({ summary: 'Get schedule blocks with filtering options' })
  @ApiResponse({ status: 200, description: 'Schedule blocks retrieved successfully' })
  async getScheduleBlocks(
    @Query('semesterId') semesterId?: string,
    @Query('facultyId') facultyId?: string,
    @Query('roomId') roomId?: string,
    @Query('courseId') courseId?: string,
    @Query('status') status?: 'SCHEDULED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'
  ) {
    try {
      const filters = {
        semesterId,
        facultyId,
        roomId,
        courseId,
        status
      };

      const scheduleBlocks = await this.scheduleBlockService.findMany(filters);
      
      return {
        success: true,
        data: scheduleBlocks,
        message: 'Schedule blocks retrieved successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('schedule-blocks/:id')
  @ApiOperation({ summary: 'Get schedule block by ID' })
  @ApiResponse({ status: 200, description: 'Schedule block retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Schedule block not found' })
  async getScheduleBlock(@Param('id', ParseUUIDPipe) id: string) {
    try {
      const scheduleBlock = await this.scheduleBlockService.findOne(id);
      
      return {
        success: true,
        data: scheduleBlock,
        message: 'Schedule block retrieved successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('optimize')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Optimize existing schedule using advanced algorithms' })
  @ApiResponse({
    status: 200,
    description: 'Schedule optimization completed',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        data: {
          type: 'object',
          properties: {
            originalFitness: { type: 'number' },
            optimizedFitness: { type: 'number' },
            improvement: { type: 'number' },
            conflictsResolved: { type: 'number' },
            optimizationTime: { type: 'number' },
            schedule: { type: 'array' }
          }
        },
        message: { type: 'string' }
      }
    }
  })
  async optimizeSchedule(
    @Body() dto: { semesterId: string; optimizationLevel?: 'BASIC' | 'ADVANCED' | 'INTENSIVE' }
  ): Promise<any> {
    try {
      const startTime = Date.now();
      
      // Get current schedule
      const currentScheduleResult = await this.scheduleBlockService.findMany({
        semesterId: dto.semesterId
      });
      const currentSchedule = currentScheduleResult.scheduleBlocks;

      // Calculate original fitness
      const originalConflicts = await this.conflictDetectionService.detectConflicts({
        semesterId: dto.semesterId
      });
      const originalFitness = 100 - (originalConflicts.length * 5); // Simple fitness calculation

      // Generate optimized schedule
      const optimizedResult = await this.timetableGenerationService.generateTimetable({
        semesterId: dto.semesterId,
        parameters: {
          populationSize: dto.optimizationLevel === 'INTENSIVE' ? 100 : 50,
          generations: dto.optimizationLevel === 'INTENSIVE' ? 200 : 100,
          mutationRate: 0.1,
          crossoverRate: 0.8
        }
      });

      const optimizationTime = Date.now() - startTime;

      return {
        success: true,
        data: {
          originalFitness,
          optimizedFitness: optimizedResult.fitness,
          improvement: optimizedResult.fitness - originalFitness,
          conflictsResolved: originalConflicts.length - (optimizedResult.conflicts?.length || 0),
          optimizationTime,
          schedule: optimizedResult.schedule
        },
        message: 'Schedule optimization completed successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('analytics/:semesterId')
  @ApiOperation({ summary: 'Get scheduling analytics and insights' })
  @ApiResponse({
    status: 200,
    description: 'Analytics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        data: {
          type: 'object',
          properties: {
            roomUtilization: { type: 'object' },
            facultyWorkload: { type: 'object' },
            timeSlotDistribution: { type: 'object' },
            conflictAnalysis: { type: 'object' },
            recommendations: { type: 'array' }
          }
        }
      }
    }
  })
  async getSchedulingAnalytics(@Param('semesterId', ParseUUIDPipe) semesterId: string) {
    try {
      // Get all schedule blocks for the semester
      const scheduleBlocksResult = await this.scheduleBlockService.findMany({ semesterId });
      const scheduleBlocks = scheduleBlocksResult.scheduleBlocks;
      
      // Calculate room utilization
      const roomUtilization = scheduleBlocks.reduce((acc, block) => {
        const roomId = block.roomId;
        if (!acc[roomId]) {
          acc[roomId] = { total: 0, hours: 0 };
        }
        acc[roomId].total += 1;
        acc[roomId].hours += 3; // Assuming 3-hour blocks
        return acc;
      }, {} as Record<string, { total: number; hours: number }>);

      // Calculate faculty workload
      const facultyWorkload = scheduleBlocks.reduce((acc, block) => {
        const facultyId = block.facultyId;
        if (!acc[facultyId]) {
          acc[facultyId] = { courses: 0, hours: 0 };
        }
        acc[facultyId].courses += 1;
        acc[facultyId].hours += 3;
        return acc;
      }, {} as Record<string, { courses: number; hours: number }>);

      // Analyze time slot distribution
      const timeSlotDistribution = scheduleBlocks.reduce((acc, block) => {
        const timeSlotId = block.timeSlotId;
        if (!acc[timeSlotId]) {
          acc[timeSlotId] = 0;
        }
        acc[timeSlotId] += 1;
        return acc;
      }, {} as Record<string, number>);

      // Get conflict analysis
      const conflicts = await this.conflictDetectionService.detectConflicts({ semesterId });
      const conflictAnalysis = {
        total: conflicts.length,
        byType: conflicts.reduce((acc, conflict) => {
          acc[conflict.type] = (acc[conflict.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        bySeverity: conflicts.reduce((acc, conflict) => {
          acc[conflict.severity] = (acc[conflict.severity] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      };

      // Generate recommendations
      const recommendations = [];
      
      if (conflicts.length > 10) {
        recommendations.push('Consider running schedule optimization to reduce conflicts');
      }
      
      const overloadedFaculty = Object.entries(facultyWorkload)
        .filter(([_, workload]: [string, any]) => workload.hours > 20);
      
      if (overloadedFaculty.length > 0) {
        recommendations.push(`${overloadedFaculty.length} faculty members are overloaded`);
      }

      return {
        success: true,
        data: {
          roomUtilization,
          facultyWorkload,
          timeSlotDistribution,
          conflictAnalysis,
          recommendations
        },
        message: 'Analytics retrieved successfully'
      };
    } catch (error) {
      throw error;
    }
  }
}