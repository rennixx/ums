import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { subscribeWithSelector } from 'zustand/middleware'

// Student Profile State
interface StudentProfile {
  id: string
  name: string
  email: string
  studentId: string
  avatar?: string
  major: string
  year: number
  gpa: number
  credits: number
  totalCredits: number
}

// Course State
interface Course {
  id: string
  code: string
  name: string
  credits: number
  instructor: string
  schedule: {
    days: string[]
    startTime: string
    endTime: string
    location: string
  }
  enrolled: boolean
  waitlisted: boolean
  capacity: number
  enrolled_count: number
  rating: number
  difficulty: number
  description: string
  prerequisites: string[]
  image?: string
}

// Grade State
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

interface Assignment {
  id: string
  name: string
  type: 'quiz' | 'exam' | 'homework' | 'project' | 'participation'
  score: number
  maxScore: number
  weight: number
  dueDate: string
  submitted: boolean
  late: boolean
}

// Financial State
interface FinancialRecord {
  id: string
  type: 'tuition' | 'fees' | 'housing' | 'meal_plan' | 'books' | 'other'
  description: string
  amount: number
  dueDate: string
  paid: boolean
  paymentDate?: string
  semester: string
}

// App State
interface AppState {
  // Student Profile
  profile: StudentProfile | null
  
  // Courses
  courses: Course[]
  enrolledCourses: Course[]
  availableCourses: Course[]
  
  // Grades
  grades: Grade[]
  currentSemesterGrades: Grade[]
  
  // Financial
  financialRecords: FinancialRecord[]
  totalBalance: number
  
  // UI State
  activeView: string
  sidebarCollapsed: boolean
  notifications: Notification[]
  loading: {
    courses: boolean
    grades: boolean
    financial: boolean
    profile: boolean
  }
  
  // Animation States
  celebrationActive: boolean
  gradeImprovement: boolean
  newAchievement: Achievement | null
}

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  unlockedAt: string
}

interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  timestamp: string
  read: boolean
  action?: {
    label: string
    url: string
  }
}

// Actions
interface AppActions {
  // Profile Actions
  setProfile: (profile: StudentProfile) => void
  updateProfile: (updates: Partial<StudentProfile>) => void
  
  // Course Actions
  setCourses: (courses: Course[]) => void
  enrollInCourse: (courseId: string) => void
  dropCourse: (courseId: string) => void
  
  // Grade Actions
  setGrades: (grades: Grade[]) => void
  updateAssignmentScore: (gradeId: string, assignmentId: string, score: number) => void
  
  // Financial Actions
  setFinancialRecords: (records: FinancialRecord[]) => void
  makePayment: (recordId: string) => void
  
  // UI Actions
  setActiveView: (view: string) => void
  toggleSidebar: () => void
  addNotification: (notification: Omit<Notification, 'id'>) => void
  markNotificationRead: (notificationId: string) => void
  
  // Animation Actions
  triggerCelebration: () => void
  showGradeImprovement: () => void
  unlockAchievement: (achievement: Achievement) => void
  
  // Loading Actions
  setLoading: (key: keyof AppState['loading'], value: boolean) => void
}

type StudentStore = AppState & AppActions

