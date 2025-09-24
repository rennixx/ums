import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import { 
  ScheduleBlock, 
  ScheduleStatus, 
  DayOfWeek,
  Prisma
} from '@prisma/client';

export interface ConflictDetails {
  id: string;
  type: 'TIME_OVERLAP' | 'ROOM_CONFLICT' | 'FACULTY_CONFLICT' | 'STUDENT_CONFLICT' | 'CAPACITY_CONFLICT';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  conflictingBlocks: string[];
  affectedResources: {
    rooms?: string[];
    faculty?: string[];
    students?: string[];
    timeSlots?: string[];
  };
  suggestedResolutions: string[];
  metadata?: any;
}

export interface ConflictAnalysis {
  totalConflicts: number;
  conflictsByType: Record<string, number>;
  conflictsBySeverity: Record<string, number>;
  conflicts: ConflictDetails[];
  resolutionSuggestions: string[];
  priorityActions: string[];
}

export interface RealTimeConflictCheck {
  hasConflicts: boolean;
  conflicts: ConflictDetails[];
  canProceed: boolean;
  warnings: string[];
  blockers: string[];
}

@Injectable()
export class ConflictDetectionService {
  private readonly logger = new Logger(ConflictDetectionService.name);

  constructor(private readonly prisma: PrismaService) {}

  // Main conflict detection method that combines all conflict types
  async detectConflicts(params: {
    semesterId: string;
    facultyId?: string;
    roomId?: string;
    courseId?: string;
    sectionId?: string;
    severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    conflictTypes?: ('ROOM_CONFLICT' | 'FACULTY_CONFLICT' | 'TIME_OVERLAP' | 'CAPACITY_CONFLICT' | 'STUDENT_CONFLICT')[];
    includeSuggestions?: boolean;
    realTime?: boolean;
  }): Promise<ConflictDetails[]> {
    try {
      this.logger.log(`Detecting conflicts for semester ${params.semesterId}`);

      // Build filters for schedule blocks
      const where: any = {
        semesterId: params.semesterId,
        status: { not: 'CANCELLED' }
      };

      if (params.facultyId) where.facultyId = params.facultyId;
      if (params.roomId) where.roomId = params.roomId;
      if (params.courseId) where.courseId = params.courseId;
      if (params.sectionId) where.sectionId = params.sectionId;

      // Get schedule blocks with all necessary relations
      const scheduleBlocks = await this.prisma.scheduleBlock.findMany({
        where,
        include: {
          course: { select: { code: true, name: true } },
          section: { 
            select: { 
              id: true, 
              capacity: true,
              enrollments: {
                where: { status: 'ENROLLED' },
                select: { id: true }
              }
            }
          },
          faculty: { 
            select: { 
              id: true, 
              facultyId: true,
              user: { 
                select: { 
                  profile: { 
                    select: { firstName: true, lastName: true }
                  }
                }
              }
            }
          },
          room: { select: { id: true, building: true, roomNumber: true, capacity: true } },
          timeSlot: { select: { id: true, dayOfWeek: true, startTime: true, endTime: true } }
        }
      });

      let allConflicts: ConflictDetails[] = [];

      // Determine which conflict types to check
      const conflictTypes = params.conflictTypes || [
        'ROOM_CONFLICT', 'FACULTY_CONFLICT', 'TIME_OVERLAP', 'CAPACITY_CONFLICT', 'STUDENT_CONFLICT'
      ];

      // Detect different types of conflicts
      if (conflictTypes.includes('ROOM_CONFLICT')) {
        const roomConflicts = await this.detectRoomOverlaps(scheduleBlocks);
        allConflicts.push(...roomConflicts);
      }

      if (conflictTypes.includes('FACULTY_CONFLICT')) {
        const facultyConflicts = await this.detectFacultyOverlaps(scheduleBlocks);
        allConflicts.push(...facultyConflicts);
      }

      if (conflictTypes.includes('TIME_OVERLAP')) {
        const timeConflicts = await this.detectTimeOverlaps(scheduleBlocks);
        allConflicts.push(...timeConflicts);
      }

      if (conflictTypes.includes('CAPACITY_CONFLICT')) {
        const capacityConflicts = await this.detectCapacityConflicts(scheduleBlocks);
        allConflicts.push(...capacityConflicts);
      }

      if (conflictTypes.includes('STUDENT_CONFLICT')) {
        const studentConflicts = await this.detectStudentConflicts(scheduleBlocks);
        allConflicts.push(...studentConflicts);
      }

      // Filter by severity if specified
      if (params.severity) {
        const severityOrder = { 'LOW': 1, 'MEDIUM': 2, 'HIGH': 3, 'CRITICAL': 4 };
        const minSeverity = severityOrder[params.severity];
        allConflicts = allConflicts.filter(conflict => 
          severityOrder[conflict.severity] >= minSeverity
        );
      }

      // Add suggestions if requested
      if (params.includeSuggestions !== false) {
        allConflicts = allConflicts.map(conflict => ({
          ...conflict,
          suggestions: this.generateSuggestions(conflict)
        }));
      }

      this.logger.log(`Found ${allConflicts.length} conflicts for semester ${params.semesterId}`);
      return allConflicts;

    } catch (error) {
      this.logger.error(`Error detecting conflicts: ${error.message}`, error.stack);
      throw error;
    }
  }

