import { http } from './http'

// Backend minimal course model (approx.)
export interface BackendCourse {
  id: string
  code: string
  name: string
  description?: string
  creditHours?: number
  department?: { id: string; name?: string; code?: string }
}

// UI Course model expected by CourseCatalog
export interface UICourse {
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
  image: string
}

function mapToUICourse(course: BackendCourse): UICourse {
  // Safe defaults to fit current UI while backend enrichments are pending
  return {
    id: course.id,
    code: course.code,
    name: course.name,
    credits: course.creditHours ?? 3,
    instructor: course.department?.name ? `Dept. of ${course.department.name}` : 'TBD Instructor',
    schedule: {
      days: ['Monday', 'Wednesday'],
      startTime: '10:00 AM',
      endTime: '11:15 AM',
      location: course.department?.code ? `${course.department.code} Hall 101` : 'Main Building 101',
    },
    enrolled: false,
    waitlisted: false,
    capacity: 30,
    enrolled_count: Math.floor(Math.random() * 25) + 1, // temporary placeholder
    rating: 4.2,
    difficulty: 3.5,
    description: course.description || 'Course description coming soon.',
    prerequisites: [],
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop',
  }
}

export async function fetchCourses(): Promise<UICourse[]> {
  const data = await http.get<BackendCourse[]>('/courses')
  return data.map(mapToUICourse)
}