export const useStudentStore = create<StudentStore>()(
  subscribeWithSelector(
    immer((set) => ({
      // Initial State
      profile: null,
      courses: [],
      enrolledCourses: [],
      availableCourses: [],
      grades: [],
      currentSemesterGrades: [],
      financialRecords: [],
      totalBalance: 0,
      activeView: 'dashboard',
      sidebarCollapsed: false,
      notifications: [],
      loading: {
        courses: false,
        grades: false,
        financial: false,
        profile: false,
      },
      celebrationActive: false,
      gradeImprovement: false,
      newAchievement: null,
      
      // Actions
      setProfile: (profile) => set((state) => {
        state.profile = profile
      }),
      
      updateProfile: (updates) => set((state) => {
        if (state.profile) {
          Object.assign(state.profile, updates)
        }
      }),
      
      setCourses: (courses) => set((state) => {
        state.courses = courses
        state.enrolledCourses = courses.filter(c => c.enrolled)
        state.availableCourses = courses.filter(c => !c.enrolled)
      }),
      
      enrollInCourse: (courseId) => set((state) => {
        const course = state.courses.find(c => c.id === courseId)
        if (course) {
          course.enrolled = true
          course.enrolled_count += 1
          state.enrolledCourses = state.courses.filter(c => c.enrolled)
          state.availableCourses = state.courses.filter(c => !c.enrolled)
        }
      }),
      
      dropCourse: (courseId) => set((state) => {
        const course = state.courses.find(c => c.id === courseId)
        if (course) {
          course.enrolled = false
          course.enrolled_count -= 1
          state.enrolledCourses = state.courses.filter(c => c.enrolled)
          state.availableCourses = state.courses.filter(c => !c.enrolled)
        }
      }),
      
      setGrades: (grades) => set((state) => {
        state.grades = grades
        state.currentSemesterGrades = grades.filter(g => g.semester === 'Fall 2025')
      }),
      
      updateAssignmentScore: (gradeId, assignmentId, score) => set((state) => {
        const grade = state.grades.find(g => g.id === gradeId)
        if (grade) {
          const assignment = grade.assignments.find(a => a.id === assignmentId)
          if (assignment) {
            const oldScore = assignment.score
            assignment.score = score
            // Trigger grade improvement animation if score increased
            if (score > oldScore) {
              state.gradeImprovement = true
              setTimeout(() => {
                set((state) => {
                  state.gradeImprovement = false
                })
              }, 3000)
            }
          }
        }
      }),
      
      setFinancialRecords: (records) => set((state) => {
        state.financialRecords = records
        state.totalBalance = records.reduce((sum, record) => 
          record.paid ? sum : sum + record.amount, 0
        )
      }),
      
      makePayment: (recordId) => set((state) => {
        const record = state.financialRecords.find(r => r.id === recordId)
        if (record) {
          record.paid = true
          record.paymentDate = new Date().toISOString()
          state.totalBalance = state.financialRecords.reduce((sum, record) => 
            record.paid ? sum : sum + record.amount, 0
          )
        }
      }),
      
      setActiveView: (view) => set((state) => {
        state.activeView = view
      }),
      
      toggleSidebar: () => set((state) => {
        state.sidebarCollapsed = !state.sidebarCollapsed
      }),
      
      addNotification: (notification) => set((state) => {
        state.notifications.unshift({
          ...notification,
          id: Date.now().toString(),
        })
      }),
      
      markNotificationRead: (notificationId) => set((state) => {
        const notification = state.notifications.find(n => n.id === notificationId)
        if (notification) {
          notification.read = true
        }
      }),
      
      triggerCelebration: () => set((state) => {
        state.celebrationActive = true
        setTimeout(() => {
          set((state) => {
            state.celebrationActive = false
          })
        }, 4000)
      }),
      
      showGradeImprovement: () => set((state) => {
        state.gradeImprovement = true
        setTimeout(() => {
          set((state) => {
            state.gradeImprovement = false
          })
        }, 3000)
      }),
      
      unlockAchievement: (achievement) => set((state) => {
        state.newAchievement = achievement
        state.notifications.unshift({
          id: Date.now().toString(),
          type: 'success',
          title: 'Achievement Unlocked!',
          message: achievement.title,
          timestamp: new Date().toISOString(),
          read: false,
        })
        setTimeout(() => {
          set((state) => {
            state.newAchievement = null
          })
        }, 5000)
      }),
      
      setLoading: (key, value) => set((state) => {
        state.loading[key] = value
      }),
    }))
  )
)

// Selectors for derived state
export const useStudentProfile = () => useStudentStore(state => state.profile)
export const useEnrolledCourses = () => useStudentStore(state => state.enrolledCourses)
export const useCurrentGrades = () => useStudentStore(state => state.currentSemesterGrades)
export const useFinancialSummary = () => useStudentStore(state => ({
  records: state.financialRecords,
  totalBalance: state.totalBalance,
}))
export const useAppUI = () => useStudentStore(state => ({
  activeView: state.activeView,
  sidebarCollapsed: state.sidebarCollapsed,
  loading: state.loading,
}))
export const useAnimationState = () => useStudentStore(state => ({
  celebrationActive: state.celebrationActive,
  gradeImprovement: state.gradeImprovement,
  newAchievement: state.newAchievement,
}))