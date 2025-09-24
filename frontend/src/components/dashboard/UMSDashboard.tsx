'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// Mock data for demonstration
const mockData = {
  stats: [
    {
      label: 'Total Students',
      value: '12,847',
      change: '+5.4%',
      trend: 'up' as const,
      icon: '👥',
      color: 'primary' as const,
    },
    {
      label: 'Active Courses',
      value: '342',
      change: '+2.1%',
      trend: 'up' as const,
      icon: '📚',
      color: 'secondary' as const,
    },
    {
      label: 'Faculty Members',
      value: '1,248',
      change: '+1.8%',
      trend: 'up' as const,
      icon: '👩‍🏫',
      color: 'success' as const,
    },
    {
      label: 'Graduation Rate',
      value: '94.2%',
      change: '+0.7%',
      trend: 'up' as const,
      icon: '🎓',
      color: 'warning' as const,
    },
  ],
  recentActivities: [
    {
      id: 1,
      type: 'enrollment',
      title: 'New Student Enrollment',
      description: 'Sarah Johnson enrolled in Computer Science',
      time: '2 minutes ago',
      avatar: 'SJ',
    },
    {
      id: 2,
      type: 'grade',
      title: 'Grade Submitted',
      description: 'Dr. Smith submitted grades for CS101',
      time: '15 minutes ago',
      avatar: 'DS',
    },
    {
      id: 3,
      type: 'course',
      title: 'Course Updated',
      description: 'Mathematics 201 syllabus updated',
      time: '1 hour ago',
      avatar: 'MA',
    },
  ],
  upcomingEvents: [
    {
      id: 1,
      title: 'Registration Deadline',
      date: 'March 15, 2024',
      type: 'deadline',
      priority: 'high',
    },
    {
      id: 2,
      title: 'Spring Break',
      date: 'March 18-25, 2024',
      type: 'break',
      priority: 'medium',
    },
    {
      id: 3,
      title: 'Final Exams',
      date: 'May 1-8, 2024',
      type: 'exam',
      priority: 'high',
    },
  ],
}

interface StatCardProps {
  label: string
  value: string
  change: string
  trend: 'up' | 'down'
  icon: string
  color: 'primary' | 'secondary' | 'success' | 'warning'
  index: number
}

const StatCard: React.FC<StatCardProps> = ({ 
  label, 
  value, 
  change, 
  trend, 
  icon, 
  color, 
  index 
}) => {
  const colorClasses = {
    primary: 'from-primary/20 to-primary/5 border-primary/20',
    secondary: 'from-secondary/20 to-secondary/5 border-secondary/20',
    success: 'from-success-500/20 to-success-500/5 border-success-500/20',
    warning: 'from-warning-500/20 to-warning-500/5 border-warning-500/20',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="group"
    >
      <div className={cn(
        'glass-card p-6 bg-gradient-to-br border transition-all duration-300 hover:shadow-elevated-lg hover:-translate-y-1',
        colorClasses[color]
      )}>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <div className="space-y-1">
              <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
              <div className="flex items-center gap-1">
                <span className={cn(
                  'text-xs font-medium px-2 py-1 rounded-full',
                  trend === 'up' 
                    ? 'text-success-700 bg-success-100 dark:text-success-400 dark:bg-success-900/20'
                    : 'text-error-700 bg-error-100 dark:text-error-400 dark:bg-error-900/20'
                )}>
                  {trend === 'up' ? '↗' : '↘'} {change}
                </span>
                <span className="text-xs text-muted-foreground">from last month</span>
              </div>
            </div>
          </div>
          <div className="text-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-300">
            {icon}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

interface ActivityItemProps {
  activity: typeof mockData.recentActivities[0]
  index: number
}

const ActivityItem: React.FC<ActivityItemProps> = ({ activity, index }) => {
  const typeColors = {
    enrollment: 'bg-primary/10 text-primary',
    grade: 'bg-secondary/10 text-secondary',
    course: 'bg-warning-500/10 text-warning-600',
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className="flex items-start gap-4 p-4 rounded-xl hover:bg-accent/50 transition-colors duration-200"
    >
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-sm font-semibold">
        {activity.avatar}
      </div>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <h4 className="font-medium text-sm">{activity.title}</h4>
          <span className={cn(
            'px-2 py-1 text-xs rounded-full',
            typeColors[activity.type as keyof typeof typeColors]
          )}>
            {activity.type}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{activity.description}</p>
        <p className="text-xs text-muted-foreground">{activity.time}</p>
      </div>
    </motion.div>
  )
}

const UMSDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Grid */}
        <section>
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xl font-semibold mb-6"
          >
            Overview
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {mockData.stats.map((stat, index) => (
              <StatCard key={stat.label} {...stat} index={index} />
            ))}
          </div>
        </section>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activities */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="lg:col-span-2"
          >
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Activities</h3>
              <div className="space-y-2">
                {mockData.recentActivities.map((activity, index) => (
                  <ActivityItem key={activity.id} activity={activity} index={index} />
                ))}
              </div>
            </div>
          </motion.section>

          {/* Upcoming Events */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Upcoming Events</h3>
              <div className="space-y-4">
                {mockData.upcomingEvents.map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.3 }}
                    className="p-4 rounded-xl border border-border/50 hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h4 className="font-medium text-sm">{event.title}</h4>
                        <p className="text-xs text-muted-foreground">{event.date}</p>
                      </div>
                      <span className={cn(
                        'w-2 h-2 rounded-full',
                        event.priority === 'high' ? 'bg-error-500' : 'bg-warning-500'
                      )} />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>
        </div>

        {/* Quick Actions */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <h2 className="text-xl font-semibold mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Add Student', icon: '👤', color: 'primary' },
              { label: 'Create Course', icon: '📖', color: 'secondary' },
              { label: 'Generate Report', icon: '📊', color: 'success' },
              { label: 'Send Notification', icon: '📢', color: 'warning' },
            ].map((action, index) => (
              <motion.button
                key={action.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + index * 0.1, duration: 0.3 }}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="glass-card p-6 text-center space-y-2 transition-all duration-300 hover:shadow-elevated-lg group"
              >
                <div className="text-2xl group-hover:scale-110 transition-transform duration-300">
                  {action.icon}
                </div>
                <span className="text-sm font-medium">{action.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.section>
      </main>
    </div>
  )
}

export default UMSDashboard