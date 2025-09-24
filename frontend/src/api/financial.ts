import { http } from './http'

// Minimal student bills endpoints from billing.controller
export async function getStudentBills(studentId: string) {
  return http.get(`/billing/students/${encodeURIComponent(studentId)}/bills`)
}

export async function getBillPdf(studentId: string, billId: string) {
  // Return a blob URL or arrayBuffer depending on consumer needs
  return http.get(`/billing/students/${encodeURIComponent(studentId)}/bills/${encodeURIComponent(billId)}/pdf`)
}