  // Main conflict detection for a complete schedule
  async detectTimeConflicts(scheduleBlockData: {
    semesterId?: string;
    courseId?: string;
    sectionId?: string;
    facultyId?: string;
    roomId?: string;
    timeSlotId?: string;
    startDate?: Date;
    endDate?: Date;
    excludeId?: string;
  }): Promise<ConflictAnalysis> {
    try {
      this.logger.log('Starting comprehensive conflict detection');

      // Build query conditions
      const where: Prisma.ScheduleBlockWhereInput = {
        status: ScheduleStatus.SCHEDULED,
        ...(scheduleBlockData.semesterId && { semesterId: scheduleBlockData.semesterId }),
        ...(scheduleBlockData.excludeId && { id: { not: scheduleBlockData.excludeId } })
      };

      // Get relevant schedule blocks
      const scheduleBlocks = await this.prisma.scheduleBlock.findMany({
        where,
        include: {
          course: { select: { code: true, name: true } },
          section: { select: { id: true, capacity: true } },
          faculty: { 
            select: { 
              id: true, 
              facultyId: true,
              user: { 
                select: { 
                  profile: { 
                    select: { firstName: true, lastName: true }
                  }
                }
              }
            }
          },
          room: { select: { id: true, building: true, roomNumber: true, capacity: true } },
          timeSlot: { select: { id: true, dayOfWeek: true, startTime: true, endTime: true } },
          semester: { select: { id: true, name: true } }
        }
      });

      // Detect all types of conflicts
      const conflicts: ConflictDetails[] = [
        ...await this.detectRoomOverlaps(scheduleBlocks),
        ...await this.detectFacultyOverlaps(scheduleBlocks),
        ...await this.detectTimeOverlaps(scheduleBlocks),
        ...await this.detectCapacityConflicts(scheduleBlocks),
        ...await this.detectStudentConflicts(scheduleBlocks)
      ];

      // Analyze conflicts
      const analysis = this.analyzeConflicts(conflicts);

      this.logger.log(`Conflict detection completed. Found ${conflicts.length} conflicts`);
      return analysis;

    } catch (error) {
      this.logger.error(`Error in conflict detection: ${error.message}`, error.stack);
      throw error;
    }
  }

