'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import UMSDashboard from './UMSDashboard'
import StudentManagement from './StudentManagement'
import { FormsManagement } from '@/components/forms/FormsManagement'
import { DataVisualizationDemo } from '@/components/analytics/DataVisualizationDemo'
import { cn } from '@/lib/utils'

type DashboardView = 'Dashboard' | 'Students' | 'Faculty' | 'Courses' | 'Academic' | 'Financial' | 'Library' | 'Forms' | 'Analytics' | 'Settings'

interface MainDashboardProps {
  activeView?: DashboardView
  onViewChange?: (view: DashboardView) => void
}

interface NavigationTab {
  id: DashboardView
  label: string
  icon: React.ReactNode
  description: string
}

const navigationTabs: NavigationTab[] = [
  { 
    id: 'Dashboard', 
    label: 'Overview', 
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ), 
    description: 'University dashboard and key metrics' 
  },
  { 
    id: 'Students', 
    label: 'Students', 
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
      </svg>
    ), 
    description: 'Student management and enrollment' 
  },
  { 
    id: 'Faculty', 
    label: 'Faculty', 
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ), 
    description: 'Faculty management and departments' 
  },
  { 
    id: 'Courses', 
    label: 'Courses', 
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ), 
    description: 'Course management and scheduling' 
  },
  { 
    id: 'Academic', 
    label: 'Academic', 
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    ), 
    description: 'Grading and academic records' 
  },
  { 
    id: 'Financial', 
    label: 'Financial', 
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ), 
    description: 'Billing and financial management' 
  },
  { 
    id: 'Library', 
    label: 'Library', 
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M9 7l3-3 3 3M4 10h16v11H4V10z" />
      </svg>
    ), 
    description: 'Library management system' 
  },
  { 
    id: 'Analytics', 
    label: 'Analytics', 
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ), 
    description: 'Data visualization and analytics dashboard' 
  },
  { 
    id: 'Forms', 
    label: 'Forms', 
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ), 
    description: 'University forms and applications' 
  },
  { 
    id: 'Settings', 
    label: 'Settings', 
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ), 
    description: 'System configuration and preferences' 
  },
]

const MainDashboard: React.FC<MainDashboardProps> = ({ 
  activeView: propActiveView = 'Dashboard',
  onViewChange 
}) => {
  // Use prop activeView if provided, otherwise use local state
  const activeView = propActiveView
  
  const handleViewChange = (view: DashboardView) => {
    onViewChange?.(view)
  }

  const renderDashboardContent = () => {
    switch (activeView) {
      case 'Dashboard':
        return <UMSDashboard />
      case 'Students':
        return <StudentManagement />
      case 'Faculty':
        return <ComingSoonPlaceholder title="Faculty Management" icon="👩‍🏫" />
      case 'Courses':
        return <ComingSoonPlaceholder title="Course Management" icon="📚" />
      case 'Academic':
        return <ComingSoonPlaceholder title="Academic Records" icon="🎓" />
      case 'Financial':
        return <ComingSoonPlaceholder title="Financial Management" icon="💰" />
      case 'Library':
        return <ComingSoonPlaceholder title="Library System" icon="📖" />
      case 'Analytics':
        return <DataVisualizationDemo />
      case 'Forms':
        return <FormsManagement />
      case 'Settings':
        return <ComingSoonPlaceholder title="System Settings" icon="⚙️" />
      default:
        return <UMSDashboard />
    }
  }

  return (
    <div className="min-h-screen bg-background relative">
      {/* Header with Navigation */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-border/50 sticky top-0 z-50 bg-background shadow-sm"
        style={{ 
          backgroundColor: 'hsl(var(--background))',
          backdropFilter: 'none',
          background: 'hsl(var(--background))'
        }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 
                className="text-2xl font-bold text-foreground"
                style={{ color: 'hsl(var(--foreground))' }}
              >
                University Management System
              </h1>
              <p className="text-sm text-muted-foreground">
                {navigationTabs.find(tab => tab.id === activeView)?.description}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 rounded-xl bg-muted/50 text-foreground hover:bg-muted transition-colors"
              >
                🔔
              </motion.button>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-semibold">
                A
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {navigationTabs.map((tab, index) => (
              <motion.button
                key={tab.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleViewChange(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap relative z-10',
                  activeView === tab.id
                    ? 'text-background'
                    : 'hover:bg-accent hover:text-accent-foreground'
                )}
                whileHover={activeView === tab.id ? {} : { scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="flex items-center justify-center">{tab.icon}</span>
                {tab.label}
                {activeView === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-foreground rounded-xl -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </motion.header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 py-8 relative z-10 bg-background">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="relative z-10"
          >
            {renderDashboardContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Background Effects */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-muted/20 rounded-full blur-3xl animate-pulse-soft"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-pulse-soft animate-delay-100"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-university-gold-500/5 rounded-full blur-3xl animate-float"></div>
      </div>
    </div>
  )
}

interface ComingSoonPlaceholderProps {
  title: string
  icon: string
}

const ComingSoonPlaceholder: React.FC<ComingSoonPlaceholderProps> = ({ title, icon }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6"
    >
      <div className="text-8xl mb-4 animate-float">{icon}</div>
      <div className="space-y-2">
        <h2 className="text-3xl font-bold">{title}</h2>
        <p className="text-muted-foreground text-lg max-w-md">
          This feature is coming soon! We're working hard to bring you the best university management experience.
        </p>
      </div>
      <div className="glass-card p-6 max-w-lg">
        <h3 className="font-semibold mb-3">What to expect:</h3>
        <ul className="text-sm text-muted-foreground space-y-2 text-left">
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-foreground rounded-full"></span>
            Intuitive and modern interface design
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-secondary rounded-full"></span>
            Real-time data synchronization
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-university-gold-500 rounded-full"></span>
            Advanced filtering and search capabilities
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-success-500 rounded-full"></span>
            Comprehensive reporting tools
          </li>
        </ul>
      </div>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="px-6 py-3 bg-muted/50 text-foreground rounded-xl hover:bg-muted transition-colors font-medium"
      >
        Get Notified When Available
      </motion.button>
    </motion.div>
  )
}

export default MainDashboard