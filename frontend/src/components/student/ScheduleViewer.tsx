import React, { useState, useMemo, useCallback } from 'react'
import { motion, AnimatePresence, useMotionValue, PanInfo } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useStudentStore } from '@/stores/studentStore'
import { mockAPI } from '@/lib/queryClient'
import { cn } from '@/lib/utils'

// Time slot configuration
const TIME_SLOTS = [
  '8:00', '8:30', '9:00', '9:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'
]

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const SHORT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

// Types
interface ScheduleEvent {
  id: string
  courseId: string
  courseName: string
  courseCode: string
  instructor: string
  location: string
  startTime: string
  endTime: string
  day: string
  color: string
  type: 'lecture' | 'lab' | 'tutorial' | 'seminar'
}

// Utility functions
const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

const minutesToTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
}

const getTimeSlotIndex = (time: string): number => {
  return TIME_SLOTS.findIndex(slot => slot === time)
}

const getEventPosition = (startTime: string, endTime: string) => {
  const startIndex = getTimeSlotIndex(startTime)
  const endIndex = getTimeSlotIndex(endTime)
  const duration = endIndex - startIndex
  
  return {
    top: startIndex * 60, // 60px per slot
    height: duration * 60,
  }
}

// Course Event Component with Drag Support
interface CourseEventProps {
  event: ScheduleEvent
  onDragEnd: (eventId: string, newDay: string, newStartTime: string) => void
  onEventClick: (event: ScheduleEvent) => void
  isDragging: boolean
  setIsDragging: (dragging: boolean) => void
}

const CourseEvent: React.FC<CourseEventProps> = ({ 
  event, 
  onDragEnd, 
  onEventClick, 
  isDragging,
  setIsDragging 
}) => {
  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)
  const [draggedToDay, setDraggedToDay] = useState<string | null>(null)

  const handleDragStart = () => {
    setIsDragging(true)
  }

  const handleDrag = (_: PointerEvent, info: PanInfo) => {
    // Calculate which day we're hovering over
    const rect = document.querySelector('.schedule-grid')?.getBoundingClientRect()
    if (rect) {
      const dayWidth = rect.width / 5
      const relativeX = info.point.x - rect.left
      const dayIndex = Math.floor(relativeX / dayWidth)
      
      if (dayIndex >= 0 && dayIndex < DAYS.length) {
        setDraggedToDay(DAYS[dayIndex])
      } else {
        setDraggedToDay(null)
      }
    }
  }

  const handleDragEnd = (_: PointerEvent, info: PanInfo) => {
    setIsDragging(false)
    
    if (draggedToDay && draggedToDay !== event.day) {
      // Calculate new time based on Y position
      const rect = document.querySelector('.schedule-grid')?.getBoundingClientRect()
      if (rect) {
        const relativeY = info.point.y - rect.top - 60 // Account for header
        const timeSlotIndex = Math.max(0, Math.min(TIME_SLOTS.length - 1, Math.floor(relativeY / 60)))
        const newStartTime = TIME_SLOTS[timeSlotIndex]
        
        onDragEnd(event.id, draggedToDay, newStartTime)
      }
    }
    
    // Reset position
    dragX.set(0)
    dragY.set(0)
    setDraggedToDay(null)
  }

  const position = getEventPosition(event.startTime, event.endTime)

  return (
    <motion.div
      className={cn(
        'absolute left-1 right-1 rounded-lg p-2 cursor-pointer z-10 overflow-hidden',
        'backdrop-blur-sm border shadow-lg transition-all duration-200',
        isDragging && 'z-50 shadow-2xl scale-105'
      )}
      style={{
        top: position.top,
        height: position.height,
        backgroundColor: event.color + '20',
        borderColor: event.color + '50',
        x: dragX,
        y: dragY,
      }}
      drag
      dragMomentum={false}
      dragElastic={0.1}
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      whileHover={{ scale: 1.02, zIndex: 20 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onEventClick(event)}
      layout
    >
      {/* Course Info */}
      <div className="h-full flex flex-col justify-between text-xs">
        <div>
          <div className="font-bold text-foreground truncate">
            {event.courseCode}
          </div>
          <div className="text-muted-foreground truncate">
            {event.courseName}
          </div>
          <div className="text-muted-foreground">
            📍 {event.location}
          </div>
        </div>
        
        <div className="text-xs text-muted-foreground">
          {event.startTime} - {event.endTime}
        </div>
      </div>

      {/* Drag Indicator */}
      {isDragging && (
        <motion.div
          className="absolute inset-0 border-2 border-dashed border-primary/50 rounded-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />
      )}

      {/* Event Type Badge */}
      <div className={cn(
        'absolute top-1 right-1 px-1 py-0.5 rounded text-xs font-semibold',
        event.type === 'lecture' && 'bg-blue-500/80 text-white',
        event.type === 'lab' && 'bg-green-500/80 text-white',
        event.type === 'tutorial' && 'bg-orange-500/80 text-white',
        event.type === 'seminar' && 'bg-purple-500/80 text-white'
      )}>
        {event.type.charAt(0).toUpperCase()}
      </div>
    </motion.div>
  )
}

