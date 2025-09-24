'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

// Mock student data
const mockStudents = [
  {
    id: 1,
    studentId: 'STU001',
    name: 'Alice Johnson',
    email: 'alice.johnson@university.edu',
    major: 'Computer Science',
    year: 'Senior',
    gpa: 3.8,
    status: 'Active',
    enrollmentDate: '2021-09-01',
    avatar: 'AJ',
    credits: 118,
    phone: '+1 (555) 123-4567',
  },
  {
    id: 2,
    studentId: 'STU002',
    name: 'Robert Chen',
    email: 'robert.chen@university.edu',
    major: 'Engineering',
    year: 'Junior',
    gpa: 3.6,
    status: 'Active',
    enrollmentDate: '2022-09-01',
    avatar: 'RC',
    credits: 89,
    phone: '+1 (555) 234-5678',
  },
  {
    id: 3,
    studentId: 'STU003',
    name: 'Sarah Williams',
    email: 'sarah.williams@university.edu',
    major: 'Business Administration',
    year: 'Sophomore',
    gpa: 3.9,
    status: 'Active',
    enrollmentDate: '2023-09-01',
    avatar: 'SW',
    credits: 62,
    phone: '+1 (555) 345-6789',
  },
  {
    id: 4,
    studentId: 'STU004',
    name: 'Michael Davis',
    email: 'michael.davis@university.edu',
    major: 'Medicine',
    year: 'Graduate',
    gpa: 3.7,
    status: 'Active',
    enrollmentDate: '2020-09-01',
    avatar: 'MD',
    credits: 145,
    phone: '+1 (555) 456-7890',
  },
  {
    id: 5,
    studentId: 'STU005',
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@university.edu',
    major: 'Arts & Sciences',
    year: 'Freshman',
    gpa: 3.5,
    status: 'Probation',
    enrollmentDate: '2024-09-01',
    avatar: 'ER',
    credits: 28,
    phone: '+1 (555) 567-8901',
  },
]

interface Student {
  id: number
  studentId: string
  name: string
  email: string
  major: string
  year: string
  gpa: number
  status: string
  enrollmentDate: string
  avatar: string
  credits: number
  phone: string
}

interface StudentCardProps {
  student: Student
  onEdit: (student: Student) => void
  onView: (student: Student) => void
  index: number
}

const StudentCard: React.FC<StudentCardProps> = ({ student, onEdit, onView, index }) => {
  const statusColors = {
    Active: 'bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-400',
    Probation: 'bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-400',
    Inactive: 'bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-400',
  }

  const yearColors = {
    Freshman: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
    Sophomore: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
    Junior: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400',
    Senior: 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
    Graduate: 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className="group"
    >
      <Card className="p-6 hover:shadow-elevated-lg transition-all duration-300 hover:-translate-y-1">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-sm font-semibold">
              {student.avatar}
            </div>
            <div>
              <h3 className="font-semibold text-lg">{student.name}</h3>
              <p className="text-sm text-muted-foreground">{student.studentId}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className={cn(
              'px-2 py-1 text-xs rounded-full font-medium',
              statusColors[student.status as keyof typeof statusColors]
            )}>
              {student.status}
            </span>
            <span className={cn(
              'px-2 py-1 text-xs rounded-full font-medium',
              yearColors[student.year as keyof typeof yearColors]
            )}>
              {student.year}
            </span>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Major</span>
            <span className="text-sm font-medium">{student.major}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">GPA</span>
            <span className="text-sm font-bold">{student.gpa.toFixed(1)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Credits</span>
            <span className="text-sm font-medium">{student.credits}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Email</span>
            <span className="text-sm truncate max-w-48">{student.email}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onView(student)}
            className="flex-1"
          >
            View Details
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => onEdit(student)}
            className="flex-1"
          >
            Edit
          </Button>
        </div>
      </Card>
    </motion.div>
  )
}

interface StudentModalProps {
  student: Student | null
  isOpen: boolean
  onClose: () => void
  mode: 'view' | 'edit'
}

