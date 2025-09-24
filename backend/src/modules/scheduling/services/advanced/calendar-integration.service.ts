import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../../config/prisma.service';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDateTime: Date;
  endDateTime: Date;
  location?: string;
  attendees?: string[];
  recurringPattern?: {
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    interval: number;
    endDate?: Date;
    daysOfWeek?: number[]; // 0 = Sunday, 1 = Monday, etc.
  };
  metadata?: {
    scheduleBlockId: string;
    courseCode: string;
    sectionCode: string;
    facultyId: string;
    roomId: string;
  };
}

export interface CalendarIntegrationConfig {
  provider: 'GOOGLE' | 'OUTLOOK' | 'ICAL' | 'INTERNAL';
  syncEnabled: boolean;
  autoCreateEvents: boolean;
  notifyAttendees: boolean;
  includeStudents: boolean;
  includeFaculty: boolean;
  includeAdmins: boolean;
}

export interface SyncResult {
  success: boolean;
  eventsCreated: number;
  eventsUpdated: number;
  eventsDeleted: number;
  errors: string[];
  syncDuration: number;
}

@Injectable()
export class CalendarIntegrationService {
  private readonly logger = new Logger(CalendarIntegrationService.name);

  constructor(private readonly prisma: PrismaService) {}

  async syncScheduleToCalendar(
    semesterId: string,
    config: CalendarIntegrationConfig
  ): Promise<SyncResult> {
    const startTime = Date.now();
    const result: SyncResult = {
      success: true,
      eventsCreated: 0,
      eventsUpdated: 0,
      eventsDeleted: 0,
      errors: [],
      syncDuration: 0
    };

    try {
      this.logger.log(`Starting calendar sync for semester ${semesterId} with provider ${config.provider}`);

      // Get all schedule blocks for the semester
      const scheduleBlocks = await this.getScheduleBlocks(semesterId);
      
      // Convert schedule blocks to calendar events
      const calendarEvents = await this.convertScheduleToCalendarEvents(scheduleBlocks, config);

      // Sync with the calendar provider
      switch (config.provider) {
        case 'GOOGLE':
          await this.syncWithGoogleCalendar(calendarEvents, config, result);
          break;
        case 'OUTLOOK':
          await this.syncWithOutlookCalendar(calendarEvents, config, result);
          break;
        case 'ICAL':
          await this.generateICalFile(calendarEvents, semesterId);
          result.eventsCreated = calendarEvents.length;
          break;
        case 'INTERNAL':
          await this.syncWithInternalCalendar(calendarEvents, result);
          break;
        default:
          throw new Error(`Unsupported calendar provider: ${config.provider}`);
      }

      result.syncDuration = Date.now() - startTime;
      this.logger.log(`Calendar sync completed successfully in ${result.syncDuration}ms`);

    } catch (error) {
      result.success = false;
      result.errors.push(error.message);
      result.syncDuration = Date.now() - startTime;
      this.logger.error(`Calendar sync failed: ${error.message}`, error.stack);
    }

    return result;
  }

