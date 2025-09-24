import { http } from './http'

export async function getStudentGrades(params: {
  courseId?: string
  semester?: string
  year?: number
  category?: string
  startDate?: string
  endDate?: string
  includeDetails?: boolean
  page?: number
  limit?: number
}) {
  const qs = new URLSearchParams()
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null) qs.set(k, String(v))
  })
  const query = qs.toString()
  return http.get(`/student-portal/grades${query ? `?${query}` : ''}`)
}

export async function getCourseGradeSummary(courseId: string) {
  return http.get(`/student-portal/courses/${encodeURIComponent(courseId)}/summary`)
}

export async function getAllCourseSummaries(semester?: string, year?: number) {
  const qs = new URLSearchParams()
  if (semester) qs.set('semester', semester)
  if (year) qs.set('year', String(year))
  const query = qs.toString()
  return http.get(`/student-portal/courses/summaries${query ? `?${query}` : ''}`)
}

export async function getStudentProgress() {
  return http.get('/student-portal/progress')
}

export async function getGradeHistory(assessmentId?: string) {
  const query = assessmentId ? `?assessmentId=${encodeURIComponent(assessmentId)}` : ''
  return http.get(`/student-portal/grades/history${query}`)
}