const StudentModal: React.FC<StudentModalProps> = ({ student, isOpen, onClose, mode }) => {
  const [formData, setFormData] = useState<Student>(student || {} as Student)

  React.useEffect(() => {
    if (student) {
      setFormData(student)
    }
  }, [student])

  if (!student) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-4 md:inset-8 lg:inset-16 z-50 overflow-auto"
          >
            <Card className="max-w-2xl mx-auto p-8 glass-card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">
                  {mode === 'view' ? 'Student Details' : 'Edit Student'}
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="w-8 h-8 p-0"
                >
                  ✕
                </Button>
              </div>

              <div className="space-y-6">
                {/* Student Avatar and Basic Info */}
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-xl font-bold">
                    {student.avatar}
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold">{student.name}</h3>
                    <p className="text-muted-foreground">{student.studentId}</p>
                    <div className="flex gap-2">
                      <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
                        {student.status}
                      </span>
                      <span className="px-2 py-1 text-xs rounded-full bg-secondary/10 text-secondary">
                        {student.year}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Full Name</label>
                    <Input
                      value={mode === 'edit' ? formData.name : student.name}
                      onChange={(e) => mode === 'edit' && setFormData({...formData, name: e.target.value})}
                      disabled={mode === 'view'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Student ID</label>
                    <Input
                      value={student.studentId}
                      disabled
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      value={mode === 'edit' ? formData.email : student.email}
                      onChange={(e) => mode === 'edit' && setFormData({...formData, email: e.target.value})}
                      disabled={mode === 'view'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Phone</label>
                    <Input
                      value={mode === 'edit' ? formData.phone : student.phone}
                      onChange={(e) => mode === 'edit' && setFormData({...formData, phone: e.target.value})}
                      disabled={mode === 'view'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Major</label>
                    <Input
                      value={mode === 'edit' ? formData.major : student.major}
                      onChange={(e) => mode === 'edit' && setFormData({...formData, major: e.target.value})}
                      disabled={mode === 'view'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Academic Year</label>
                    <Input
                      value={mode === 'edit' ? formData.year : student.year}
                      onChange={(e) => mode === 'edit' && setFormData({...formData, year: e.target.value})}
                      disabled={mode === 'view'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">GPA</label>
                    <Input
                      value={mode === 'edit' ? formData.gpa : student.gpa}
                      onChange={(e) => mode === 'edit' && setFormData({...formData, gpa: parseFloat(e.target.value)})}
                      disabled={mode === 'view'}
                      type="number"
                      step="0.1"
                      min="0"
                      max="4.0"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Total Credits</label>
                    <Input
                      value={mode === 'edit' ? formData.credits : student.credits}
                      onChange={(e) => mode === 'edit' && setFormData({...formData, credits: parseInt(e.target.value)})}
                      disabled={mode === 'view'}
                      type="number"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                  {mode === 'edit' ? (
                    <>
                      <Button variant="outline" onClick={onClose} className="flex-1">
                        Cancel
                      </Button>
                      <Button className="flex-1">
                        Save Changes
                      </Button>
                    </>
                  ) : (
                    <Button variant="outline" onClick={onClose} className="flex-1">
                      Close
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

const StudentManagement: React.FC = () => {
  const [students] = useState(mockStudents)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [modalMode, setModalMode] = useState<'view' | 'edit'>('view')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState('All')
  const [filterYear, setFilterYear] = useState('All')

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.major.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = filterStatus === 'All' || student.status === filterStatus
    const matchesYear = filterYear === 'All' || student.year === filterYear
    
    return matchesSearch && matchesStatus && matchesYear
  })

  const handleViewStudent = (student: Student) => {
    setSelectedStudent(student)
    setModalMode('view')
    setIsModalOpen(true)
  }

  const handleEditStudent = (student: Student) => {
    setSelectedStudent(student)
    setModalMode('edit')
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedStudent(null)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-2xl font-bold mb-2">Student Management</h2>
          <p className="text-muted-foreground">Manage and track student information and academic progress</p>
        </div>
        <Button className="sm:w-auto">
          Add New Student
        </Button>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col lg:flex-row gap-4"
      >
        <div className="flex-1">
          <Input
            placeholder="Search students by name, ID, email, or major..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-border bg-background text-sm"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Probation">Probation</option>
            <option value="Inactive">Inactive</option>
          </select>
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="px-3 py-2 rounded-xl border border-border bg-background text-sm"
          >
            <option value="All">All Years</option>
            <option value="Freshman">Freshman</option>
            <option value="Sophomore">Sophomore</option>
            <option value="Junior">Junior</option>
            <option value="Senior">Senior</option>
            <option value="Graduate">Graduate</option>
          </select>
        </div>
      </motion.div>

      {/* Results Summary */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-sm text-muted-foreground"
      >
        Showing {filteredStudents.length} of {students.length} students
      </motion.div>

      {/* Student Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStudents.map((student, index) => (
          <StudentCard
            key={student.id}
            student={student}
            onEdit={handleEditStudent}
            onView={handleViewStudent}
            index={index}
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredStudents.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center py-12"
        >
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold mb-2">No students found</h3>
          <p className="text-muted-foreground">Try adjusting your search criteria or filters</p>
        </motion.div>
      )}

      {/* Student Modal */}
      <StudentModal
        student={selectedStudent}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        mode={modalMode}
      />
    </div>
  )
}

export default StudentManagement