  async generateScheduleICalendar(semesterId: string, options?: {
    includeConflicts?: boolean;
    filterByFaculty?: string;
    filterByRoom?: string;
  }): Promise<string> {
    try {
      this.logger.log(`Generating iCalendar for semester ${semesterId}`);

      const scheduleBlocks = await this.getScheduleBlocks(semesterId, options);
      const icalContent = this.createICalContent(scheduleBlocks);

      this.logger.log(`Generated iCalendar with ${scheduleBlocks.length} events`);
      return icalContent;

    } catch (error) {
      this.logger.error(`Error generating iCalendar: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getCalendarFeed(userId: string, format: 'ICAL' | 'JSON' = 'ICAL'): Promise<string> {
    try {
      this.logger.log(`Generating calendar feed for user ${userId} in ${format} format`);

      // Get user's schedule blocks (as faculty, student, or admin)
      const userSchedule = await this.getUserSchedule(userId);
      
      if (format === 'ICAL') {
        return this.createICalContent(userSchedule);
      } else {
        return JSON.stringify(userSchedule.map(block => this.convertToCalendarEvent(block)));
      }

    } catch (error) {
      this.logger.error(`Error generating calendar feed: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async getScheduleBlocks(semesterId: string, options?: any): Promise<any[]> {
    const where: any = {
      semesterId,
      status: { not: 'CANCELLED' }
    };

    if (options?.filterByFaculty) {
      where.facultyId = options.filterByFaculty;
    }

    if (options?.filterByRoom) {
      where.roomId = options.filterByRoom;
    }

    return await this.prisma.scheduleBlock.findMany({
      where,
      include: {
        course: { select: { code: true, name: true, creditHours: true } },
        section: { 
          select: { 
            sectionCode: true, 
            capacity: true,
            enrollments: {
              where: { status: 'ENROLLED' },
              include: {
                student: {
                  select: {
                    user: {
                      select: {
                        email: true,
                        profile: { select: { firstName: true, lastName: true } }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        faculty: {
          select: {
            user: {
              select: {
                email: true,
                profile: { select: { firstName: true, lastName: true } }
              }
            }
          }
        },
        room: { select: { building: true, roomNumber: true, capacity: true } },
        timeSlot: { select: { dayOfWeek: true, startTime: true, endTime: true } },
        semester: { select: { startDate: true, endDate: true } }
      },
      orderBy: [
        { timeSlot: { dayOfWeek: 'asc' } },
        { timeSlot: { startTime: 'asc' } }
      ]
    });
  }

  private async getUserSchedule(userId: string): Promise<any[]> {
    // Check if user is faculty
    const faculty = await this.prisma.faculty.findFirst({
      where: { userId },
      select: { id: true }
    });

    if (faculty) {
      return await this.prisma.scheduleBlock.findMany({
        where: {
          facultyId: faculty.id,
          status: { not: 'CANCELLED' }
        },
        include: {
          course: { select: { code: true, name: true } },
          section: { select: { sectionCode: true } },
          room: { select: { building: true, roomNumber: true } },
          timeSlot: { select: { dayOfWeek: true, startTime: true, endTime: true } },
          semester: { select: { startDate: true, endDate: true } }
        }
      });
    }

    // Check if user is student
    const student = await this.prisma.student.findFirst({
      where: { userId },
      select: { id: true }
    });

    if (student) {
      return await this.prisma.scheduleBlock.findMany({
        where: {
          section: {
            enrollments: {
              some: {
                studentId: student.id,
                status: 'ENROLLED'
              }
            }
          },
          status: { not: 'CANCELLED' }
        },
        include: {
          course: { select: { code: true, name: true } },
          section: { select: { sectionCode: true } },
          faculty: {
            select: {
              user: {
                select: {
                  profile: { select: { firstName: true, lastName: true } }
                }
              }
            }
          },
          room: { select: { building: true, roomNumber: true } },
          timeSlot: { select: { dayOfWeek: true, startTime: true, endTime: true } },
          semester: { select: { startDate: true, endDate: true } }
        }
      });
    }

    // Default: return empty array
    return [];
  }

  private async convertScheduleToCalendarEvents(
    scheduleBlocks: any[],
    config: CalendarIntegrationConfig
  ): Promise<CalendarEvent[]> {
    const events: CalendarEvent[] = [];

    for (const block of scheduleBlocks) {
      const event = this.convertToCalendarEvent(block);
      
      // Add attendees based on config
      if (config.includeStudents || config.includeFaculty || config.includeAdmins) {
        event.attendees = await this.getEventAttendees(block, config);
      }

      events.push(event);
    }

    return events;
  }

  private convertToCalendarEvent(block: any): CalendarEvent {
    const startDate = this.calculateEventDateTime(block);
    const endDate = new Date(startDate.getTime() + (3 * 60 * 60 * 1000)); // Default 3 hours

    return {
      id: block.id,
      title: `${block.course.code} ${block.section.sectionCode} - ${block.course.name}`,
      description: this.createEventDescription(block),
      startDateTime: startDate,
      endDateTime: endDate,
      location: `${block.room.building} ${block.room.roomNumber}`,
      recurringPattern: this.createRecurringPattern(block),
      metadata: {
        scheduleBlockId: block.id,
        courseCode: block.course.code,
        sectionCode: block.section.sectionCode,
        facultyId: block.facultyId,
        roomId: block.roomId
      }
    };
  }

  private calculateEventDateTime(block: any): Date {
    const semester = block.semester;
    const timeSlot = block.timeSlot;
    
    // Find the first occurrence of the day in the semester
    const startDate = new Date(semester.startDate);
    const dayOfWeek = this.getDayOfWeekNumber(timeSlot.dayOfWeek);
    
    // Calculate days to add to get to the first occurrence
    const daysToAdd = (dayOfWeek - startDate.getDay() + 7) % 7;
    const firstOccurrence = new Date(startDate);
    firstOccurrence.setDate(startDate.getDate() + daysToAdd);
    
    // Set the time
    const [hours, minutes] = timeSlot.startTime.split(':').map(Number);
    firstOccurrence.setHours(hours, minutes, 0, 0);
    
    return firstOccurrence;
  }

  private createRecurringPattern(block: any): CalendarEvent['recurringPattern'] {
    return {
      frequency: 'WEEKLY',
      interval: 1,
      endDate: new Date(block.semester.endDate),
      daysOfWeek: [this.getDayOfWeekNumber(block.timeSlot.dayOfWeek)]
    };
  }

  private getDayOfWeekNumber(dayName: string): number {
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    return days.indexOf(dayName.toUpperCase());
  }

  private createEventDescription(block: any): string {
    let description = `Course: ${block.course.code} - ${block.course.name}\n`;
    description += `Section: ${block.section.sectionCode}\n`;
    description += `Faculty: ${block.faculty?.user?.profile?.firstName} ${block.faculty?.user?.profile?.lastName}\n`;
    description += `Room: ${block.room.building} ${block.room.roomNumber}\n`;
    description += `Time: ${block.timeSlot.dayOfWeek} ${block.timeSlot.startTime} - ${block.timeSlot.endTime}\n`;
    
    if (block.notes) {
      description += `\nNotes: ${block.notes}`;
    }
    
    return description;
  }

  private async getEventAttendees(block: any, config: CalendarIntegrationConfig): Promise<string[]> {
    const attendees: string[] = [];

    // Add faculty
    if (config.includeFaculty && block.faculty?.user?.email) {
      attendees.push(block.faculty.user.email);
    }

    // Add students
    if (config.includeStudents && block.section?.enrollments) {
      const studentEmails = block.section.enrollments
        .map((enrollment: any) => enrollment.student?.user?.email)
        .filter((email: string) => email);
      attendees.push(...studentEmails);
    }

    // Add administrators if needed
    if (config.includeAdmins) {
      const admins = await this.prisma.user.findMany({
        where: {
          userRoles: {
            some: {
              role: { name: { in: ['ADMIN', 'REGISTRAR'] } }
            }
          }
        },
        select: { email: true }
      });
      attendees.push(...admins.map(admin => admin.email));
    }

    return [...new Set(attendees)]; // Remove duplicates
  }

  private createICalContent(scheduleBlocks: any[]): string {
    let ical = 'BEGIN:VCALENDAR\n';
    ical += 'VERSION:2.0\n';
    ical += 'PRODID:-//University Management System//Class Schedule//EN\n';
    ical += 'CALSCALE:GREGORIAN\n';
    ical += 'METHOD:PUBLISH\n';

    for (const block of scheduleBlocks) {
      const event = this.convertToCalendarEvent(block);
      ical += this.createICalEvent(event);
    }

    ical += 'END:VCALENDAR\n';
    return ical;
  }

  private createICalEvent(event: CalendarEvent): string {
    const formatDateTime = (date: Date): string => {
      return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    };

    let icalEvent = 'BEGIN:VEVENT\n';
    icalEvent += `UID:${event.id}@university.edu\n`;
    icalEvent += `DTSTART:${formatDateTime(event.startDateTime)}\n`;
    icalEvent += `DTEND:${formatDateTime(event.endDateTime)}\n`;
    icalEvent += `SUMMARY:${event.title}\n`;
    
    if (event.description) {
      icalEvent += `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}\n`;
    }
    
    if (event.location) {
      icalEvent += `LOCATION:${event.location}\n`;
    }

    // Add recurring pattern if present
    if (event.recurringPattern) {
      const rrule = this.createRRule(event.recurringPattern);
      icalEvent += `RRULE:${rrule}\n`;
    }

    icalEvent += `CREATED:${formatDateTime(new Date())}\n`;
    icalEvent += `LAST-MODIFIED:${formatDateTime(new Date())}\n`;
    icalEvent += 'END:VEVENT\n';

    return icalEvent;
  }

  private createRRule(pattern: CalendarEvent['recurringPattern']): string {
    if (!pattern) return '';

    let rrule = `FREQ=${pattern.frequency}`;
    
    if (pattern.interval > 1) {
      rrule += `;INTERVAL=${pattern.interval}`;
    }
    
    if (pattern.endDate) {
      const endDate = pattern.endDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '').replace('T', 'T').split('T')[0];
      rrule += `;UNTIL=${endDate}T235959Z`;
    }
    
    if (pattern.daysOfWeek && pattern.daysOfWeek.length > 0) {
      const days = pattern.daysOfWeek.map(day => {
        const dayNames = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
        return dayNames[day];
      }).join(',');
      rrule += `;BYDAY=${days}`;
    }

    return rrule;
  }

  private async syncWithGoogleCalendar(
    events: CalendarEvent[],
    config: CalendarIntegrationConfig,
    result: SyncResult
  ): Promise<void> {
    // In a real implementation, you would integrate with Google Calendar API
    this.logger.log(`Would sync ${events.length} events with Google Calendar`);
    result.eventsCreated = events.length;
  }

  private async syncWithOutlookCalendar(
    events: CalendarEvent[],
    config: CalendarIntegrationConfig,
    result: SyncResult
  ): Promise<void> {
    // In a real implementation, you would integrate with Microsoft Graph API
    this.logger.log(`Would sync ${events.length} events with Outlook Calendar`);
    result.eventsCreated = events.length;
  }

  private async generateICalFile(events: CalendarEvent[], semesterId: string): Promise<void> {
    const icalContent = events.map(event => this.createICalEvent(event)).join('');
    // In a real implementation, you would save this to a file or return it
    this.logger.log(`Generated iCal file for semester ${semesterId} with ${events.length} events`);
  }

  private async syncWithInternalCalendar(events: CalendarEvent[], result: SyncResult): Promise<void> {
    // Store events in internal calendar system
    // In a real implementation, you would have a calendar_events table
    this.logger.log(`Would store ${events.length} events in internal calendar`);
    result.eventsCreated = events.length;
  }
}