  // Real-time conflict checking for schedule changes
  async checkRealTimeConflict(scheduleBlockData: {
    semesterId: string;
    courseId?: string;
    sectionId?: string;
    facultyId?: string;
    roomId?: string;
    timeSlotId: string;
    startDate: Date;
    endDate: Date;
    excludeId?: string;
  }): Promise<RealTimeConflictCheck> {
    try {
      const conflicts: ConflictDetails[] = [];
      let canProceed = true;
      const warnings: string[] = [];
      const blockers: string[] = [];

      // Check room conflicts
      if (scheduleBlockData.roomId) {
        const roomConflicts = await this.detectRoomConflicts(
          scheduleBlockData.roomId,
          scheduleBlockData.timeSlotId,
          scheduleBlockData.semesterId,
          scheduleBlockData.excludeId
        );
        conflicts.push(...roomConflicts);
        
        const criticalRoomConflicts = roomConflicts.filter(c => c.severity === 'CRITICAL');
        if (criticalRoomConflicts.length > 0) {
          canProceed = false;
          blockers.push(`Room ${scheduleBlockData.roomId} has critical conflicts`);
        }
      }

      // Check faculty conflicts
      if (scheduleBlockData.facultyId) {
        const facultyConflicts = await this.detectFacultyConflicts(
          scheduleBlockData.facultyId,
          scheduleBlockData.timeSlotId,
          scheduleBlockData.semesterId,
          scheduleBlockData.excludeId
        );
        conflicts.push(...facultyConflicts);
        
        const criticalFacultyConflicts = facultyConflicts.filter(c => c.severity === 'CRITICAL');
        if (criticalFacultyConflicts.length > 0) {
          canProceed = false;
          blockers.push(`Faculty ${scheduleBlockData.facultyId} has critical conflicts`);
        }
      }

      // Check capacity conflicts
      if (scheduleBlockData.roomId && scheduleBlockData.sectionId) {
        const capacityConflicts = await this.checkCapacityConflict(
          scheduleBlockData.roomId,
          scheduleBlockData.sectionId
        );
        conflicts.push(...capacityConflicts);
        
        const capacityWarnings = capacityConflicts.filter(c => c.severity === 'MEDIUM');
        if (capacityWarnings.length > 0) {
          warnings.push('Room capacity may be insufficient for section enrollment');
        }
      }

      return {
        hasConflicts: conflicts.length > 0,
        conflicts,
        canProceed,
        warnings,
        blockers
      };

    } catch (error) {
      this.logger.error(`Error in real-time conflict check: ${error.message}`, error.stack);
      throw error;
    }
  }

  // Specific conflict detection methods
  async detectRoomConflicts(
    roomId: string, 
    timeSlotId: string, 
    semesterId: string,
    excludeId?: string
  ): Promise<ConflictDetails[]> {
    const conflicts: ConflictDetails[] = [];

    // Find overlapping schedule blocks for the same room and time
    const overlappingBlocks = await this.prisma.scheduleBlock.findMany({
      where: {
        roomId,
        timeSlotId,
        semesterId,
        status: ScheduleStatus.SCHEDULED,
        ...(excludeId && { id: { not: excludeId } })
      },
      include: {
        course: { select: { code: true, name: true } },
        section: { select: { id: true } },
        timeSlot: { select: { dayOfWeek: true, startTime: true, endTime: true } },
        room: { select: { building: true, roomNumber: true } }
      }
    });

    if (overlappingBlocks.length > 0) {
      conflicts.push({
        id: `room_conflict_${roomId}_${timeSlotId}`,
        type: 'ROOM_CONFLICT',
        severity: 'CRITICAL',
        description: `Room ${overlappingBlocks[0]?.room?.building} ${overlappingBlocks[0]?.room?.roomNumber} is double-booked`,
        conflictingBlocks: overlappingBlocks.map(b => b.id),
        affectedResources: {
          rooms: [roomId],
          timeSlots: [timeSlotId]
        },
        suggestedResolutions: [
          'Choose a different room',
          'Change the time slot',
          'Split the class into multiple sections'
        ]
      });
    }

    // Check for room maintenance conflicts
    const maintenanceConflicts = await this.checkRoomMaintenanceConflicts(roomId, timeSlotId);
    conflicts.push(...maintenanceConflicts);

    return conflicts;
  }

  async detectFacultyConflicts(
    facultyId: string, 
    timeSlotId: string, 
    semesterId: string,
    excludeId?: string
  ): Promise<ConflictDetails[]> {
    const conflicts: ConflictDetails[] = [];

    // Find overlapping schedule blocks for the same faculty and time
    const overlappingBlocks = await this.prisma.scheduleBlock.findMany({
      where: {
        facultyId,
        timeSlotId,
        semesterId,
        status: ScheduleStatus.SCHEDULED,
        ...(excludeId && { id: { not: excludeId } })
      },
      include: {
        course: { select: { code: true, name: true } },
        faculty: { 
          select: { 
            facultyId: true,
            user: { 
              select: { 
                profile: { 
                  select: { firstName: true, lastName: true }
                }
              }
            }
          }
        },
        timeSlot: { select: { dayOfWeek: true, startTime: true, endTime: true } }
      }
    });

    if (overlappingBlocks.length > 0) {
      const facultyName = overlappingBlocks[0]?.faculty?.user?.profile?.firstName + ' ' + 
                         overlappingBlocks[0]?.faculty?.user?.profile?.lastName;
      
      conflicts.push({
        id: `faculty_conflict_${facultyId}_${timeSlotId}`,
        type: 'FACULTY_CONFLICT',
        severity: 'CRITICAL',
        description: `Faculty ${facultyName} is scheduled for multiple classes at the same time`,
        conflictingBlocks: overlappingBlocks.map(b => b.id),
        affectedResources: {
          faculty: [facultyId],
          timeSlots: [timeSlotId]
        },
        suggestedResolutions: [
          'Assign a different faculty member',
          'Change the time slot',
          'Use team teaching approach'
        ]
      });
    }

    // Check faculty availability preferences
    const availabilityConflicts = await this.checkFacultyAvailability(facultyId, timeSlotId, semesterId);
    conflicts.push(...availabilityConflicts);

    return conflicts;
  }

