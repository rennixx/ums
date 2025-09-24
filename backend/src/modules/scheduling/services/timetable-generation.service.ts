import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import { TimetableGenerationDto } from '../dto/scheduling.dto';
import { 
  ScheduleBlock, 
  ScheduleBlockType, 
  ScheduleStatus, 
  DayOfWeek,
  TimeSlot,
  Room,
  Faculty,
  Course,
  Section
} from '@prisma/client';

interface TimetableConstraint {
  type: 'HARD' | 'SOFT';
  name: string;
  weight: number;
  validator: (block: ScheduleBlockCandidate, schedule: ScheduleBlockCandidate[]) => boolean;
  penalty: number;
}

interface ScheduleBlockCandidate {
  id?: string;
  courseId: string;
  sectionId: string;
  facultyId: string;
  roomId: string;
  timeSlotId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  duration: number;
  priority: number;
  requirements: string[];
  course?: Course;
  section?: Section;
  faculty?: Faculty;
  room?: Room;
  timeSlot?: TimeSlot;
}

interface TimetableGeneration {
  schedule: ScheduleBlockCandidate[];
  fitness: number;
  hardConstraintViolations: number;
  softConstraintViolations: number;
  conflicts: string[];
  utilization: {
    rooms: number;
    faculty: number;
    timeSlots: number;
  };
}

interface OptimizationResult {
  originalSchedule: ScheduleBlock[];
  optimizedSchedule: ScheduleBlockCandidate[];
  improvements: {
    conflictsReduced: number;
    utilizationImproved: number;
    constraintViolationsReduced: number;
  };
  metrics: {
    generationsRun: number;
    executionTime: number;
    finalFitness: number;
  };
  recommendations: string[];
}

@Injectable()
export class TimetableGenerationService {
  private readonly logger = new Logger(TimetableGenerationService.name);
  private constraints: TimetableConstraint[] = [];

  constructor(private readonly prisma: PrismaService) {
    this.initializeConstraints();
  }

  // Main Timetable Generation
  async generateTimetable(dto: TimetableGenerationDto): Promise<TimetableGeneration> {
    try {
      this.logger.log(`Starting timetable generation for semester ${dto.semesterId}`);

      // 1. Gather scheduling requirements
      const requirements = await this.gatherSchedulingRequirements(dto.semesterId);
      
      // 2. Get available resources
      const resources = await this.getAvailableResources(dto.semesterId);
      
      // 3. Create initial population
      const population = await this.createInitialPopulation(requirements, resources, dto.parameters?.populationSize || 50);
      
      // 4. Run genetic algorithm
      const bestSchedule = await this.runGeneticAlgorithm(population, dto.parameters?.generations || 100, dto.parameters?.mutationRate || 0.1);
      
      // 5. Validate and return result
      const result = await this.validateAndFormatResult(bestSchedule, requirements);
      
      this.logger.log(`Timetable generation completed. Fitness: ${result.fitness}`);
      return result;

    } catch (error) {
      this.logger.error(`Error generating timetable: ${error.message}`, error.stack);
      throw error;
    }
  }

  // Schedule Optimization
  async optimizeSchedule(semesterId: string): Promise<OptimizationResult> {
    try {
      this.logger.log(`Starting schedule optimization for semester ${semesterId}`);
      const startTime = Date.now();

      // 1. Get current schedule
      const currentSchedule = await this.prisma.scheduleBlock.findMany({
        where: { semesterId },
        include: {
          course: true,
          section: true,
          faculty: true,
          room: true,
          timeSlot: true
        }
      });

      if (currentSchedule.length === 0) {
        throw new BadRequestException('No schedule blocks found for optimization');
      }

      // 2. Convert to candidates
      const candidates = this.convertToScheduleCandidates(currentSchedule);
      
      // 3. Create optimization population
      const population = await this.createOptimizationPopulation(candidates, 30);
      
      // 4. Run optimization
      const optimized = await this.runOptimizationAlgorithm(population, candidates, 50);
      
      // 5. Calculate improvements
      const improvements = this.calculateImprovements(candidates, optimized.schedule);
      
      const executionTime = Date.now() - startTime;
      
      const result: OptimizationResult = {
        originalSchedule: currentSchedule,
        optimizedSchedule: optimized.schedule,
        improvements,
        metrics: {
          generationsRun: 50,
          executionTime,
          finalFitness: optimized.fitness
        },
        recommendations: this.generateOptimizationRecommendations(improvements)
      };

      this.logger.log(`Schedule optimization completed in ${executionTime}ms`);
      return result;

    } catch (error) {
      this.logger.error(`Error optimizing schedule: ${error.message}`, error.stack);
      throw error;
    }
  }

