import React, { useState, useMemo, useRef } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useStudentStore } from '@/stores/studentStore'
import { mockAPI } from '@/lib/queryClient'
import { fetchCourses } from '@/api/courses'
import { cn } from '@/lib/utils'

// Course Card Component with Magnetic Hover Effect
interface CourseCardProps {
  course: any
  onEnroll: (courseId: string) => void
  onDrop: (courseId: string) => void
  isEnrolling?: boolean
  isDropping?: boolean
  reducedMotion?: boolean
}

const CourseCard: React.FC<CourseCardProps> = ({ 
  course, 
  onEnroll, 
  onDrop, 
  isEnrolling, 
  isDropping,
  reducedMotion = false
}) => {
  const cardRef = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springX = useSpring(mouseX, { damping: 20, stiffness: 300 })
  const springY = useSpring(mouseY, { damping: 20, stiffness: 300 })

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return
    
    const rect = cardRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    
    const distanceX = e.clientX - centerX
    const distanceY = e.clientY - centerY
    
    // Magnetic effect - stronger closer to center
    const magnetStrength = 0.15
    mouseX.set(distanceX * magnetStrength)
    mouseY.set(distanceY * magnetStrength)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  const enrollmentPercentage = (course.enrolled_count / course.capacity) * 100
  const difficultyColor = course.difficulty <= 2 ? 'green' : course.difficulty <= 3.5 ? 'yellow' : 'red'
  
  return (
    <motion.div
      ref={cardRef}
      className="relative group cursor-pointer"
      onMouseMove={reducedMotion ? undefined : handleMouseMove}
      onMouseLeave={reducedMotion ? undefined : handleMouseLeave}
      style={reducedMotion ? undefined : { x: springX, y: springY }}
      whileHover={reducedMotion ? undefined : { scale: 1.02 }}
      whileTap={reducedMotion ? undefined : { scale: 0.98 }}
      layout={!reducedMotion}
    >
      {/* Card Background with Glass Effect */}
      <div className={cn(
        'relative p-6 rounded-2xl backdrop-blur-xl border overflow-hidden',
        'bg-gradient-to-br from-background/80 to-background/40',
        'border-border/20 shadow-xl transition-all duration-500',
        'group-hover:border-primary/30 group-hover:shadow-2xl',
        course.enrolled && 'ring-2 ring-green-500/50',
        course.waitlisted && 'ring-2 ring-yellow-500/50'
      )}>
        {/* Course Image */}
        <div className="relative mb-4 overflow-hidden rounded-lg">
          <motion.img
            src={course.image}
            alt={course.name}
            className="w-full h-32 object-cover"
            whileHover={reducedMotion ? undefined : { scale: 1.1 }}
            transition={reducedMotion ? undefined : { duration: 0.4 }}
          />
          
          {/* Overlay with Course Code */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-2 left-2">
            <span className="text-white font-bold text-sm bg-black/40 px-2 py-1 rounded">
              {course.code}
            </span>
          </div>
          
          {/* Status Badge */}
          {course.enrolled && (
            <motion.div
              className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold"
              initial={reducedMotion ? false : { scale: 0, rotate: -180 }}
              animate={reducedMotion ? false : { scale: 1, rotate: 0 }}
              transition={reducedMotion ? undefined : { type: "spring", bounce: 0.6 }}
            >
              ✓ Enrolled
            </motion.div>
          )}
          
          {course.waitlisted && (
            <motion.div
              className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-semibold"
              initial={reducedMotion ? false : { scale: 0, rotate: -180 }}
              animate={reducedMotion ? false : { scale: 1, rotate: 0 }}
              transition={reducedMotion ? undefined : { type: "spring", bounce: 0.6 }}
            >
              ⏳ Waitlisted
            </motion.div>
          )}
        </div>

        {/* Course Info */}
        <div className="space-y-3">
          <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">
            {course.name}
          </h3>
          
          <p className="text-muted-foreground text-sm leading-relaxed">
            {course.description}
          </p>
          
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1">
              👨‍🏫 {course.instructor}
            </span>
            <span className="flex items-center gap-1">
              📚 {course.credits} credits
            </span>
          </div>

          {/* Schedule */}
          <div className="text-sm text-muted-foreground">
            <div className="flex items-center gap-1 mb-1">
              📅 {course.schedule.days.join(', ')}
            </div>
            <div className="flex items-center gap-1">
              🕐 {course.schedule.startTime} - {course.schedule.endTime}
            </div>
            <div className="flex items-center gap-1">
              📍 {course.schedule.location}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border/20">
            {/* Rating */}
            <div className="text-center">
              <div className="text-sm font-semibold text-primary">
                ⭐ {course.rating}
              </div>
              <div className="text-xs text-muted-foreground">Rating</div>
            </div>
            
            {/* Difficulty */}
            <div className="text-center">
              <div className={cn(
                "text-sm font-semibold",
                difficultyColor === 'green' && 'text-green-500',
                difficultyColor === 'yellow' && 'text-yellow-500',
                difficultyColor === 'red' && 'text-red-500'
              )}>
                🎯 {course.difficulty}
              </div>
              <div className="text-xs text-muted-foreground">Difficulty</div>
            </div>
            
            {/* Enrollment */}
            <div className="text-center">
              <div className="text-sm font-semibold text-blue-500">
                👥 {course.enrolled_count}/{course.capacity}
              </div>
              <div className="text-xs text-muted-foreground">Enrolled</div>
            </div>
          </div>

          {/* Enrollment Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Enrollment</span>
              <span>{Math.round(enrollmentPercentage)}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
              <motion.div
                className={cn(
                  "h-full rounded-full transition-all duration-1000",
                  enrollmentPercentage < 70 ? 'bg-green-500' : 
                  enrollmentPercentage < 90 ? 'bg-yellow-500' : 'bg-red-500'
                )}
                initial={reducedMotion ? false : { width: 0 }}
                animate={reducedMotion ? { width: `${enrollmentPercentage}%` } : { width: `${enrollmentPercentage}%` }}
                transition={reducedMotion ? { duration: 0 } : { duration: 1.5, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Prerequisites */}
          {course.prerequisites.length > 0 && (
            <div className="space-y-1">
              <div className="text-xs text-muted-foreground">Prerequisites:</div>
              <div className="flex flex-wrap gap-1">
                {course.prerequisites.map((prereq: string, index: number) => (
                  <span
                    key={index}
                    className="text-xs bg-muted px-2 py-1 rounded"
                  >
                    {prereq}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
          <motion.div className="pt-4">
            {course.enrolled ? (
              <motion.button
                className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg font-semibold transition-all disabled:opacity-50"
                whileHover={reducedMotion ? undefined : { scale: 1.02 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                onClick={() => onDrop(course.id)}
                disabled={isDropping}
              >
                {isDropping ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                    Dropping...
                  </div>
                ) : (
                  'Drop Course'
                )}
              </motion.button>
            ) : course.waitlisted ? (
              <motion.button
                className="w-full py-3 bg-yellow-500/10 text-yellow-600 rounded-lg font-semibold cursor-not-allowed"
                disabled
              >
                On Waitlist
              </motion.button>
            ) : enrollmentPercentage >= 100 ? (
              <motion.button
                className="w-full py-3 bg-muted text-muted-foreground rounded-lg font-semibold cursor-not-allowed"
                disabled
              >
                Course Full
              </motion.button>
            ) : (
              <motion.button
                className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-all magnetic-button disabled:opacity-50"
                whileHover={reducedMotion ? undefined : { scale: 1.02 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                onClick={() => onEnroll(course.id)}
                disabled={isEnrolling}
              >
                {isEnrolling ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Enrolling...
                  </div>
                ) : (
                  'Enroll Now'
                )}
              </motion.button>
            )}
          </motion.div>
        </div>

        {/* Hover Glow Effect */}
        {!reducedMotion && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          />
        )}
      </div>
    </motion.div>
  )
}

// Filter Chip Component
interface FilterChipProps {
  label: string
  active: boolean
  onClick: () => void
  count?: number
}

const FilterChip: React.FC<FilterChipProps & { reducedMotion?: boolean }> = ({ label, active, onClick, count, reducedMotion }) => {
  return (
    <motion.button
      className={cn(
        'px-4 py-2 rounded-full font-medium text-sm transition-all',
        'border backdrop-blur-sm relative overflow-hidden',
        active 
          ? 'bg-primary text-primary-foreground border-primary/50 shadow-lg' 
          : 'bg-background/50 text-foreground border-border/50 hover:border-primary/30'
      )}
      whileHover={reducedMotion ? undefined : { scale: 1.05 }}
      whileTap={reducedMotion ? undefined : { scale: 0.95 }}
      onClick={onClick}
    >
      <span className="relative z-10">
        {label} {count !== undefined && `(${count})`}
      </span>
      {active && !reducedMotion && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20"
          layoutId="activeFilter"
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        />
      )}
    </motion.button>
  )
}

// Main Course Catalog Component
export const CourseCatalog: React.FC<{ reducedMotion?: boolean }> = ({ reducedMotion = false }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('all')
  const [sortBy, setSortBy] = useState<'name' | 'rating' | 'difficulty' | 'enrollment'>('name')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  
  const { enrollInCourse, dropCourse, addNotification } = useStudentStore()
  const queryClient = useQueryClient()

  // Queries
  const { data: courses = [], isLoading, error } = useQuery({
    queryKey: ['courses', 'live'],
    queryFn: fetchCourses,
  })

  // Mutations
  const enrollMutation = useMutation({
    mutationFn: mockAPI.enrollInCourse,
    onSuccess: (_, courseId) => {
      enrollInCourse(courseId)
      addNotification({
        type: 'success',
        title: 'Enrollment Successful!',
        message: 'You have been enrolled in the course.',
        timestamp: new Date().toISOString(),
        read: false,
      })
      queryClient.invalidateQueries({ queryKey: ['courses'] })
    },
    onError: () => {
      addNotification({
        type: 'error',
        title: 'Enrollment Failed',
        message: 'There was an error enrolling in the course.',
        timestamp: new Date().toISOString(),
        read: false,
      })
    },
  })

  const dropMutation = useMutation({
    mutationFn: mockAPI.dropCourse,
    onSuccess: (_, courseId) => {
      dropCourse(courseId)
      addNotification({
        type: 'success',
        title: 'Course Dropped',
        message: 'You have been dropped from the course.',
        timestamp: new Date().toISOString(),
        read: false,
      })
      queryClient.invalidateQueries({ queryKey: ['courses'] })
    },
  })

  // Filter and sort courses
  const filteredAndSortedCourses = useMemo(() => {
    let filtered = courses.filter((course: any) => {
      const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.instructor.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesDepartment = selectedDepartment === 'all' || 
                               course.code.split(' ')[0].toLowerCase() === selectedDepartment.toLowerCase()
      
      return matchesSearch && matchesDepartment
    })

    // Sort courses
    filtered.sort((a: any, b: any) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating
        case 'difficulty':
          return a.difficulty - b.difficulty
        case 'enrollment':
          return (a.enrolled_count / a.capacity) - (b.enrolled_count / b.capacity)
        default:
          return a.name.localeCompare(b.name)
      }
    })

    return filtered
  }, [courses, searchTerm, selectedDepartment, sortBy])

  // Get department counts
  const departmentCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    courses.forEach((course: any) => {
      const dept = course.code.split(' ')[0]
      counts[dept] = (counts[dept] || 0) + 1
    })
    return counts
  }, [courses])

  const departments = ['all', ...Object.keys(departmentCounts)]

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="text-center space-y-2">
          <div className="text-5xl mb-2">⚠️</div>
          <h2 className="text-xl font-semibold text-foreground">Couldn’t load courses</h2>
          <p className="text-muted-foreground">Please check your network or try again later.</p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <motion.div
          className="text-center"
          initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }}
          animate={reducedMotion ? false : { opacity: 1, scale: 1 }}
          transition={reducedMotion ? undefined : { duration: 0.6 }}
        >
          <div className="w-16 h-16 mx-auto mb-4 relative">
            <div className="w-full h-full border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            {!reducedMotion && (
              <div className="absolute inset-2 border-4 border-secondary/30 border-b-secondary rounded-full animate-spin" 
                   style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
            )}
          </div>
          <h2 className="text-xl font-semibold text-foreground">Loading courses...</h2>
          <p className="text-muted-foreground">Finding the perfect classes for you</p>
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
          initial={reducedMotion ? false : { opacity: 0, y: -30 }}
          animate={reducedMotion ? false : { opacity: 1, y: 0 }}
          transition={reducedMotion ? undefined : { duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent mb-4">
            Course Catalog 📚
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover amazing courses and build your perfect academic journey
          </p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          className="mb-8 space-y-6 sticky top-0 z-20 backdrop-blur supports-[backdrop-filter]:bg-background/70 bg-background/90 rounded-b-xl pt-4"
          initial={reducedMotion ? false : { opacity: 0, y: 30 }}
          animate={reducedMotion ? false : { opacity: 1, y: 0 }}
          transition={reducedMotion ? undefined : { duration: 0.6, delay: 0.2 }}
        >
          {/* Search Bar */}
          <div className="relative max-w-md mx-auto">
            <motion.input
              type="text"
              placeholder="Search courses, instructors, or codes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-background/50 backdrop-blur-sm border border-border/50 focus:border-primary/50 focus:outline-none transition-all"
              whileFocus={reducedMotion ? undefined : { scale: 1.02 }}
            />
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              🔍
            </div>
          </div>

          {/* Department Filters */}
          <div className="flex flex-wrap justify-center gap-3">
            {departments.map((dept) => (
              <FilterChip
                key={dept}
                label={dept === 'all' ? 'All Departments' : dept}
                active={selectedDepartment === dept}
                onClick={() => setSelectedDepartment(dept)}
                count={dept === 'all' ? courses.length : departmentCounts[dept]}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>

          {/* Sort and View Options */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 rounded-lg bg-background/50 backdrop-blur-sm border border-border/50 focus:border-primary/50 focus:outline-none"
              >
                <option value="name">Name</option>
                <option value="rating">Rating</option>
                <option value="difficulty">Difficulty</option>
                <option value="enrollment">Enrollment</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                className={cn(
                  'p-2 rounded-lg transition-all',
                  viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'bg-background/50 text-muted-foreground'
                )}
                whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                onClick={() => setViewMode('grid')}
              >
                ⊞
              </motion.button>
              <motion.button
                className={cn(
                  'p-2 rounded-lg transition-all',
                  viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'bg-background/50 text-muted-foreground'
                )}
                whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                onClick={() => setViewMode('list')}
              >
                ☰
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Results Count */}
        <motion.div
          className="text-center mb-6"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={reducedMotion ? false : { opacity: 1 }}
          transition={reducedMotion ? undefined : { duration: 0.6, delay: 0.4 }}
        >
          <p className="text-muted-foreground">
            Found {filteredAndSortedCourses.length} course{filteredAndSortedCourses.length !== 1 ? 's' : ''}
          </p>
        </motion.div>

        {/* Course Grid */}
        <motion.div
          className={cn(
            'gap-6',
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
              : 'flex flex-col max-w-4xl mx-auto'
          )}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={reducedMotion ? false : { opacity: 1 }}
          transition={reducedMotion ? undefined : { duration: 0.6, delay: 0.6 }}
        >
          <AnimatePresence mode={reducedMotion ? undefined : "popLayout"}>
            {filteredAndSortedCourses.map((course: any, index: number) => (
              <motion.div
                key={course.id}
                initial={reducedMotion ? false : { opacity: 0, y: 50, scale: 0.9 }}
                animate={reducedMotion ? false : { opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -50, scale: 0.9 }}
                transition={reducedMotion ? { duration: 0 } : { duration: 0.5, delay: index * 0.1, type: "spring", bounce: 0.3 }}
                layout={!reducedMotion}
              >
                <CourseCard
                  course={course}
                  onEnroll={(courseId) => enrollMutation.mutate(courseId)}
                  onDrop={(courseId) => dropMutation.mutate(courseId)}
                  isEnrolling={enrollMutation.isPending}
                  isDropping={dropMutation.isPending}
                  reducedMotion={reducedMotion}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty State */}
        {filteredAndSortedCourses.length === 0 && (
          <motion.div
            className="text-center py-16"
            initial={reducedMotion ? false : { opacity: 0, y: 50 }}
            animate={reducedMotion ? false : { opacity: 1, y: 0 }}
            transition={reducedMotion ? undefined : { duration: 0.6 }}
          >
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-semibold mb-2">No courses found</h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your search or filter criteria
            </p>
            <motion.button
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold magnetic-button"
              whileHover={reducedMotion ? undefined : { scale: 1.05 }}
              whileTap={reducedMotion ? undefined : { scale: 0.95 }}
              onClick={() => {
                setSearchTerm('')
                setSelectedDepartment('all')
              }}
            >
              Clear Filters
            </motion.button>
          </motion.div>
        )}
      </div>
    </div>
  )
}