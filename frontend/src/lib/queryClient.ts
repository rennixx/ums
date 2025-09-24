import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import React from 'react'

// Create query client with optimistic updates and caching
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors
        if (error?.status >= 400 && error?.status < 500) {
          return false
        }
        return failureCount < 3
      },
    },
    mutations: {
      retry: 1,
    },
  },
})

// Query Provider Component
interface QueryProviderProps {
  children: React.ReactNode
}

export const QueryProvider: React.FC<QueryProviderProps> = ({ children }) => {
  return React.createElement(
    QueryClientProvider,
    { client: queryClient },
    children,
    React.createElement(ReactQueryDevtools, { initialIsOpen: false })
  )
}

// Mock API functions for demonstration
export const mockAPI = {
  // Student Profile
  getProfile: async (): Promise<any> => {
    await new Promise(resolve => setTimeout(resolve, 800))
    return {
      id: 'student-001',
      name: 'Alex Thompson',
      email: 'alex.thompson@university.edu',
      studentId: 'STU-2024-001',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      major: 'Computer Science',
      year: 3,
      gpa: 3.85,
      credits: 96,
      totalCredits: 120,
    }
  },

  // Courses
  getCourses: async (): Promise<any[]> => {
    await new Promise(resolve => setTimeout(resolve, 1000))
    return [
      {
        id: 'cs-301',
        code: 'CS 301',
        name: 'Data Structures & Algorithms',
        credits: 4,
        instructor: 'Dr. Sarah Chen',
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          startTime: '10:00 AM',
          endTime: '11:30 AM',
          location: 'Science Building 201'
        },
        enrolled: true,
        waitlisted: false,
        capacity: 30,
        enrolled_count: 28,
        rating: 4.7,
        difficulty: 4.2,
        description: 'Advanced study of data structures and algorithm design patterns.',
        prerequisites: ['CS 201', 'MATH 250'],
        image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop'
      },
      {
        id: 'math-350',
        code: 'MATH 350',
        name: 'Linear Algebra',
        credits: 3,
        instructor: 'Prof. Michael Rodriguez',
        schedule: {
          days: ['Tuesday', 'Thursday'],
          startTime: '2:00 PM',
          endTime: '3:30 PM',
          location: 'Math Building 105'
        },
        enrolled: true,
        waitlisted: false,
        capacity: 25,
        enrolled_count: 23,
        rating: 4.3,
        difficulty: 3.8,
        description: 'Vector spaces, linear transformations, and matrix theory.',
        prerequisites: ['MATH 251'],
        image: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=400&h=300&fit=crop'
      },
      {
        id: 'phys-201',
        code: 'PHYS 201',
        name: 'Modern Physics',
        credits: 4,
        instructor: 'Dr. Emily Watson',
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          startTime: '1:00 PM',
          endTime: '2:30 PM',
          location: 'Physics Lab 301'
        },
        enrolled: false,
        waitlisted: true,
        capacity: 20,
        enrolled_count: 20,
        rating: 4.5,
        difficulty: 4.5,
        description: 'Quantum mechanics, relativity, and atomic physics.',
        prerequisites: ['PHYS 102', 'MATH 251'],
        image: 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&h=300&fit=crop'
      },
      {
        id: 'cs-410',
        code: 'CS 410',
        name: 'Machine Learning',
        credits: 3,
        instructor: 'Dr. James Park',
        schedule: {
          days: ['Tuesday', 'Thursday'],
          startTime: '10:00 AM',
          endTime: '11:30 AM',
          location: 'Computer Lab 250'
        },
        enrolled: false,
        waitlisted: false,
        capacity: 35,
        enrolled_count: 18,
        rating: 4.8,
        difficulty: 4.0,
        description: 'Introduction to machine learning algorithms and applications.',
        prerequisites: ['CS 301', 'MATH 350', 'STAT 300'],
        image: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=300&fit=crop'
      }
    ]
  },

  // Grades
  getGrades: async (): Promise<any[]> => {
    await new Promise(resolve => setTimeout(resolve, 900))
    return [
      {
        id: 'grade-cs301',
        courseId: 'cs-301',
        courseName: 'Data Structures & Algorithms',
        courseCode: 'CS 301',
        grade: 'A-',
        points: 3.7,
        credits: 4,
        semester: 'Fall 2025',
        assignments: [
          {
            id: 'hw1',
            name: 'Homework 1: Array Operations',
            type: 'homework',
            score: 95,
            maxScore: 100,
            weight: 0.15,
            dueDate: '2025-09-15',
            submitted: true,
            late: false
          },
          {
            id: 'quiz1',
            name: 'Quiz 1: Big O Notation',
            type: 'quiz',
            score: 88,
            maxScore: 100,
            weight: 0.10,
            dueDate: '2025-09-20',
            submitted: true,
            late: false
          },
          {
            id: 'midterm',
            name: 'Midterm Exam',
            type: 'exam',
            score: 87,
            maxScore: 100,
            weight: 0.25,
            dueDate: '2025-10-15',
            submitted: true,
            late: false
          }
        ]
      },
      {
        id: 'grade-math350',
        courseId: 'math-350',
        courseName: 'Linear Algebra',
        courseCode: 'MATH 350',
        grade: 'B+',
        points: 3.3,
        credits: 3,
        semester: 'Fall 2025',
        assignments: [
          {
            id: 'hw1',
            name: 'Problem Set 1',
            type: 'homework',
            score: 92,
            maxScore: 100,
            weight: 0.20,
            dueDate: '2025-09-10',
            submitted: true,
            late: false
          },
          {
            id: 'hw2',
            name: 'Problem Set 2',
            type: 'homework',
            score: 85,
            maxScore: 100,
            weight: 0.20,
            dueDate: '2025-09-25',
            submitted: true,
            late: true
          }
        ]
      }
    ]
  },

  // Financial Records
  getFinancialRecords: async (): Promise<any[]> => {
    await new Promise(resolve => setTimeout(resolve, 700))
    return [
      {
        id: 'tuition-fall-2025',
        type: 'tuition',
        description: 'Fall 2025 Tuition',
        amount: 15000,
        dueDate: '2025-08-15',
        paid: true,
        paymentDate: '2025-08-10',
        semester: 'Fall 2025'
      },
      {
        id: 'housing-fall-2025',
        type: 'housing',
        description: 'Fall 2025 Housing',
        amount: 6000,
        dueDate: '2025-08-15',
        paid: true,
        paymentDate: '2025-08-12',
        semester: 'Fall 2025'
      },
      {
        id: 'meal-plan-fall-2025',
        type: 'meal_plan',
        description: 'Fall 2025 Meal Plan',
        amount: 2500,
        dueDate: '2025-09-01',
        paid: false,
        semester: 'Fall 2025'
      },
      {
        id: 'books-fall-2025',
        type: 'books',
        description: 'Fall 2025 Textbooks',
        amount: 800,
        dueDate: '2025-09-15',
        paid: false,
        semester: 'Fall 2025'
      }
    ]
  },

  // Course Enrollment
  enrollInCourse: async (_courseId: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500))
    // Simulate enrollment
  },

  // Drop Course
  dropCourse: async (_courseId: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 400))
    // Simulate course drop
  },

  // Make Payment
  makePayment: async (_recordId: string, _amount: number): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 1200))
    // Simulate payment processing
  },

  // Schedule
  getSchedule: async (): Promise<any[]> => {
    await new Promise(resolve => setTimeout(resolve, 600))
    return [
      {
        id: 'sched-1',
        courseId: 'cs-301',
        courseName: 'Data Structures & Algorithms',
        courseCode: 'CS 301',
        instructor: 'Dr. Smith',
        location: 'Room 205, Engineering Building',
        startTime: '9:00',
        endTime: '10:30',
        day: 'Monday',
        color: '#3b82f6',
        type: 'lecture'
      },
      {
        id: 'sched-2',
        courseId: 'cs-301',
        courseName: 'Data Structures & Algorithms',
        courseCode: 'CS 301',
        instructor: 'Dr. Smith',
        location: 'Lab 101, Engineering Building',
        startTime: '14:00',
        endTime: '15:30',
        day: 'Wednesday',
        color: '#3b82f6',
        type: 'lab'
      },
      {
        id: 'sched-3',
        courseId: 'math-250',
        courseName: 'Calculus II',
        courseCode: 'MATH 250',
        instructor: 'Prof. Johnson',
        location: 'Room 101, Math Building',
        startTime: '10:00',
        endTime: '11:00',
        day: 'Monday',
        color: '#ef4444',
        type: 'lecture'
      },
      {
        id: 'sched-4',
        courseId: 'math-250',
        courseName: 'Calculus II',
        courseCode: 'MATH 250',
        instructor: 'Prof. Johnson',
        location: 'Room 101, Math Building',
        startTime: '10:00',
        endTime: '11:00',
        day: 'Wednesday',
        color: '#ef4444',
        type: 'lecture'
      },
      {
        id: 'sched-5',
        courseId: 'phys-201',
        courseName: 'General Physics I',
        courseCode: 'PHYS 201',
        instructor: 'Dr. Wilson',
        location: 'Room 301, Physics Building',
        startTime: '13:00',
        endTime: '14:30',
        day: 'Tuesday',
        color: '#10b981',
        type: 'lecture'
      },
      {
        id: 'sched-6',
        courseId: 'phys-201',
        courseName: 'General Physics I',
        courseCode: 'PHYS 201',
        instructor: 'Dr. Wilson',
        location: 'Lab 201, Physics Building',
        startTime: '15:00',
        endTime: '17:00',
        day: 'Thursday',
        color: '#10b981',
        type: 'lab'
      },
      {
        id: 'sched-7',
        courseId: 'eng-101',
        courseName: 'English Composition',
        courseCode: 'ENG 101',
        instructor: 'Prof. Davis',
        location: 'Room 150, Humanities Building',
        startTime: '11:00',
        endTime: '12:00',
        day: 'Tuesday',
        color: '#f59e0b',
        type: 'seminar'
      },
      {
        id: 'sched-8',
        courseId: 'eng-101',
        courseName: 'English Composition',
        courseCode: 'ENG 101',
        instructor: 'Prof. Davis',
        location: 'Room 150, Humanities Building',
        startTime: '11:00',
        endTime: '12:00',
        day: 'Thursday',
        color: '#f59e0b',
        type: 'seminar'
      }
    ]
  },

  // Update Schedule
  updateSchedule: async (_updatedEvent: any): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 800))
    // Simulate schedule update
  },

  // Delete Schedule Event
  deleteScheduleEvent: async (_eventId: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 600))
    // Simulate event deletion
  },

  // Update Profile
  updateProfile: async (_updateData: any): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 800))
    // Simulate profile update
  },

  // Document Management APIs
  getDocuments: async () => {
    await new Promise(resolve => setTimeout(resolve, 800))
    return [
      {
        id: '1',
        name: 'Transcript_Fall_2024.pdf',
        type: 'application/pdf',
        size: 2458432,
        uploadDate: '2024-12-15T10:30:00Z',
        category: 'transcript' as const,
        tags: ['official', 'fall-2024', 'grades'],
        url: 'https://example.com/transcript.pdf',
        thumbnail: null,
        isShared: false,
        sharedWith: [],
        description: 'Official transcript for Fall 2024 semester'
      },
      {
        id: '2',
        name: 'Assignment_CS101_Project.docx',
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        size: 1024567,
        uploadDate: '2024-12-10T14:22:00Z',
        category: 'academic',
        tags: ['assignment', 'cs101', 'project', 'programming'],
        url: 'https://example.com/assignment.docx',
        thumbnail: null,
        isShared: true,
        sharedWith: ['prof.smith@university.edu'],
        description: 'Final project submission for Computer Science 101'
      },
      {
        id: '3',
        name: 'Financial_Aid_Documents.zip',
        type: 'application/zip',
        size: 5432109,
        uploadDate: '2024-12-08T09:15:00Z',
        category: 'financial',
        tags: ['financial-aid', 'scholarship', 'documentation'],
        url: 'https://example.com/financial-aid.zip',
        thumbnail: null,
        isShared: false,
        sharedWith: [],
        description: 'Complete financial aid application and supporting documents'
      },
      {
        id: '4',
        name: 'Profile_Photo.jpg',
        type: 'image/jpeg',
        size: 345621,
        uploadDate: '2024-12-05T16:45:00Z',
        category: 'personal',
        tags: ['profile', 'photo', 'identification'],
        url: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400',
        thumbnail: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200',
        isShared: false,
        sharedWith: [],
        description: 'Official profile photograph for student ID'
      },
      {
        id: '5',
        name: 'Research_Paper_Draft.pdf',
        type: 'application/pdf',
        size: 1876543,
        uploadDate: '2024-12-03T11:30:00Z',
        category: 'academic',
        tags: ['research', 'draft', 'psychology', 'thesis'],
        url: 'https://example.com/research-paper.pdf',
        thumbnail: null,
        isShared: true,
        sharedWith: ['advisor@university.edu', 'colleague@university.edu'],
        description: 'Draft of research paper on cognitive psychology'
      },
      {
        id: '6',
        name: 'Internship_Certificate.png',
        type: 'image/png',
        size: 892345,
        uploadDate: '2024-11-28T13:20:00Z',
        category: 'academic',
        tags: ['internship', 'certificate', 'achievement', 'summer-2024'],
        url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400',
        thumbnail: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=200',
        isShared: false,
        sharedWith: [],
        description: 'Certificate of completion for summer internship program'
      },
      {
        id: '7',
        name: 'Medical_Records.pdf',
        type: 'application/pdf',
        size: 1234567,
        uploadDate: '2024-11-25T08:45:00Z',
        category: 'personal',
        tags: ['medical', 'health', 'records', 'immunization'],
        url: 'https://example.com/medical-records.pdf',
        thumbnail: null,
        isShared: false,
        sharedWith: [],
        description: 'Medical records and immunization history for campus health'
      },
      {
        id: '8',
        name: 'Presentation_Final.pptx',
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        size: 3456789,
        uploadDate: '2024-11-20T15:10:00Z',
        category: 'academic',
        tags: ['presentation', 'final', 'business', 'marketing'],
        url: 'https://example.com/presentation.pptx',
        thumbnail: null,
        isShared: true,
        sharedWith: ['group.member1@university.edu', 'group.member2@university.edu'],
        description: 'Final presentation for Business Marketing course'
      }
    ]
  },

  uploadDocument: async (file: File) => {
    await new Promise(resolve => setTimeout(resolve, 2000))
    return {
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      type: file.type,
      size: file.size,
      uploadDate: new Date().toISOString(),
      category: 'other',
      tags: [],
      url: URL.createObjectURL(file),
      thumbnail: file.type.includes('image') ? URL.createObjectURL(file) : null,
      isShared: false,
      sharedWith: [],
      description: ''
    }
  },

  deleteDocument: async (documentId: string) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return { success: true, documentId }
  },
}