  // Apply Optimized Schedule
  async applyOptimizedSchedule(semesterId: string, optimizedSchedule: ScheduleBlockCandidate[]): Promise<{
    created: ScheduleBlock[];
    updated: ScheduleBlock[];
    deleted: string[];
    summary: string;
  }> {
    try {
      const created: ScheduleBlock[] = [];
      const updated: ScheduleBlock[] = [];
      const deleted: string[] = [];

      // Begin transaction
      const result = await this.prisma.$transaction(async (tx) => {
        // 1. Get current schedule blocks
        const currentBlocks = await tx.scheduleBlock.findMany({
          where: { semesterId }
        });

        // 2. Delete blocks not in optimized schedule
        const optimizedIds = optimizedSchedule.filter(b => b.id).map(b => b.id!);
        const toDelete = currentBlocks.filter(b => !optimizedIds.includes(b.id));
        
        for (const block of toDelete) {
          await tx.scheduleBlock.delete({ where: { id: block.id } });
          deleted.push(block.id);
        }

        // 3. Update existing blocks
        for (const candidate of optimizedSchedule.filter(c => c.id)) {
          const updatedBlock = await tx.scheduleBlock.update({
            where: { id: candidate.id },
            data: {
              facultyId: candidate.facultyId,
              roomId: candidate.roomId,
              timeSlotId: candidate.timeSlotId,
              priority: candidate.priority,
              updatedAt: new Date()
            },
            include: {
              course: true,
              section: true,
              faculty: true,
              room: true,
              timeSlot: true
            }
          });
          updated.push(updatedBlock);
        }

        // 4. Create new blocks
        for (const candidate of optimizedSchedule.filter(c => !c.id)) {
          const newBlock = await tx.scheduleBlock.create({
            data: {
              semesterId,
              courseId: candidate.courseId,
              sectionId: candidate.sectionId,
              facultyId: candidate.facultyId,
              roomId: candidate.roomId,
              timeSlotId: candidate.timeSlotId,
              type: ScheduleBlockType.COURSE_LECTURE,
              status: ScheduleStatus.SCHEDULED,
              priority: candidate.priority,
              isRecurring: true,
              startDate: new Date(),
              endDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000), // 120 days
              createdBy: 'SYSTEM_OPTIMIZATION'
            },
            include: {
              course: true,
              section: true,
              faculty: true,
              room: true,
              timeSlot: true
            }
          });
          created.push(newBlock);
        }

        return { created, updated, deleted };
      });

      const summary = `Applied optimized schedule: ${created.length} created, ${updated.length} updated, ${deleted.length} deleted`;
      
      this.logger.log(summary);
      return { ...result, summary };

    } catch (error) {
      this.logger.error(`Error applying optimized schedule: ${error.message}`, error.stack);
      throw error;
    }
  }

  // Private Helper Methods
  private async gatherSchedulingRequirements(semesterId: string): Promise<ScheduleBlockCandidate[]> {
    const sections = await this.prisma.section.findMany({
      where: { semesterId },
      include: {
        course: true,
        faculty: true
      }
    });

    return sections.map(section => ({
      courseId: section.courseId,
      sectionId: section.id,
      facultyId: section.facultyId || '',
      roomId: '', // To be assigned
      timeSlotId: '', // To be assigned
      dayOfWeek: DayOfWeek.MONDAY, // To be assigned
      startTime: '08:00',
      endTime: '09:30',
      duration: 90,
      priority: 1,
      requirements: [],
      course: section.course,
      section: section
    }));
  }

  private async getAvailableResources(semesterId: string) {
    const [timeSlots, rooms, faculty] = await Promise.all([
      this.prisma.timeSlot.findMany({
        where: { isActive: true }
      }),
      this.prisma.room.findMany({
        where: { isActive: true }
      }),
      this.prisma.faculty.findMany({
        include: { user: true }
      })
    ]);

    return { timeSlots, rooms, faculty };
  }

  private async createInitialPopulation(
    requirements: ScheduleBlockCandidate[],
    resources: any,
    populationSize: number
  ): Promise<TimetableGeneration[]> {
    const population: TimetableGeneration[] = [];

    for (let i = 0; i < populationSize; i++) {
      const schedule = await this.generateRandomSchedule(requirements, resources);
      const fitness = this.calculateFitness(schedule);
      
      population.push({
        schedule,
        fitness,
        hardConstraintViolations: this.countHardConstraintViolations(schedule),
        softConstraintViolations: this.countSoftConstraintViolations(schedule),
        conflicts: this.identifyConflicts(schedule),
        utilization: this.calculateUtilization(schedule, resources)
      });
    }

    return population.sort((a, b) => b.fitness - a.fitness);
  }

  private async generateRandomSchedule(
    requirements: ScheduleBlockCandidate[],
    resources: any
  ): Promise<ScheduleBlockCandidate[]> {
    const schedule: ScheduleBlockCandidate[] = [];

    for (const req of requirements) {
      const timeSlot = resources.timeSlots[Math.floor(Math.random() * resources.timeSlots.length)];
      const room = resources.rooms[Math.floor(Math.random() * resources.rooms.length)];
      
      schedule.push({
        ...req,
        roomId: room.id,
        timeSlotId: timeSlot.id,
        dayOfWeek: timeSlot.dayOfWeek,
        startTime: timeSlot.startTime,
        endTime: timeSlot.endTime,
        timeSlot,
        room
      });
    }

    return schedule;
  }

  private async runGeneticAlgorithm(
    population: TimetableGeneration[],
    maxGenerations: number,
    mutationRate: number
  ): Promise<TimetableGeneration> {
    let currentPopulation = [...population];
    let generation = 0;

    while (generation < maxGenerations) {
      // Selection
      const parents = this.selectParents(currentPopulation);
      
      // Crossover
      const offspring = await this.crossover(parents);
      
      // Mutation
      const mutated = await this.mutate(offspring, mutationRate);
      
      // Evaluation
      const evaluated = mutated.map(schedule => ({
        schedule,
        fitness: this.calculateFitness(schedule),
        hardConstraintViolations: this.countHardConstraintViolations(schedule),
        softConstraintViolations: this.countSoftConstraintViolations(schedule),
        conflicts: this.identifyConflicts(schedule),
        utilization: this.calculateUtilization(schedule, {})
      }));

      // Replacement
      currentPopulation = [...currentPopulation, ...evaluated]
        .sort((a, b) => b.fitness - a.fitness)
        .slice(0, population.length);

      generation++;

      if (generation % 10 === 0) {
        this.logger.log(`Generation ${generation}: Best fitness = ${currentPopulation[0].fitness}`);
      }
    }

    return currentPopulation[0];
  }

  private selectParents(population: TimetableGeneration[]): TimetableGeneration[] {
    // Tournament selection
    const parents: TimetableGeneration[] = [];
    const tournamentSize = 5;

    for (let i = 0; i < population.length / 2; i++) {
      const tournament = [];
      for (let j = 0; j < tournamentSize; j++) {
        tournament.push(population[Math.floor(Math.random() * population.length)]);
      }
      tournament.sort((a, b) => b.fitness - a.fitness);
      parents.push(tournament[0]);
    }

    return parents;
  }

  private async crossover(parents: TimetableGeneration[]): Promise<ScheduleBlockCandidate[][]> {
    const offspring: ScheduleBlockCandidate[][] = [];

    for (let i = 0; i < parents.length - 1; i += 2) {
      const parent1 = parents[i].schedule;
      const parent2 = parents[i + 1].schedule;
      
      // Single-point crossover
      const crossoverPoint = Math.floor(Math.random() * parent1.length);
      
      const child1 = [
        ...parent1.slice(0, crossoverPoint),
        ...parent2.slice(crossoverPoint)
      ];
      
      const child2 = [
        ...parent2.slice(0, crossoverPoint),
        ...parent1.slice(crossoverPoint)
      ];

      offspring.push(child1, child2);
    }

    return offspring;
  }

  private async mutate(
    offspring: ScheduleBlockCandidate[][],
    mutationRate: number
  ): Promise<ScheduleBlockCandidate[][]> {
    // Get available resources for mutation
    const resources = await this.getAvailableResources(''); // Empty semester for general resources

    return offspring.map(schedule => 
      schedule.map(block => {
        if (Math.random() < mutationRate) {
          // Randomly change room or time slot
          if (Math.random() < 0.5 && resources.rooms.length > 0) {
            const newRoom = resources.rooms[Math.floor(Math.random() * resources.rooms.length)];
            return { ...block, roomId: newRoom.id, room: newRoom };
          } else if (resources.timeSlots.length > 0) {
            const newTimeSlot = resources.timeSlots[Math.floor(Math.random() * resources.timeSlots.length)];
            return {
              ...block,
              timeSlotId: newTimeSlot.id,
              dayOfWeek: newTimeSlot.dayOfWeek,
              startTime: newTimeSlot.startTime,
              endTime: newTimeSlot.endTime,
              timeSlot: newTimeSlot
            };
          }
        }
        return block;
      })
    );
  }

  private calculateFitness(schedule: ScheduleBlockCandidate[]): number {
    let fitness = 1000; // Base fitness

    // Apply constraint penalties
    for (const constraint of this.constraints) {
      for (const block of schedule) {
        if (!constraint.validator(block, schedule)) {
          fitness -= constraint.penalty;
        }
      }
    }

    // Bonus for good utilization
    const roomUtilization = this.calculateRoomUtilization(schedule);
    fitness += roomUtilization * 100;

    return Math.max(0, fitness);
  }

  private countHardConstraintViolations(schedule: ScheduleBlockCandidate[]): number {
    return this.constraints
      .filter(c => c.type === 'HARD')
      .reduce((count, constraint) => {
        return count + schedule.filter(block => 
          !constraint.validator(block, schedule)
        ).length;
      }, 0);
  }

  private countSoftConstraintViolations(schedule: ScheduleBlockCandidate[]): number {
    return this.constraints
      .filter(c => c.type === 'SOFT')
      .reduce((count, constraint) => {
        return count + schedule.filter(block => 
          !constraint.validator(block, schedule)
        ).length;
      }, 0);
  }

  private identifyConflicts(schedule: ScheduleBlockCandidate[]): string[] {
    const conflicts: string[] = [];
    
    for (let i = 0; i < schedule.length; i++) {
      for (let j = i + 1; j < schedule.length; j++) {
        const block1 = schedule[i];
        const block2 = schedule[j];
        
        // Room conflict
        if (block1.roomId === block2.roomId && 
            block1.timeSlotId === block2.timeSlotId) {
          conflicts.push(`Room conflict: ${block1.roomId} at ${block1.timeSlotId}`);
        }
        
        // Faculty conflict
        if (block1.facultyId === block2.facultyId && 
            block1.timeSlotId === block2.timeSlotId) {
          conflicts.push(`Faculty conflict: ${block1.facultyId} at ${block1.timeSlotId}`);
        }
      }
    }
    
    return conflicts;
  }

  private calculateUtilization(schedule: ScheduleBlockCandidate[], resources: any) {
    const usedRooms = new Set(schedule.map(b => b.roomId));
    const usedTimeSlots = new Set(schedule.map(b => b.timeSlotId));
    const usedFaculty = new Set(schedule.map(b => b.facultyId));

    return {
      rooms: resources.rooms?.length ? usedRooms.size / resources.rooms.length : 0,
      faculty: resources.faculty?.length ? usedFaculty.size / resources.faculty.length : 0,
      timeSlots: resources.timeSlots?.length ? usedTimeSlots.size / resources.timeSlots.length : 0
    };
  }

  private calculateRoomUtilization(schedule: ScheduleBlockCandidate[]): number {
    const roomUsage = new Map<string, number>();
    
    schedule.forEach(block => {
      roomUsage.set(block.roomId, (roomUsage.get(block.roomId) || 0) + 1);
    });

    const totalSlots = roomUsage.size * 40; // Assume 40 time slots per week
    const usedSlots = Array.from(roomUsage.values()).reduce((sum, count) => sum + count, 0);
    
    return totalSlots > 0 ? usedSlots / totalSlots : 0;
  }

  private convertToScheduleCandidates(schedule: any[]): ScheduleBlockCandidate[] {
    return schedule.map(block => ({
      id: block.id,
      courseId: block.courseId,
      sectionId: block.sectionId,
      facultyId: block.facultyId,
      roomId: block.roomId,
      timeSlotId: block.timeSlotId,
      dayOfWeek: block.timeSlot?.dayOfWeek || DayOfWeek.MONDAY,
      startTime: block.timeSlot?.startTime || '08:00',
      endTime: block.timeSlot?.endTime || '09:30',
      duration: block.timeSlot?.duration || 90,
      priority: block.priority || 1,
      requirements: [],
      course: block.course,
      section: block.section,
      faculty: block.faculty,
      room: block.room,
      timeSlot: block.timeSlot
    }));
  }

  private async createOptimizationPopulation(
    original: ScheduleBlockCandidate[],
    populationSize: number
  ): Promise<TimetableGeneration[]> {
    const population: TimetableGeneration[] = [];
    
    // Add original as first candidate
    population.push({
      schedule: [...original],
      fitness: this.calculateFitness(original),
      hardConstraintViolations: this.countHardConstraintViolations(original),
      softConstraintViolations: this.countSoftConstraintViolations(original),
      conflicts: this.identifyConflicts(original),
      utilization: this.calculateUtilization(original, {})
    });

    // Generate variations
    for (let i = 1; i < populationSize; i++) {
      const variation = await this.createScheduleVariation(original);
      population.push({
        schedule: variation,
        fitness: this.calculateFitness(variation),
        hardConstraintViolations: this.countHardConstraintViolations(variation),
        softConstraintViolations: this.countSoftConstraintViolations(variation),
        conflicts: this.identifyConflicts(variation),
        utilization: this.calculateUtilization(variation, {})
      });
    }

    return population.sort((a, b) => b.fitness - a.fitness);
  }

  private async createScheduleVariation(original: ScheduleBlockCandidate[]): Promise<ScheduleBlockCandidate[]> {
    const variation = [...original];
    const resources = await this.getAvailableResources('');
    
    // Randomly modify 10-30% of schedule blocks
    const modifyCount = Math.floor(variation.length * (0.1 + Math.random() * 0.2));
    const indices = this.getRandomIndices(variation.length, modifyCount);
    
    for (const index of indices) {
      const block = variation[index];
      
      // Try to improve this block
      if (Math.random() < 0.5 && resources.rooms.length > 0) {
        const newRoom = resources.rooms[Math.floor(Math.random() * resources.rooms.length)];
        variation[index] = { ...block, roomId: newRoom.id, room: newRoom };
      } else if (resources.timeSlots.length > 0) {
        const newTimeSlot = resources.timeSlots[Math.floor(Math.random() * resources.timeSlots.length)];
        variation[index] = {
          ...block,
          timeSlotId: newTimeSlot.id,
          dayOfWeek: newTimeSlot.dayOfWeek,
          startTime: newTimeSlot.startTime,
          endTime: newTimeSlot.endTime,
          timeSlot: newTimeSlot
        };
      }
    }
    
    return variation;
  }

  private getRandomIndices(length: number, count: number): number[] {
    const indices: number[] = [];
    while (indices.length < count) {
      const index = Math.floor(Math.random() * length);
      if (!indices.includes(index)) {
        indices.push(index);
      }
    }
    return indices;
  }

  private async runOptimizationAlgorithm(
    population: TimetableGeneration[],
    original: ScheduleBlockCandidate[],
    maxGenerations: number
  ): Promise<TimetableGeneration> {
    let currentPopulation = [...population];
    
    for (let generation = 0; generation < maxGenerations; generation++) {
      // Simple hill climbing with random restarts
      const best = currentPopulation[0];
      const neighbors = await this.generateNeighbors(best.schedule, 5);
      
      const evaluatedNeighbors = neighbors.map(schedule => ({
        schedule,
        fitness: this.calculateFitness(schedule),
        hardConstraintViolations: this.countHardConstraintViolations(schedule),
        softConstraintViolations: this.countSoftConstraintViolations(schedule),
        conflicts: this.identifyConflicts(schedule),
        utilization: this.calculateUtilization(schedule, {})
      }));

      currentPopulation = [...currentPopulation, ...evaluatedNeighbors]
        .sort((a, b) => b.fitness - a.fitness)
        .slice(0, population.length);
    }

    return currentPopulation[0];
  }

  private async generateNeighbors(schedule: ScheduleBlockCandidate[], count: number): Promise<ScheduleBlockCandidate[][]> {
    const neighbors: ScheduleBlockCandidate[][] = [];
    
    for (let i = 0; i < count; i++) {
      neighbors.push(await this.createScheduleVariation(schedule));
    }
    
    return neighbors;
  }

  private calculateImprovements(original: ScheduleBlockCandidate[], optimized: ScheduleBlockCandidate[]) {
    const originalConflicts = this.identifyConflicts(original);
    const optimizedConflicts = this.identifyConflicts(optimized);
    
    const originalUtilization = this.calculateRoomUtilization(original);
    const optimizedUtilization = this.calculateRoomUtilization(optimized);
    
    const originalViolations = this.countHardConstraintViolations(original) + this.countSoftConstraintViolations(original);
    const optimizedViolations = this.countHardConstraintViolations(optimized) + this.countSoftConstraintViolations(optimized);

    return {
      conflictsReduced: originalConflicts.length - optimizedConflicts.length,
      utilizationImproved: optimizedUtilization - originalUtilization,
      constraintViolationsReduced: originalViolations - optimizedViolations
    };
  }

  private generateOptimizationRecommendations(improvements: any): string[] {
    const recommendations: string[] = [];
    
    if (improvements.conflictsReduced > 0) {
      recommendations.push(`${improvements.conflictsReduced} scheduling conflicts resolved`);
    }
    
    if (improvements.utilizationImproved > 0.1) {
      recommendations.push(`Room utilization improved by ${(improvements.utilizationImproved * 100).toFixed(1)}%`);
    }
    
    if (improvements.constraintViolationsReduced > 0) {
      recommendations.push(`${improvements.constraintViolationsReduced} constraint violations resolved`);
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Schedule is already well-optimized');
    }
    
    return recommendations;
  }

  private async validateAndFormatResult(
    schedule: TimetableGeneration,
    requirements: ScheduleBlockCandidate[]
  ): Promise<TimetableGeneration> {
    // Additional validation can be added here
    return schedule;
  }

  private initializeConstraints(): void {
    this.constraints = [
      // Hard Constraints
      {
        type: 'HARD',
        name: 'NO_ROOM_CONFLICTS',
        weight: 1.0,
        penalty: 100,
        validator: (block, schedule) => {
          return !schedule.some(other => 
            other !== block &&
            other.roomId === block.roomId && 
            other.timeSlotId === block.timeSlotId
          );
        }
      },
      {
        type: 'HARD',
        name: 'NO_FACULTY_CONFLICTS',
        weight: 1.0,
        penalty: 100,
        validator: (block, schedule) => {
          return !schedule.some(other => 
            other !== block &&
            other.facultyId === block.facultyId && 
            other.timeSlotId === block.timeSlotId
          );
        }
      },
      
      // Soft Constraints
      {
        type: 'SOFT',
        name: 'PREFER_MORNING_CLASSES',
        weight: 0.3,
        penalty: 10,
        validator: (block) => {
          const hour = parseInt(block.startTime.split(':')[0]);
          return hour >= 8 && hour <= 12;
        }
      },
      {
        type: 'SOFT',
        name: 'AVOID_FRIDAY_LATE_CLASSES',
        weight: 0.2,
        penalty: 5,
        validator: (block) => {
          if (block.dayOfWeek === DayOfWeek.FRIDAY) {
            const hour = parseInt(block.startTime.split(':')[0]);
            return hour < 15; // Before 3 PM
          }
          return true;
        }
      },
      {
        type: 'SOFT',
        name: 'ROOM_CAPACITY_APPROPRIATE',
        weight: 0.4,
        penalty: 15,
        validator: (block) => {
          if (block.room && block.section) {
            return block.room.capacity >= (block.section.capacity || 0);
          }
          return true;
        }
      }
    ];
  }
}