  // Helper methods for specific conflict types
  private async detectRoomOverlaps(scheduleBlocks: any[]): Promise<ConflictDetails[]> {
    const conflicts: ConflictDetails[] = [];
    const roomTimeMap = new Map<string, any[]>();

    // Group blocks by room and time
    scheduleBlocks.forEach(block => {
      if (block.roomId && block.timeSlotId) {
        const key = `${block.roomId}_${block.timeSlotId}`;
        if (!roomTimeMap.has(key)) {
          roomTimeMap.set(key, []);
        }
        roomTimeMap.get(key)!.push(block);
      }
    });

    // Find conflicts
    roomTimeMap.forEach((blocks, key) => {
      if (blocks.length > 1) {
        conflicts.push({
          id: `room_overlap_${key}`,
          type: 'ROOM_CONFLICT',
          severity: 'CRITICAL',
          description: `Room ${blocks[0].room?.building} ${blocks[0].room?.roomNumber} has overlapping bookings`,
          conflictingBlocks: blocks.map(b => b.id),
          affectedResources: {
            rooms: [blocks[0].roomId],
            timeSlots: [blocks[0].timeSlotId]
          },
          suggestedResolutions: [
            'Reassign one class to a different room',
            'Change time slot for one of the classes'
          ]
        });
      }
    });

    return conflicts;
  }

  private async detectFacultyOverlaps(scheduleBlocks: any[]): Promise<ConflictDetails[]> {
    const conflicts: ConflictDetails[] = [];
    const facultyTimeMap = new Map<string, any[]>();

    // Group blocks by faculty and time
    scheduleBlocks.forEach(block => {
      if (block.facultyId && block.timeSlotId) {
        const key = `${block.facultyId}_${block.timeSlotId}`;
        if (!facultyTimeMap.has(key)) {
          facultyTimeMap.set(key, []);
        }
        facultyTimeMap.get(key)!.push(block);
      }
    });

    // Find conflicts
    facultyTimeMap.forEach((blocks, key) => {
      if (blocks.length > 1) {
        const facultyName = blocks[0].faculty?.user?.firstName + ' ' + 
                           blocks[0].faculty?.user?.lastName;
        
        conflicts.push({
          id: `faculty_overlap_${key}`,
          type: 'FACULTY_CONFLICT',
          severity: 'CRITICAL',
          description: `Faculty ${facultyName} has overlapping class assignments`,
          conflictingBlocks: blocks.map(b => b.id),
          affectedResources: {
            faculty: [blocks[0].facultyId],
            timeSlots: [blocks[0].timeSlotId]
          },
          suggestedResolutions: [
            'Assign different faculty to one of the classes',
            'Reschedule one class to a different time'
          ]
        });
      }
    });

    return conflicts;
  }

  private async detectTimeOverlaps(scheduleBlocks: any[]): Promise<ConflictDetails[]> {
    const conflicts: ConflictDetails[] = [];
    
    // Check for time overlaps within the same day
    const dayGroups = scheduleBlocks.reduce((groups, block) => {
      const day = block.timeSlot?.dayOfWeek;
      if (!groups[day]) {
        groups[day] = [];
      }
      groups[day].push(block);
      return groups;
    }, {} as Record<string, any[]>);

    Object.values(dayGroups).forEach((dayBlocks: any[]) => {
      for (let i = 0; i < dayBlocks.length; i++) {
        for (let j = i + 1; j < dayBlocks.length; j++) {
          const block1 = dayBlocks[i];
          const block2 = dayBlocks[j];
          
          if (this.timesOverlap(block1.timeSlot, block2.timeSlot)) {
            conflicts.push({
              id: `time_overlap_${block1.id}_${block2.id}`,
              type: 'TIME_OVERLAP',
              severity: 'HIGH',
              description: 'Classes have overlapping time periods',
              conflictingBlocks: [block1.id, block2.id],
              affectedResources: {
                timeSlots: [block1.timeSlotId, block2.timeSlotId]
              },
              suggestedResolutions: [
                'Adjust class duration',
                'Add buffer time between classes'
              ]
            });
          }
        }
      }
    });

    return conflicts;
  }

