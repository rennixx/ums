import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { mockAPI } from '@/lib/queryClient'
import { cn } from '@/lib/utils'

// Types
interface Assignment {
  id: string
  name: string
  type: 'homework' | 'quiz' | 'midterm' | 'final' | 'project'
  score: number
  maxScore: number
  weight: number
  dueDate: string
  submitted: boolean
  late: boolean
}

interface Grade {
  id: string
  courseId: string
  courseName: string
  courseCode: string
  grade: string
  points: number
  credits: number
  semester: string
  assignments: Assignment[]
}

// Utility functions
const getGradeColor = (grade: string): string => {
  switch (grade[0]) {
    case 'A': return '#10b981'
    case 'B': return '#3b82f6'
    case 'C': return '#f59e0b'
    case 'D': return '#ef4444'
    case 'F': return '#dc2626'
    default: return '#6b7280'
  }
}

const getAssignmentTypeIcon = (type: string): string => {
  switch (type) {
    case 'homework': return '📝'
    case 'quiz': return '❓'
    case 'midterm': return '📊'
    case 'final': return '🎯'
    case 'project': return '🚀'
    default: return '📄'
  }
}

const calculateGPA = (grades: Grade[]): number => {
  if (grades.length === 0) return 0
  const totalPoints = grades.reduce((sum, grade) => sum + (grade.points * grade.credits), 0)
  const totalCredits = grades.reduce((sum, grade) => sum + grade.credits, 0)
  return totalCredits > 0 ? totalPoints / totalCredits : 0
}

const getGradeProgress = (assignments: Assignment[]): number => {
  if (assignments.length === 0) return 0
  const totalWeight = assignments.reduce((sum, assignment) => sum + assignment.weight, 0)
  const completedWeight = assignments
    .filter(assignment => assignment.submitted)
    .reduce((sum, assignment) => sum + assignment.weight, 0)
  return totalWeight > 0 ? (completedWeight / totalWeight) * 100 : 0
}

const getWeightedScore = (assignments: Assignment[]): number => {
  const submittedAssignments = assignments.filter(assignment => assignment.submitted)
  if (submittedAssignments.length === 0) return 0
  
  const totalWeightedScore = submittedAssignments.reduce((sum, assignment) => {
    const percentage = (assignment.score / assignment.maxScore) * 100
    return sum + (percentage * assignment.weight)
  }, 0)
  
  return totalWeightedScore
}

// Animated Counter Component
interface AnimatedCounterProps {
  value: number
  duration?: number
  decimals?: number
  suffix?: string
}

const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ 
  value, 
  duration = 2, 
  decimals = 1, 
  suffix = '' 
}) => {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let start = 0
    const end = value
    const increment = end / (duration * 60)
    
    const timer = setInterval(() => {
      start += increment
      if (start >= end) {
        setCount(end)
        clearInterval(timer)
      } else {
        setCount(start)
      }
    }, 1000 / 60)

    return () => clearInterval(timer)
  }, [value, duration])

  return (
    <span>
      {count.toFixed(decimals)}{suffix}
    </span>
  )
}

// Grade Card Component
interface GradeCardProps {
  grade: Grade
  index: number
}