// Time Conflict Detection
const hasTimeConflict = (events: ScheduleEvent[], newEvent: ScheduleEvent): boolean => {
  return events.some(event => {
    if (event.id === newEvent.id || event.day !== newEvent.day) return false
    
    const event1Start = timeToMinutes(event.startTime)
    const event1End = timeToMinutes(event.endTime)
    const event2Start = timeToMinutes(newEvent.startTime)
    const event2End = timeToMinutes(newEvent.endTime)
    
    return (event1Start < event2End && event1End > event2Start)
  })
}

// View Mode Selector
interface ViewModeSelectorProps {
  viewMode: 'week' | 'day'
  setViewMode: (mode: 'week' | 'day') => void
}

const ViewModeSelector: React.FC<ViewModeSelectorProps> = ({ viewMode, setViewMode }) => {
  return (
    <div className="relative bg-background/50 backdrop-blur-sm rounded-lg p-1 border border-border/50">
      <motion.div
        className="absolute inset-y-1 bg-primary rounded-md"
        layout
        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        style={{
          left: viewMode === 'week' ? '4px' : '50%',
          right: viewMode === 'week' ? '50%' : '4px',
        }}
      />
      
      <div className="relative flex">
        <button
          className={cn(
            'px-4 py-2 text-sm font-medium rounded transition-colors z-10',
            viewMode === 'week' ? 'text-primary-foreground' : 'text-muted-foreground'
          )}
          onClick={() => setViewMode('week')}
        >
          📅 Week View
        </button>
        <button
          className={cn(
            'px-4 py-2 text-sm font-medium rounded transition-colors z-10',
            viewMode === 'day' ? 'text-primary-foreground' : 'text-muted-foreground'
          )}
          onClick={() => setViewMode('day')}
        >
          📋 Day View
        </button>
      </div>
    </div>
  )
}