  private async detectCapacityConflicts(scheduleBlocks: any[]): Promise<ConflictDetails[]> {
    const conflicts: ConflictDetails[] = [];

    scheduleBlocks.forEach(block => {
      if (block.room && block.section) {
        const roomCapacity = block.room.capacity;
        const sectionEnrollment = block.section.currentEnrollment || block.section.capacity;
        
        if (roomCapacity && sectionEnrollment && roomCapacity < sectionEnrollment) {
          conflicts.push({
            id: `capacity_conflict_${block.id}`,
            type: 'CAPACITY_CONFLICT',
            severity: sectionEnrollment > roomCapacity * 1.2 ? 'CRITICAL' : 'HIGH',
            description: `Room capacity (${roomCapacity}) insufficient for section enrollment (${sectionEnrollment})`,
            conflictingBlocks: [block.id],
            affectedResources: {
              rooms: [block.roomId]
            },
            suggestedResolutions: [
              'Move to a larger room',
              'Split section into multiple smaller sections',
              'Reduce section capacity'
            ]
          });
        }
      }
    });

    return conflicts;
  }

  private async detectStudentConflicts(scheduleBlocks: any[]): Promise<ConflictDetails[]> {
    const conflicts: ConflictDetails[] = [];
    
    // Check for student enrollment conflicts (simplified)
    // This would need more complex logic based on student enrollments
    
    return conflicts;
  }

  private async checkRoomMaintenanceConflicts(roomId: string, timeSlotId: string): Promise<ConflictDetails[]> {
    const conflicts: ConflictDetails[] = [];
    
    try {
      const maintenanceSchedules = await this.prisma.roomMaintenance.findMany({
        where: {
          roomId,
          // Add time overlap logic here
        }
      });

      maintenanceSchedules.forEach(maintenance => {
        conflicts.push({
          id: `maintenance_conflict_${maintenance.id}`,
          type: 'ROOM_CONFLICT',
          severity: 'CRITICAL',
          description: `Room has scheduled maintenance: ${maintenance.description}`,
          conflictingBlocks: [],
          affectedResources: {
            rooms: [roomId]
          },
          suggestedResolutions: [
            'Choose a different room',
            'Reschedule after maintenance completion'
          ],
          metadata: { maintenanceId: maintenance.id }
        });
      });
    } catch (error) {
      // RoomMaintenance model might not exist yet
      this.logger.warn('Room maintenance check skipped - model not available');
    }

    return conflicts;
  }

  private async checkFacultyAvailability(facultyId: string, timeSlotId: string, semesterId: string): Promise<ConflictDetails[]> {
    const conflicts: ConflictDetails[] = [];
    
    try {
      const availability = await this.prisma.facultyAvailability.findFirst({
        where: {
          facultyId,
          timeSlotId,
          OR: [
            { semesterId },
            { semesterId: null } // General availability
          ],
          isAvailable: false
        }
      });

      if (availability) {
        conflicts.push({
          id: `availability_conflict_${facultyId}_${timeSlotId}`,
          type: 'FACULTY_CONFLICT',
          severity: 'MEDIUM',
          description: 'Faculty is not available during this time slot',
          conflictingBlocks: [],
          affectedResources: {
            faculty: [facultyId],
            timeSlots: [timeSlotId]
          },
          suggestedResolutions: [
            'Choose a different time slot',
            'Confirm faculty availability override'
          ]
        });
      }
    } catch (error) {
      // FacultyAvailability model might not exist yet
      this.logger.warn('Faculty availability check skipped - model not available');
    }

    return conflicts;
  }