const GradeCard: React.FC<GradeCardProps> = ({ grade, index }) => {
  const [showDetails, setShowDetails] = useState(false)
  const [celebrateScore, setCelebrateScore] = useState(false)
  
  const progress = getGradeProgress(grade.assignments)
  const weightedScore = getWeightedScore(grade.assignments)
  const gradeColor = getGradeColor(grade.grade)

  const submittedAssignments = grade.assignments.filter(a => a.submitted)
  const pendingAssignments = grade.assignments.filter(a => !a.submitted)

  // Trigger celebration for high scores
  useEffect(() => {
    if (weightedScore >= 90) {
      const timer = setTimeout(() => setCelebrateScore(true), index * 300)
      return () => clearTimeout(timer)
    }
  }, [weightedScore, index])

  return (
    <motion.div
      className="relative group"
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.6, 
        delay: index * 0.1,
        type: "spring",
        bounce: 0.3
      }}
      layout
    >
      {/* Celebration Particles */}
      <AnimatePresence>
        {celebrateScore && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                initial={{ 
                  x: '50%', 
                  y: '50%',
                  scale: 0,
                  opacity: 1
                }}
                animate={{
                  x: `${50 + (Math.random() - 0.5) * 200}%`,
                  y: `${50 + (Math.random() - 0.5) * 200}%`,
                  scale: [0, 1, 0],
                  opacity: [1, 1, 0]
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.1,
                  ease: "easeOut"
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn(
        'p-6 rounded-2xl backdrop-blur-xl border transition-all duration-500 cursor-pointer',
        'bg-gradient-to-br from-background/80 to-background/40',
        'border-border/20 shadow-xl',
        'group-hover:border-primary/30 group-hover:shadow-2xl group-hover:scale-[1.02]'
      )}
      onClick={() => setShowDetails(!showDetails)}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-bold text-lg text-foreground mb-1">
              {grade.courseCode}
            </h3>
            <p className="text-muted-foreground text-sm">
              {grade.courseName}
            </p>
            <p className="text-muted-foreground text-xs">
              {grade.semester} • {grade.credits} credits
            </p>
          </div>
          
          <div className="text-right">
            <motion.div
              className="text-3xl font-bold"
              style={{ color: gradeColor }}
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring", bounce: 0.6 }}
            >
              {grade.grade}
            </motion.div>
            <div className="text-sm text-muted-foreground">
              {grade.points.toFixed(1)} pts
            </div>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="space-y-3 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Course Progress</span>
            <span className="font-semibold">
              <AnimatedCounter value={progress} suffix="%" />
            </span>
          </div>
          
          <div className="relative">
            <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1.5, delay: index * 0.1, ease: "easeOut" }}
              />
            </div>
            
            {/* Progress Milestones */}
            <div className="absolute inset-0 flex justify-between items-center px-1">
              {[25, 50, 75].map((milestone) => (
                <div
                  key={milestone}
                  className={cn(
                    "w-1 h-5 rounded-full transition-all duration-500",
                    progress >= milestone 
                      ? "bg-white shadow-lg" 
                      : "bg-white/30"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Current Score */}
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm text-muted-foreground">Current Score</span>
          <div className="text-right">
            <div className="text-lg font-bold text-foreground">
              <AnimatedCounter value={weightedScore} suffix="%" />
            </div>
          </div>
        </div>

        {/* Assignment Summary */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="text-center p-2 bg-green-500/10 rounded-lg">
            <div className="text-green-600 font-semibold text-lg">
              {submittedAssignments.length}
            </div>
            <div className="text-muted-foreground">Completed</div>
          </div>
          <div className="text-center p-2 bg-orange-500/10 rounded-lg">
            <div className="text-orange-600 font-semibold text-lg">
              {pendingAssignments.length}
            </div>
            <div className="text-muted-foreground">Pending</div>
          </div>
        </div>

        {/* Expand Icon */}
        <motion.div
          className="flex justify-center mt-4"
          animate={{ rotate: showDetails ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="text-muted-foreground">▼</div>
        </motion.div>
      </div>

      {/* Detailed View */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            className="mt-4 p-6 rounded-2xl backdrop-blur-xl border border-border/20 bg-background/60"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h4 className="font-semibold text-lg mb-4 text-foreground">
              📋 Assignment Breakdown
            </h4>
            
            <div className="space-y-3">
              {grade.assignments.map((assignment, assignmentIndex) => (
                <motion.div
                  key={assignment.id}
                  className={cn(
                    'p-4 rounded-lg border transition-all duration-300',
                    assignment.submitted 
                      ? 'bg-green-500/5 border-green-500/20' 
                      : 'bg-orange-500/5 border-orange-500/20'
                  )}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: assignmentIndex * 0.1 }}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">
                          {getAssignmentTypeIcon(assignment.type)}
                        </span>
                        <span className="font-semibold text-foreground">
                          {assignment.name}
                        </span>
                        {assignment.late && (
                          <span className="text-xs bg-red-500/20 text-red-600 px-2 py-1 rounded">
                            Late
                          </span>
                        )}
                      </div>
                      
                      <div className="text-sm text-muted-foreground">
                        Due: {new Date(assignment.dueDate).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Weight: {(assignment.weight * 100).toFixed(0)}%
                      </div>
                    </div>
                    
                    <div className="text-right">
                      {assignment.submitted ? (
                        <div>
                          <div className="text-lg font-bold text-foreground">
                            {assignment.score}/{assignment.maxScore}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {((assignment.score / assignment.maxScore) * 100).toFixed(1)}%
                          </div>
                        </div>
                      ) : (
                        <div className="text-orange-600 font-semibold">
                          Pending
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Assignment Progress Bar */}
                  {assignment.submitted && (
                    <div className="mt-3">
                      <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                        <motion.div
                          className={cn(
                            "h-full rounded-full transition-all duration-1000",
                            assignment.score / assignment.maxScore >= 0.9 ? 'bg-green-500' :
                            assignment.score / assignment.maxScore >= 0.8 ? 'bg-blue-500' :
                            assignment.score / assignment.maxScore >= 0.7 ? 'bg-yellow-500' :
                            'bg-red-500'
                          )}
                          initial={{ width: 0 }}
                          animate={{ width: `${(assignment.score / assignment.maxScore) * 100}%` }}
                          transition={{ duration: 1, delay: assignmentIndex * 0.1 }}
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// GPA Overview Component
interface GPAOverviewProps {
  grades: Grade[]
}

const GPAOverview: React.FC<GPAOverviewProps> = ({ grades }) => {
  const currentGPA = calculateGPA(grades)
  const totalCredits = grades.reduce((sum, grade) => sum + grade.credits, 0)
  
  // Calculate semester breakdown
  const semesterStats = useMemo(() => {
    const semesters = [...new Set(grades.map(grade => grade.semester))]
    return semesters.map(semester => {
      const semesterGrades = grades.filter(grade => grade.semester === semester)
      const gpa = calculateGPA(semesterGrades)
      const credits = semesterGrades.reduce((sum, grade) => sum + grade.credits, 0)
      return { semester, gpa, credits, courses: semesterGrades.length }
    })
  }, [grades])

  return (
    <motion.div
      className="p-6 rounded-2xl backdrop-blur-xl border border-border/20 bg-gradient-to-br from-primary/5 to-secondary/5 shadow-xl"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, type: "spring", bounce: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
        🎓 Academic Overview
      </h2>
      
      {/* Current GPA */}
      <div className="text-center mb-8">
        <motion.div
          className="text-6xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", bounce: 0.6 }}
        >
          <AnimatedCounter value={currentGPA} decimals={2} />
        </motion.div>
        <div className="text-lg text-muted-foreground">Current GPA</div>
        <div className="text-sm text-muted-foreground">
          {totalCredits} total credits
        </div>
      </div>

      {/* GPA Visualization */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>0.0</span>
          <span>4.0</span>
        </div>
        <div className="relative">
          <div className="w-full bg-muted rounded-full h-4 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-red-500 via-yellow-500 via-blue-500 to-green-500"
              initial={{ width: 0 }}
              animate={{ width: `${(currentGPA / 4) * 100}%` }}
              transition={{ duration: 2, ease: "easeOut" }}
            />
          </div>
          
          {/* GPA Marker */}
          <motion.div
            className="absolute top-0 w-1 h-4 bg-white shadow-lg"
            initial={{ left: 0 }}
            animate={{ left: `${(currentGPA / 4) * 100}%` }}
            transition={{ duration: 2, ease: "easeOut" }}
          />
        </div>
        
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>F</span>
          <span>D</span>
          <span>C</span>
          <span>B</span>
          <span>A</span>
        </div>
      </div>

      {/* Semester Breakdown */}
      <div className="space-y-4">
        <h3 className="font-semibold text-lg text-foreground">Semester Performance</h3>
        
        {semesterStats.map((semester, index) => (
          <motion.div
            key={semester.semester}
            className="flex justify-between items-center p-3 bg-background/50 rounded-lg"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <div>
              <div className="font-semibold text-foreground">
                {semester.semester}
              </div>
              <div className="text-sm text-muted-foreground">
                {semester.courses} courses • {semester.credits} credits
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-xl font-bold text-primary">
                {semester.gpa.toFixed(2)}
              </div>
              <div className="text-xs text-muted-foreground">GPA</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Achievement Badges */}
      <div className="mt-6 pt-6 border-t border-border/20">
        <h3 className="font-semibold text-lg text-foreground mb-4">🏆 Achievements</h3>
        
        <div className="grid grid-cols-2 gap-3">
          {currentGPA >= 3.5 && (
            <motion.div
              className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-center"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.6, delay: 0.5 }}
            >
              <div className="text-2xl">🌟</div>
              <div className="text-sm font-semibold text-yellow-600">Dean's List</div>
            </motion.div>
          )}
          
          {currentGPA >= 3.8 && (
            <motion.div
              className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg text-center"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.6, delay: 0.7 }}
            >
              <div className="text-2xl">🎖️</div>
              <div className="text-sm font-semibold text-purple-600">Magna Cum Laude</div>
            </motion.div>
          )}
          
          {totalCredits >= 30 && (
            <motion.div
              className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg text-center"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.6, delay: 0.9 }}
            >
              <div className="text-2xl">📚</div>
              <div className="text-sm font-semibold text-blue-600">Academic Veteran</div>
            </motion.div>
          )}
          
          {grades.filter(g => g.grade.startsWith('A')).length >= 3 && (
            <motion.div
              className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-center"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.6, delay: 1.1 }}
            >
              <div className="text-2xl">🔥</div>
              <div className="text-sm font-semibold text-green-600">Grade Streak</div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// Main Grade Book Component
export const GradeBook: React.FC = () => {
  const [selectedSemester, setSelectedSemester] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'course' | 'grade' | 'credits'>('course')
  
  // Queries
  const { data: grades = [], isLoading } = useQuery({
    queryKey: ['grades'],
    queryFn: mockAPI.getGrades,
  })

  // Filter and sort grades
  const filteredAndSortedGrades = useMemo(() => {
    let filtered = grades.filter((grade: Grade) => {
      return selectedSemester === 'all' || grade.semester === selectedSemester
    })

    filtered.sort((a: Grade, b: Grade) => {
      switch (sortBy) {
        case 'grade':
          return b.points - a.points
        case 'credits':
          return b.credits - a.credits
        default:
          return a.courseName.localeCompare(b.courseName)
      }
    })

    return filtered
  }, [grades, selectedSemester, sortBy])

  const semesters = ['all', ...new Set(grades.map((grade: Grade) => grade.semester))]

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
          <h2 className="text-xl font-semibold text-foreground">Loading grades...</h2>
          <p className="text-muted-foreground">Calculating your academic performance</p>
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
            Grade Book 📊
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Track your academic progress with detailed insights and achievements
          </p>
        </motion.div>

        {/* Controls */}
        <motion.div
          className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {/* Semester Filter */}
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Semester:</span>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="px-3 py-2 rounded-lg bg-background/50 backdrop-blur-sm border border-border/50 focus:border-primary/50 focus:outline-none"
            >
              {semesters.map((semester) => (
                <option key={semester} value={semester}>
                  {semester === 'all' ? 'All Semesters' : semester}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Options */}
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 rounded-lg bg-background/50 backdrop-blur-sm border border-border/50 focus:border-primary/50 focus:outline-none"
            >
              <option value="course">Course Name</option>
              <option value="grade">Grade</option>
              <option value="credits">Credits</option>
            </select>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* GPA Overview */}
          <div className="xl:col-span-1">
            <GPAOverview grades={grades} />
          </div>

          {/* Grades List */}
          <div className="xl:col-span-2 space-y-6">
            <AnimatePresence mode="popLayout">
              {filteredAndSortedGrades.map((grade: Grade, index: number) => (
                <GradeCard
                  key={grade.id}
                  grade={grade}
                  index={index}
                />
              ))}
            </AnimatePresence>

            {filteredAndSortedGrades.length === 0 && (
              <motion.div
                className="text-center py-16"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-2xl font-semibold mb-2">No grades found</h3>
                <p className="text-muted-foreground">
                  No grades available for the selected semester
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}