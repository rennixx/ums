import React, { useMemo } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { ThemeProvider } from './components/theme/ThemeProvider'
import { Sidebar } from './components/navigation/Sidebar'
import './styles/globals.css'
import { StudentDashboard } from './components/student/StudentDashboard'
import { CourseCatalog } from './components/student/CourseCatalog'
import { ScheduleViewer } from './components/student/ScheduleViewer'
import { GradeBook } from './components/student/GradeBook'
import { FinancialDashboard } from './components/student/FinancialDashboard'
import { ProfileManagement } from './components/student/ProfileManagement'
import { DocumentManagement } from './components/student/DocumentManagement'

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  // Navigation items for the sidebar
  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
  href: '/dashboard',
      subtitle: 'University overview & key metrics',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
  ),
    },
    {
      id: 'students',
      label: 'Students',
  href: '/students',
      subtitle: 'Profiles, enrollment, and records',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
        </svg>
      ),
      children: [
        { id: 'students-all', label: 'All Students', href: '/students/all', subtitle: 'Browse and search roster' },
        { id: 'students-enrollments', label: 'Enrollments', href: '/students/enrollments', subtitle: 'Admit, add/drop, transfers' },
        { id: 'students-graduations', label: 'Graduations', href: '/students/graduations', subtitle: 'Degree audits & clearance' },
      ],
    },
    {
      id: 'faculty',
      label: 'Faculty',
  href: '/faculty',
      subtitle: 'Faculty directory & departments',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      children: [
        { id: 'faculty-all', label: 'All Faculty', href: '/faculty/all', subtitle: 'Directory and profiles' },
        { id: 'faculty-departments', label: 'Departments', href: '/faculty/departments', subtitle: 'Chairs, programs, units' },
        { id: 'faculty-schedules', label: 'Schedules', href: '/faculty/schedules', subtitle: 'Teaching loads & timetables' },
      ],
    },
    {
      id: 'courses',
      label: 'Courses',
  href: '/courses',
      subtitle: 'Offerings, catalogs, and sections',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      children: [
        { id: 'courses-all', label: 'All Courses', href: '/courses/all', subtitle: 'Catalog and filters' },
        { id: 'courses-schedules', label: 'Schedules', href: '/courses/schedules', subtitle: 'Timetables & rooms' },
        { id: 'courses-prerequisites', label: 'Prerequisites', href: '/courses/prerequisites', subtitle: 'Requirements & equivalents' },
      ],
    },
    {
      id: 'academic',
      label: 'Academic',
  href: '/academic',
      subtitle: 'Records, progress, and outcomes',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      ),
      children: [
        { id: 'academic-grading', label: 'Grading', href: '/academic/grading', subtitle: 'Assessments & transcripts' },
        { id: 'academic-attendance', label: 'Attendance', href: '/academic/attendance', subtitle: 'Presence & participation' },
        { id: 'academic-reports', label: 'Reports', href: '/academic/reports', subtitle: 'Analytics & exports' },
      ],
    },
    {
      id: 'financial',
      label: 'Financial',
  href: '/financial',
      subtitle: 'Tuition, billing, and aid',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      children: [
        { label: 'Billing', href: '/financial/billing', subtitle: 'Invoices & statements' },
        { label: 'Payments', href: '/financial/payments', subtitle: 'Methods & history' },
        { label: 'Scholarships', href: '/financial/scholarships', subtitle: 'Awards & eligibility' },
      ],
    },
    {
      label: 'Library',
  href: '/library',
      subtitle: 'Catalog, loans, and holds',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M9 7l3-3 3 3M4 10h16v11H4V10z" />
        </svg>
      ),
    },
    {
      label: 'Settings',
  href: '/settings',
      subtitle: 'Preferences, security, and alerts',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ]

  // Recursively compute active states so child selections persist and parents reflect active descendants
  const itemsForSidebar = useMemo(() => {
    const markActive = (items: any[]): any[] => {
      return items.map((item) => {
        const children = item.children ? markActive(item.children) : undefined
        const selfActive = location.pathname.startsWith(item.href)
        const hasActiveChild = children ? children.some((c: any) => c.isActive) : false
        return { ...item, isActive: selfActive || hasActiveChild, children }
      })
    }
    return markActive(navigationItems)
  }, [location.pathname])

  return (
    <ThemeProvider defaultTheme="auto" storageKey="ums-ui-theme">
      <div className="min-h-screen bg-background font-sans antialiased">
        <div className="flex">
          <div className="fixed left-0 top-0 h-full z-50">
            <Sidebar 
              items={itemsForSidebar}
              collapsed={sidebarCollapsed} 
              onItemClick={(item) => {
                navigate(item.href)
              }}
              onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
            />
          </div>
          <main className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-72'}`}>
            <Routes>
              <Route path="/" element={<StudentDashboard />} />
              <Route path="/dashboard" element={<StudentDashboard />} />
              {/* Students */}
              <Route path="/students" element={<StudentDashboard />} />
              <Route path="/students/all" element={<StudentDashboard />} />
              <Route path="/students/enrollments" element={<CourseCatalog reducedMotion />} />
              <Route path="/students/graduations" element={<StudentDashboard />} />
              {/* Courses */}
              <Route path="/courses" element={<CourseCatalog />} />
              <Route path="/courses/all" element={<CourseCatalog />} />
              <Route path="/courses/schedules" element={<ScheduleViewer />} />
              <Route path="/courses/prerequisites" element={<CourseCatalog />} />
              {/* Academic */}
              <Route path="/academic" element={<GradeBook />} />
              <Route path="/academic/grading" element={<GradeBook />} />
              <Route path="/academic/attendance" element={<ScheduleViewer />} />
              <Route path="/academic/reports" element={<GradeBook />} />
              {/* Financial */}
              <Route path="/financial" element={<FinancialDashboard />} />
              <Route path="/financial/billing" element={<FinancialDashboard />} />
              <Route path="/financial/payments" element={<FinancialDashboard />} />
              <Route path="/financial/scholarships" element={<FinancialDashboard />} />
              {/* Library, Settings, Profile, Docs */}
              <Route path="/library" element={<StudentDashboard />} />
              <Route path="/settings" element={<ProfileManagement />} />
              <Route path="/profile" element={<ProfileManagement />} />
              <Route path="/documents" element={<DocumentManagement />} />
            </Routes>
          </main>
        </div>
      </div>
    </ThemeProvider>
  )
}

export default App