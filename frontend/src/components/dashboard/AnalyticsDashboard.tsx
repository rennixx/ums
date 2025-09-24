'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import { cn } from '@/lib/utils'

// Mock data for charts
const enrollmentData = [
  { name: 'Computer Science', students: 850, growth: 15 },
  { name: 'Engineering', students: 720, growth: 8 },
  { name: 'Business', students: 650, growth: 12 },
  { name: 'Medicine', students: 480, growth: 5 },
  { name: 'Arts & Sciences', students: 920, growth: 10 },
  { name: 'Law', students: 320, growth: 18 },
]

const performanceData = [
  { month: 'Jan', gpa: 3.2, satisfaction: 85 },
  { month: 'Feb', gpa: 3.3, satisfaction: 87 },
  { month: 'Mar', gpa: 3.4, satisfaction: 89 },
  { month: 'Apr', gpa: 3.3, satisfaction: 86 },
  { month: 'May', gpa: 3.5, satisfaction: 91 },
  { month: 'Jun', gpa: 3.6, satisfaction: 93 },
]

const departmentDistribution = [
  { name: 'STEM', value: 45, color: '#3B82F6' },
  { name: 'Liberal Arts', value: 25, color: '#8B5CF6' },
  { name: 'Business', value: 20, color: '#F59E0B' },
  { name: 'Health Sciences', value: 10, color: '#10B981' },
]

interface ChartCardProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  className?: string
}

const ChartCard: React.FC<ChartCardProps> = ({ title, subtitle, children, className }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn('glass-card p-6', className)}
    >
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-1">{title}</h3>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="h-80">
        {children}
      </div>
    </motion.div>
  )
}

// Custom tooltip component for charts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-3 border-primary/20 shadow-elevated-lg">
        <p className="font-medium text-sm mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-xs" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
            {entry.name === 'growth' && '%'}
            {entry.name === 'gpa' && ' GPA'}
            {entry.name === 'satisfaction' && '%'}
          </p>
        ))}
      </div>
    )
  }
  return null
}

const AnalyticsDashboard: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold mb-2">University Analytics</h2>
          <p className="text-muted-foreground">Real-time insights and performance metrics</p>
        </div>
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors text-sm font-medium"
          >
            Export Data
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 bg-secondary/10 text-secondary rounded-xl hover:bg-secondary/20 transition-colors text-sm font-medium"
          >
            Custom Report
          </motion.button>
        </div>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Enrollment by Department */}
        <ChartCard
          title="Enrollment by Department"
          subtitle="Current academic year with growth rates"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={enrollmentData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="students" 
                fill="hsl(var(--primary))" 
                radius={[4, 4, 0, 0]}
                className="hover:opacity-80"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Academic Performance Trends */}
        <ChartCard
          title="Academic Performance Trends"
          subtitle="GPA and satisfaction rates over time"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performanceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="gpa" 
                stroke="hsl(var(--primary))" 
                strokeWidth={3}
                dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
              />
              <Line 
                type="monotone" 
                dataKey="satisfaction" 
                stroke="hsl(var(--secondary))" 
                strokeWidth={3}
                dot={{ fill: 'hsl(var(--secondary))', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: 'hsl(var(--secondary))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Department Distribution and Additional Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Department Distribution */}
        <ChartCard
          title="Department Distribution"
          subtitle="Student enrollment breakdown"
          className="lg:col-span-1"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={departmentDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {departmentDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {departmentDistribution.map((entry, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: entry.color }}
                />
                <span className="flex-1">{entry.name}</span>
                <span className="font-medium">{entry.value}%</span>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Performance Metrics */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-semibold mb-4">Key Performance Indicators</h3>
            <div className="grid grid-cols-2 gap-6">
              {[
                { label: 'Retention Rate', value: '94.2%', change: '+2.1%', positive: true },
                { label: 'Employment Rate', value: '87.5%', change: '+1.8%', positive: true },
                { label: 'Student Satisfaction', value: '4.6/5', change: '+0.3', positive: true },
                { label: 'Faculty Ratio', value: '1:14', change: '-0.5', positive: true },
              ].map((metric, index) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1, duration: 0.3 }}
                  className="p-4 rounded-xl bg-gradient-to-br from-primary/5 to-secondary/5 border border-border/50"
                >
                  <p className="text-sm text-muted-foreground mb-1">{metric.label}</p>
                  <div className="flex items-end gap-2">
                    <span className="text-2xl font-bold">{metric.value}</span>
                    <span className={cn(
                      'text-xs px-2 py-1 rounded-full',
                      metric.positive
                        ? 'text-success-700 bg-success-100 dark:text-success-400 dark:bg-success-900/20'
                        : 'text-error-700 bg-error-100 dark:text-error-400 dark:bg-error-900/20'
                    )}>
                      {metric.change}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Quick Insights */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-semibold mb-4">Quick Insights</h3>
            <div className="space-y-3">
              {[
                { insight: 'Computer Science enrollment increased by 15% this semester', icon: '📈', color: 'text-success-600' },
                { insight: 'Student satisfaction reached an all-time high of 93%', icon: '🎯', color: 'text-primary' },
                { insight: 'New faculty positions reduced student-to-teacher ratio', icon: '👩‍🏫', color: 'text-secondary' },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.3 }}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <span className="text-lg">{item.icon}</span>
                  <p className="text-sm flex-1">{item.insight}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsDashboard