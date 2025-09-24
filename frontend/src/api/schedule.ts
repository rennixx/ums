import { http } from './http'

export async function generateTimetable(dto: any) {
  return http.post('/scheduling/timetable/generate', dto)
}

export async function detectConflicts(dto: any) {
  return http.post('/scheduling/conflicts/detect', dto)
}

export async function getRealTimeConflicts(semesterId: string, severity?: 'CRITICAL'|'HIGH'|'MEDIUM'|'LOW') {
  const qs = severity ? `?severity=${encodeURIComponent(severity)}` : ''
  return http.get(`/scheduling/conflicts/real-time/${encodeURIComponent(semesterId)}${qs}`)
}

export async function createScheduleBlock(dto: any) {
  return http.post('/scheduling/schedule-blocks', dto)
}

export async function getScheduleBlocks(filters: Partial<{semesterId:string;facultyId:string;roomId:string;courseId:string;status:string;}>) {
  const qs = new URLSearchParams()
  Object.entries(filters || {}).forEach(([k, v]) => { if (v) qs.set(k, String(v)) })
  const query = qs.toString()
  return http.get(`/scheduling/schedule-blocks${query ? `?${query}` : ''}`)
}

export async function getScheduleBlock(id: string) {
  return http.get(`/scheduling/schedule-blocks/${encodeURIComponent(id)}`)
}