  private async checkCapacityConflict(roomId: string, sectionId: string): Promise<ConflictDetails[]> {
    const conflicts: ConflictDetails[] = [];
    
    try {
      const [room, section] = await Promise.all([
        this.prisma.room.findUnique({ where: { id: roomId } }),
        this.prisma.section.findUnique({ 
          where: { id: sectionId },
          include: {
            enrollments: {
              where: { status: 'ENROLLED' }
            }
          }
        })
      ]);

      if (room && section) {
        const enrollment = section.enrollments.length;
        
        if (room.capacity < enrollment) {
          conflicts.push({
            id: `capacity_conflict_${roomId}_${sectionId}`,
            type: 'CAPACITY_CONFLICT',
            severity: enrollment > room.capacity * 1.2 ? 'CRITICAL' : 'MEDIUM',
            description: `Room capacity (${room.capacity}) may be insufficient for section enrollment (${enrollment})`,
            conflictingBlocks: [],
            affectedResources: {
              rooms: [roomId]
            },
            suggestedResolutions: [
              'Choose a larger room',
              'Verify actual enrollment numbers'
            ]
          });
        }
      }
    } catch (error) {
      this.logger.warn('Capacity conflict check failed', error.message);
    }

    return conflicts;
  }

  private timesOverlap(timeSlot1: any, timeSlot2: any): boolean {
    if (!timeSlot1 || !timeSlot2) return false;
    
    const start1 = this.timeToMinutes(timeSlot1.startTime);
    const end1 = this.timeToMinutes(timeSlot1.endTime);
    const start2 = this.timeToMinutes(timeSlot2.startTime);
    const end2 = this.timeToMinutes(timeSlot2.endTime);
    
    return start1 < end2 && start2 < end1;
  }

  private timeToMinutes(timeStr: string): number {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private analyzeConflicts(conflicts: ConflictDetails[]): ConflictAnalysis {
    const conflictsByType = conflicts.reduce((acc, conflict) => {
      acc[conflict.type] = (acc[conflict.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const conflictsBySeverity = conflicts.reduce((acc, conflict) => {
      acc[conflict.severity] = (acc[conflict.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const resolutionSuggestions = [
      ...new Set(conflicts.flatMap(c => c.suggestedResolutions))
    ];

    const priorityActions = conflicts
      .filter(c => c.severity === 'CRITICAL')
      .map(c => `URGENT: ${c.description}`)
      .slice(0, 5); // Top 5 priority actions

    return {
      totalConflicts: conflicts.length,
      conflictsByType,
      conflictsBySeverity,
      conflicts,
      resolutionSuggestions,
      priorityActions
    };
  }

  private generateSuggestions(conflict: ConflictDetails): string[] {
    const suggestions: string[] = [];

    switch (conflict.type) {
      case 'ROOM_CONFLICT':
        suggestions.push('Consider using an alternative room with similar capacity');
        suggestions.push('Check if one of the courses can be moved to a different time slot');
        suggestions.push('Verify if hybrid or online delivery is possible for one course');
        break;

      case 'FACULTY_CONFLICT':
        suggestions.push('Reassign one of the courses to a different qualified faculty member');
        suggestions.push('Consider moving one course to a different time slot');
        suggestions.push('Check if the faculty member can team-teach or share responsibilities');
        break;

      case 'TIME_OVERLAP':
        suggestions.push('Adjust the start or end time of one of the overlapping sessions');
        suggestions.push('Move one session to a different day of the week');
        suggestions.push('Consider splitting longer sessions into shorter periods');
        break;

      case 'CAPACITY_CONFLICT':
        suggestions.push('Move to a larger room with adequate capacity');
        suggestions.push('Consider splitting the section into multiple smaller sections');
        suggestions.push('Implement a waitlist system for overflow enrollment');
        suggestions.push('Check if some students can be moved to alternative sections');
        break;

      case 'STUDENT_CONFLICT':
        suggestions.push('Provide alternative section options for affected students');
        suggestions.push('Consider offering the course in a different semester');
        suggestions.push('Check if prerequisite requirements can be waived or substituted');
        break;

      default:
        suggestions.push('Review scheduling constraints and requirements');
        suggestions.push('Consult with academic department for alternative solutions');
    }

    if (conflict.severity === 'CRITICAL') {
      suggestions.unshift('This is a critical conflict that requires immediate attention');
    }

    return suggestions;
  }
}