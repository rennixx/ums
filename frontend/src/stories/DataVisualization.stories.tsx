import type { Meta, StoryObj } from '@storybook/react'
import { BarChart, PieChart, DataTable } from '../components/ui/DataVisualization'

const meta: Meta<typeof BarChart> = {
  title: 'University/Analytics/DataVisualization',
  component: BarChart,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Interactive data visualization components with smooth animations, hover effects, and university branding.',
      },
    },
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof meta>

const sampleBarData = [
  { label: 'Computer Science', value: 450, color: '#3b82f6' },
  { label: 'Mathematics', value: 320, color: '#8b5cf6' },
  { label: 'Physics', value: 280, color: '#06b6d4' },
  { label: 'Chemistry', value: 190, color: '#10b981' },
  { label: 'Biology', value: 350, color: '#f59e0b' },
]

const samplePieData = [
  { label: 'Undergraduate', value: 1200, color: '#3b82f6' },
  { label: 'Graduate', value: 400, color: '#8b5cf6' },
  { label: 'PhD', value: 200, color: '#06b6d4' },
  { label: 'Research', value: 150, color: '#10b981' },
]

const sampleTableData = [
  { id: 1, name: 'John Doe', department: 'Computer Science', gpa: 3.8, status: 'Active' },
  { id: 2, name: 'Jane Smith', department: 'Mathematics', gpa: 3.9, status: 'Active' },
  { id: 3, name: 'Bob Johnson', department: 'Physics', gpa: 3.7, status: 'Active' },
  { id: 4, name: 'Alice Brown', department: 'Chemistry', gpa: 3.6, status: 'Inactive' },
  { id: 5, name: 'Charlie Wilson', department: 'Biology', gpa: 3.5, status: 'Active' },
]

const tableColumns = [
  { key: 'name', label: 'Name' },
  { key: 'department', label: 'Department' },
  { key: 'gpa', label: 'GPA' },
  { key: 'status', label: 'Status' },
]

export const StudentEnrollmentChart: Story = {
  render: () => (
    <div className="p-6 bg-background min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Student Enrollment Analytics
          </h1>
          <p className="text-muted-foreground mt-2">Interactive data visualization for university management</p>
        </div>
        
        <div className="grid gap-6">
          <div className="bg-card p-6 rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">Students by Department</h2>
            <BarChart 
              data={sampleBarData}
              height={300}
              animated={true}
              interactive={true}
              theme="university"
            />
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-card p-6 rounded-lg border">
              <h2 className="text-xl font-semibold mb-4">Student Distribution</h2>
              <PieChart 
                data={samplePieData}
                height={300}
                animated={true}
                interactive={true}
                theme="primary"
              />
            </div>
            
            <div className="bg-card p-6 rounded-lg border">
              <h2 className="text-xl font-semibold mb-4">Top Students</h2>
              <DataTable 
                data={sampleTableData}
                columns={tableColumns}
                searchable={true}
                sortable={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  ),
}

export const DepartmentMetrics: Story = {
  render: () => (
    <div className="p-6 bg-background">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Department Performance Metrics
          </h1>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-card p-6 rounded-lg border">
            <h2 className="text-lg font-semibold mb-4">Enrollment Trends</h2>
            <BarChart 
              data={sampleBarData}
              height={250}
              animated={true}
              theme="secondary"
            />
          </div>
          
          <div className="bg-card p-6 rounded-lg border">
            <h2 className="text-lg font-semibold mb-4">Student Types</h2>
            <PieChart 
              data={samplePieData}
              height={180}
              animated={true}
              theme="university"
            />
            <div className="mt-4 space-y-2">
              {samplePieData.map((item, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-muted-foreground">{item.label}: {item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  ),
}