// Current Time Indicator
const CurrentTimeIndicator: React.FC = () => {
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const startMinutes = timeToMinutes('8:00')
  const endMinutes = timeToMinutes('20:00')
  
  if (currentMinutes < startMinutes || currentMinutes > endMinutes) {
    return null
  }
  
  const relativeMinutes = currentMinutes - startMinutes
  const position = (relativeMinutes / 30) * 60 // 30 minutes per slot, 60px per slot
  
  return (
    <motion.div
      className="absolute left-0 right-0 z-30 pointer-events-none"
      style={{ top: position }}
      initial={{ opacity: 0, scaleX: 0 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={{ duration: 1, type: "spring", bounce: 0.3 }}
    >
      <div className="flex items-center">
        <div className="w-3 h-3 bg-red-500 rounded-full shadow-lg" />
        <div className="flex-1 h-0.5 bg-red-500" />
        <div className="text-xs text-red-500 font-semibold bg-red-50 px-2 py-1 rounded ml-2">
          {minutesToTime(currentMinutes)}
        </div>
      </div>
    </motion.div>
  )
}

// Event Detail Modal
interface EventDetailModalProps {
  event: ScheduleEvent | null
  isOpen: boolean
  onClose: () => void
  onDelete: (eventId: string) => void
}

const EventDetailModal: React.FC<EventDetailModalProps> = ({ 
  event, 
  isOpen, 
  onClose, 
  onDelete 
}) => {
  if (!event) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", bounce: 0.3 }}
          >
            <div className="bg-background rounded-2xl p-6 max-w-md w-full shadow-2xl border">
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-1">
                    {event.courseCode}
                  </h3>
                  <p className="text-muted-foreground">{event.courseName}</p>
                </div>
                <button
                  onClick={onClose}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1"
                >
                  ✕
                </button>
              </div>

              {/* Event Details */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Day</div>
                    <div className="font-semibold">{event.day}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Type</div>
                    <div className={cn(
                      'inline-block px-2 py-1 rounded text-sm font-semibold',
                      event.type === 'lecture' && 'bg-blue-500/80 text-white',
                      event.type === 'lab' && 'bg-green-500/80 text-white',
                      event.type === 'tutorial' && 'bg-orange-500/80 text-white',
                      event.type === 'seminar' && 'bg-purple-500/80 text-white'
                    )}>
                      {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground mb-1">Time</div>
                  <div className="font-semibold text-lg">
                    {event.startTime} - {event.endTime}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground mb-1">Location</div>
                  <div className="font-semibold">📍 {event.location}</div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground mb-1">Instructor</div>
                  <div className="font-semibold">👨‍🏫 {event.instructor}</div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-6">
                <motion.button
                  className="flex-1 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg font-semibold transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onDelete(event.id)
                    onClose()
                  }}
                >
                  🗑️ Remove
                </motion.button>
                <motion.button
                  className="flex-1 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                >
                  ✓ Done
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// Main Schedule Viewer Component
export const ScheduleViewer: React.FC = () => {
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week')
  const [selectedDay, setSelectedDay] = useState<string>('Monday')
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  
  const { addNotification } = useStudentStore()
  const queryClient = useQueryClient()

  // Queries
  const { data: schedule = [], isLoading } = useQuery({
    queryKey: ['schedule'],
    queryFn: mockAPI.getSchedule,
  })

  // Mutations
  const updateScheduleMutation = useMutation({
    mutationFn: mockAPI.updateSchedule,
    onSuccess: () => {
      addNotification({
        type: 'success',
        title: 'Schedule Updated',
        message: 'Your schedule has been updated successfully.',
        timestamp: new Date().toISOString(),
        read: false,
      })
      queryClient.invalidateQueries({ queryKey: ['schedule'] })
    },
    onError: () => {
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'There was an error updating your schedule.',
        timestamp: new Date().toISOString(),
        read: false,
      })
    },
  })

  const deleteEventMutation = useMutation({
    mutationFn: mockAPI.deleteScheduleEvent,
    onSuccess: () => {
      addNotification({
        type: 'success',
        title: 'Event Removed',
        message: 'The event has been removed from your schedule.',
        timestamp: new Date().toISOString(),
        read: false,
      })
      queryClient.invalidateQueries({ queryKey: ['schedule'] })
    },
  })

  // Event handlers
  const handleDragEnd = useCallback((eventId: string, newDay: string, newStartTime: string) => {
    const event = (schedule as ScheduleEvent[]).find((e: ScheduleEvent) => e.id === eventId)
    if (!event) return

    // Calculate new end time
    const startMinutes = timeToMinutes(event.startTime)
    const endMinutes = timeToMinutes(event.endTime)
    const duration = endMinutes - startMinutes
    const newEndMinutes = timeToMinutes(newStartTime) + duration
    const newEndTime = minutesToTime(newEndMinutes)

    // Create updated event
    const updatedEvent = {
      ...event,
      day: newDay,
      startTime: newStartTime,
      endTime: newEndTime,
    }

    // Check for conflicts
    if (hasTimeConflict(schedule as ScheduleEvent[], updatedEvent)) {
      addNotification({
        type: 'error',
        title: 'Schedule Conflict',
        message: 'This time slot conflicts with another event.',
        timestamp: new Date().toISOString(),
        read: false,
      })
      return
    }

    updateScheduleMutation.mutate(updatedEvent)
  }, [schedule, updateScheduleMutation, addNotification])

  const handleEventClick = (event: ScheduleEvent) => {
    setSelectedEvent(event)
    setIsModalOpen(true)
  }

  const handleDeleteEvent = (eventId: string) => {
    deleteEventMutation.mutate(eventId)
  }

  // Filter schedule based on view mode
  const filteredSchedule = useMemo(() => {
    if (viewMode === 'day') {
      return (schedule as ScheduleEvent[]).filter((event: ScheduleEvent) => event.day === selectedDay)
    }
    return schedule as ScheduleEvent[]
  }, [schedule, viewMode, selectedDay])

  // Calculate schedule statistics
  const scheduleStats = useMemo(() => {
    const scheduleEvents = schedule as ScheduleEvent[]
    const totalHours = scheduleEvents.reduce((total: number, event: ScheduleEvent) => {
      const startMinutes = timeToMinutes(event.startTime)
      const endMinutes = timeToMinutes(event.endTime)
      return total + (endMinutes - startMinutes) / 60
    }, 0)

    const busyDays = new Set(scheduleEvents.map((event: ScheduleEvent) => event.day)).size
    const totalClasses = scheduleEvents.length

    return { totalHours, busyDays, totalClasses }
  }, [schedule])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="w-16 h-16 mx-auto mb-4 relative">
            <div className="w-full h-full border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <div className="absolute inset-2 border-4 border-secondary/30 border-b-secondary rounded-full animate-spin" 
                 style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          </div>
          <h2 className="text-xl font-semibold text-foreground">Loading schedule...</h2>
          <p className="text-muted-foreground">Organizing your time</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent mb-4">
            Schedule Viewer 📅
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Manage your time with our interactive schedule planner
          </p>
        </motion.div>

        {/* Controls */}
        <motion.div
          className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <ViewModeSelector viewMode={viewMode} setViewMode={setViewMode} />
          
          {/* Day Selector for Day View */}
          {viewMode === 'day' && (
            <div className="flex gap-2">
              {DAYS.map((day) => (
                <motion.button
                  key={day}
                  className={cn(
                    'px-4 py-2 rounded-lg font-medium transition-all',
                    selectedDay === day
                      ? 'bg-primary text-primary-foreground shadow-lg'
                      : 'bg-background/50 text-muted-foreground hover:bg-background/80'
                  )}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedDay(day)}
                >
                  {day}
                </motion.button>
              ))}
            </div>
          )}

          {/* Schedule Stats */}
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              📊 {scheduleStats.totalHours.toFixed(1)}h/week
            </div>
            <div className="flex items-center gap-1">
              📅 {scheduleStats.busyDays}/5 days
            </div>
            <div className="flex items-center gap-1">
              🎓 {scheduleStats.totalClasses} classes
            </div>
          </div>
        </motion.div>

        {/* Schedule Grid */}
        <motion.div
          className="bg-background/50 backdrop-blur-sm rounded-2xl border border-border/50 overflow-hidden shadow-xl"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {/* Grid Header */}
          <div className="grid grid-cols-6 bg-muted/50 border-b border-border/50">
            <div className="p-4 text-sm font-semibold text-muted-foreground">
              Time
            </div>
            {(viewMode === 'week' ? SHORT_DAYS : [selectedDay.slice(0, 3)]).map((day) => (
              <div key={day} className="p-4 text-center">
                <div className="text-sm font-semibold text-foreground">{day}</div>
                <div className="text-xs text-muted-foreground">
                  {filteredSchedule.filter((event: ScheduleEvent) => 
                    event.day.startsWith(day)
                  ).length} classes
                </div>
              </div>
            ))}
          </div>

          {/* Schedule Grid Body */}
          <div className="relative schedule-grid">
            <div className="grid grid-cols-6">
              {/* Time Column */}
              <div className="border-r border-border/20">
                {TIME_SLOTS.map((time, index) => (
                  <div
                    key={time}
                    className={cn(
                      'h-15 px-4 py-2 text-xs text-muted-foreground border-b border-border/10',
                      index % 2 === 0 && 'bg-muted/20'
                    )}
                  >
                    {time}
                  </div>
                ))}
              </div>

              {/* Day Columns */}
              {(viewMode === 'week' ? DAYS : [selectedDay]).map((day) => (
                <div key={day} className="relative border-r border-border/20 last:border-r-0">
                  {/* Time Slots Background */}
                  {TIME_SLOTS.map((time, index) => (
                    <div
                      key={time}
                      className={cn(
                        'h-15 border-b border-border/10',
                        index % 2 === 0 && 'bg-muted/10'
                      )}
                    />
                  ))}

                  {/* Events */}
                  <div className="absolute inset-0">
                    <AnimatePresence>
                      {filteredSchedule
                        .filter((event: ScheduleEvent) => event.day === day)
                        .map((event: ScheduleEvent) => (
                          <CourseEvent
                            key={event.id}
                            event={event}
                            onDragEnd={handleDragEnd}
                            onEventClick={handleEventClick}
                            isDragging={isDragging}
                            setIsDragging={setIsDragging}
                          />
                        ))}
                    </AnimatePresence>
                  </div>
                </div>
              ))}
            </div>

            {/* Current Time Indicator */}
            <CurrentTimeIndicator />
          </div>
        </motion.div>

        {/* Help Text */}
        <motion.div
          className="text-center mt-6 text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          💡 Drag and drop events to reschedule them. Click on events for more details.
        </motion.div>
      </div>

      {/* Event Detail Modal */}
      <EventDetailModal
        event={selectedEvent}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onDelete={handleDeleteEvent}
      />
    </div>
  )
}