import { http } from './http'

export interface CreateEnrollmentRequest {
  studentId: string
  sectionId: string
  bypassValidation?: boolean
  bypassReason?: string
  allowWaitlist?: boolean
  priorityType?: 'NORMAL' | 'HONORS' | 'ATHLETE' | 'DISABILITY'
}

export async function createEnrollment(payload: CreateEnrollmentRequest) {
  return http.post('/enrollment', payload)
}

export async function getEnrollmentById(id: string) {
  return http.get(`/enrollment/${id}`)
}

export async function dropEnrollment(id: string, reason?: string) {
  return http.delete(`/enrollment/${id}`, reason ? { body: JSON.stringify({ reason }), headers: { 'Content-Type': 'application/json' } } : undefined)
}

export async function getStudentEnrollments(studentId: string, semesterId?: string) {
  const qs = semesterId ? `?semesterId=${encodeURIComponent(semesterId)}` : ''
  return http.get(`/enrollment/student/${encodeURIComponent(studentId)}${qs}`)
}

export async function getSectionEnrollments(sectionId: string) {
  return http.get(`/enrollment/section/${encodeURIComponent(sectionId)}`)
}

export async function getSectionWaitlist(sectionId: string) {
  return http.get(`/enrollment/waitlist/section/${encodeURIComponent(sectionId)}`)
}

export async function getStudentWaitlist(studentId: string) {
  return http.get(`/enrollment/waitlist/student/${encodeURIComponent(studentId)}`)
}

export async function removeFromWaitlist(waitlistId: string, reason?: string) {
  return http.delete(`/enrollment/waitlist/${encodeURIComponent(waitlistId)}`, reason ? { body: JSON.stringify({ reason }), headers: { 'Content-Type': 'application/json' } } : undefined)
}
