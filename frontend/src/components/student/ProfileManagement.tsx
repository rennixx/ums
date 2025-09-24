import React, { useState, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useStudentStore } from '@/stores/studentStore'
import { mockAPI } from '@/lib/queryClient'
import { cn } from '@/lib/utils'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

// Validation Schemas
const personalInfoSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  studentId: z.string().min(1, 'Student ID is required'),
})

const addressSchema = z.object({
  street: z.string().min(5, 'Street address must be at least 5 characters'),
  city: z.string().min(2, 'City must be at least 2 characters'),
  state: z.string().min(2, 'State must be at least 2 characters'),
  zipCode: z.string().min(5, 'ZIP code must be at least 5 characters'),
  country: z.string().min(2, 'Country must be at least 2 characters'),
})

const emergencyContactSchema = z.object({
  name: z.string().min(2, 'Contact name must be at least 2 characters'),
  relationship: z.string().min(1, 'Relationship is required'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
})

const academicInfoSchema = z.object({
  major: z.string().min(1, 'Major is required'),
  minor: z.string().optional(),
  advisorName: z.string().min(1, 'Advisor name is required'),
  expectedGraduation: z.string().min(1, 'Expected graduation date is required'),
})

// Types
type PersonalInfo = z.infer<typeof personalInfoSchema>
type Address = z.infer<typeof addressSchema>
type EmergencyContact = z.infer<typeof emergencyContactSchema>
type AcademicInfo = z.infer<typeof academicInfoSchema>

// Image Cropper Component
interface ImageCropperProps {
  src: string
  onCropComplete: (croppedImage: string) => void
  onCancel: () => void
}

const ImageCropper: React.FC<ImageCropperProps> = ({ src, onCropComplete, onCancel }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 200, height: 200 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setDragStart({ x: e.clientX - crop.x, y: e.clientY - crop.y })
  }

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return
    
    const newX = Math.max(0, Math.min(400 - crop.width, e.clientX - dragStart.x))
    const newY = Math.max(0, Math.min(400 - crop.height, e.clientY - dragStart.y))
    
    setCrop(prev => ({ ...prev, x: newX, y: newY }))
  }, [isDragging, dragStart, crop.width, crop.height])

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleCrop = () => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      canvas.width = crop.width
      canvas.height = crop.height
      
      ctx.drawImage(
        img,
        crop.x, crop.y, crop.width, crop.height,
        0, 0, crop.width, crop.height
      )
      
      const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.8)
      onCropComplete(croppedDataUrl)
    }
    img.src = src
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="bg-background rounded-2xl p-6 max-w-md w-full shadow-2xl border"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ type: "spring", bounce: 0.3 }}
        >
          <h3 className="text-xl font-bold text-foreground mb-4">Crop Profile Picture</h3>
          
          <div className="relative mb-6">
            <img src={src} alt="Profile" className="w-full h-80 object-cover rounded-lg" />
            
            {/* Crop Overlay */}
            <div
              className="absolute border-2 border-primary bg-primary/20 cursor-move"
              style={{
                left: crop.x,
                top: crop.y,
                width: crop.width,
                height: crop.height,
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
            >
              <div className="absolute inset-0 border border-white/50" />
            </div>
          </div>

          <div className="flex gap-3">
            <motion.button
              className="flex-1 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCrop}
            >
              ✓ Apply Crop
            </motion.button>
            <motion.button
              className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-lg transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onCancel}
            >
              Cancel
            </motion.button>
          </div>

          <canvas ref={canvasRef} className="hidden" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

// Profile Picture Upload Component
interface ProfilePictureUploadProps {
  currentImage?: string
  onImageUpdate: (newImage: string) => void
}

const ProfilePictureUpload: React.FC<ProfilePictureUploadProps> = ({ 
  currentImage, 
  onImageUpdate 
}) => {
  const [showCropper, setShowCropper] = useState(false)
  const [tempImage, setTempImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      setTempImage(reader.result as string)
      setShowCropper(true)
    }
    reader.readAsDataURL(file)
  }

  const handleCropComplete = (croppedImage: string) => {
    onImageUpdate(croppedImage)
    setShowCropper(false)
    setTempImage(null)
  }

  const handleCropCancel = () => {
    setShowCropper(false)
    setTempImage(null)
  }

  return (
    <div className="relative">
      <motion.div
        className="relative w-32 h-32 mx-auto mb-4 group cursor-pointer"
        whileHover={{ scale: 1.05 }}
        onClick={() => fileInputRef.current?.click()}
      >
        {currentImage ? (
          <img
            src={currentImage}
            alt="Profile"
            className="w-full h-full object-cover rounded-full border-4 border-border shadow-lg"
          />
        ) : (
          <div className="w-full h-full rounded-full border-4 border-dashed border-border flex items-center justify-center bg-muted">
            <span className="text-4xl">👤</span>
          </div>
        )}
        
        {/* Upload Overlay */}
        <motion.div
          className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          whileHover={{ scale: 1.05 }}
        >
          <span className="text-white font-semibold text-sm">📷 Change</span>
        </motion.div>
      </motion.div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {showCropper && tempImage && (
        <ImageCropper
          src={tempImage}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}
    </div>
  )
}

// Form Section Component
interface FormSectionProps {
  title: string
  icon: string
  children: React.ReactNode
  isOpen: boolean
  onToggle: () => void
}

const FormSection: React.FC<FormSectionProps> = ({ 
  title, 
  icon, 
  children, 
  isOpen, 
  onToggle 
}) => {
  return (
    <motion.div
      className="rounded-2xl backdrop-blur-xl border border-border/20 bg-background/60 overflow-hidden"
      layout
    >
      <motion.button
        className="w-full p-6 flex items-center justify-between text-left hover:bg-muted/20 transition-colors"
        onClick={onToggle}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{icon}</span>
          <span className="text-xl font-semibold text-foreground">{title}</span>
        </div>
        
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className="text-muted-foreground"
        >
          ▼
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-border/20"
          >
            <div className="p-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// Input Field Component
interface InputFieldProps {
  label: string
  name: string
  type?: string
  placeholder?: string
  register: any
  error?: string
  icon?: string
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  name,
  type = 'text',
  placeholder,
  register,
  error,
  icon
}) => {
  return (
    <motion.div
      className="space-y-2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <label className="text-sm font-semibold text-foreground flex items-center gap-2">
        {icon && <span>{icon}</span>}
        {label}
      </label>
      
      <motion.input
        type={type}
        placeholder={placeholder}
        {...register(name)}
        className={cn(
          'w-full px-4 py-3 rounded-lg bg-background border transition-all',
          'focus:outline-none focus:ring-2 focus:ring-primary/50',
          error ? 'border-red-500' : 'border-border/50 focus:border-primary/50'
        )}
        whileFocus={{ scale: 1.02 }}
      />
      
      <AnimatePresence>
        {error && (
          <motion.p
            className="text-red-500 text-xs"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// Progress Indicator Component
interface ProgressIndicatorProps {
  completedSections: number
  totalSections: number
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ 
  completedSections, 
  totalSections 
}) => {
  const percentage = (completedSections / totalSections) * 100

  return (
    <motion.div
      className="mb-8 p-6 rounded-2xl backdrop-blur-xl border border-border/20 bg-gradient-to-r from-primary/5 to-secondary/5"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold text-foreground">Profile Completion</h3>
        <span className="text-2xl font-bold text-primary">{Math.round(percentage)}%</span>
      </div>
      
      <div className="relative">
        <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        
        {/* Progress Markers */}
        <div className="absolute inset-0 flex justify-between items-center px-1">
          {Array.from({ length: totalSections }).map((_, index) => (
            <div
              key={index}
              className={cn(
                "w-1 h-5 rounded-full transition-all duration-500",
                index < completedSections 
                  ? "bg-white shadow-lg" 
                  : "bg-white/30"
              )}
            />
          ))}
        </div>
      </div>
      
      <p className="text-sm text-muted-foreground mt-2">
        {completedSections} of {totalSections} sections completed
      </p>
    </motion.div>
  )
}

// Main Profile Management Component
export const ProfileManagement: React.FC = () => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    personal: true,
    address: false,
    emergency: false,
    academic: false,
  })
  
  const { addNotification } = useStudentStore()
  const queryClient = useQueryClient()

  // Queries
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: mockAPI.getProfile,
  })

  // Forms
  const personalForm = useForm<PersonalInfo>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: profile ? {
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      phone: profile.phone,
      dateOfBirth: profile.dateOfBirth,
      studentId: profile.studentId,
    } : undefined,
  })

  const addressForm = useForm<Address>({
    resolver: zodResolver(addressSchema),
    defaultValues: profile?.address,
  })

  const emergencyForm = useForm<EmergencyContact>({
    resolver: zodResolver(emergencyContactSchema),
    defaultValues: profile?.emergencyContact,
  })

  const academicForm = useForm<AcademicInfo>({
    resolver: zodResolver(academicInfoSchema),
    defaultValues: profile?.academicInfo,
  })

  // Mutations
  const updateProfileMutation = useMutation({
    mutationFn: mockAPI.updateProfile,
    onSuccess: () => {
      addNotification({
        type: 'success',
        title: 'Profile Updated!',
        message: 'Your profile has been updated successfully.',
        timestamp: new Date().toISOString(),
        read: false,
      })
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
    onError: () => {
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'There was an error updating your profile.',
        timestamp: new Date().toISOString(),
        read: false,
      })
    },
  })

  // Section toggle handler
  const toggleSection = (section: string) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  // Form submission handlers
  const handlePersonalSubmit = (data: PersonalInfo) => {
    updateProfileMutation.mutate({ section: 'personal', data })
  }

  const handleAddressSubmit = (data: Address) => {
    updateProfileMutation.mutate({ section: 'address', data })
  }

  const handleEmergencySubmit = (data: EmergencyContact) => {
    updateProfileMutation.mutate({ section: 'emergency', data })
  }

  const handleAcademicSubmit = (data: AcademicInfo) => {
    updateProfileMutation.mutate({ section: 'academic', data })
  }

  const handleImageUpdate = (newImage: string) => {
    updateProfileMutation.mutate({ section: 'profilePicture', data: { profilePicture: newImage } })
  }

  // Calculate completion
  const completedSections = useMemo(() => {
    let count = 0
    if (personalForm.formState.isValid) count++
    if (addressForm.formState.isValid) count++
    if (emergencyForm.formState.isValid) count++
    if (academicForm.formState.isValid) count++
    return count
  }, [
    personalForm.formState.isValid,
    addressForm.formState.isValid,
    emergencyForm.formState.isValid,
    academicForm.formState.isValid
  ])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="w-16 h-16 mx-auto mb-4 relative">
            <div className="w-full h-full border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <div className="absolute inset-2 border-4 border-secondary/30 border-b-secondary rounded-full animate-spin" 
                 style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          </div>
          <h2 className="text-xl font-semibold text-foreground">Loading profile...</h2>
          <p className="text-muted-foreground">Setting up your information</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent mb-4">
            Profile Management 👤
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Manage your personal information and academic details
          </p>
        </motion.div>

        {/* Profile Picture */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <ProfilePictureUpload
            currentImage={profile?.profilePicture}
            onImageUpdate={handleImageUpdate}
          />
          <h2 className="text-2xl font-bold text-foreground">
            {profile?.firstName} {profile?.lastName}
          </h2>
          <p className="text-muted-foreground">Student ID: {profile?.studentId}</p>
        </motion.div>

        {/* Progress Indicator */}
        <ProgressIndicator completedSections={completedSections} totalSections={4} />

        {/* Form Sections */}
        <div className="space-y-6">
          {/* Personal Information */}
          <FormSection
            title="Personal Information"
            icon="👤"
            isOpen={openSections.personal}
            onToggle={() => toggleSection('personal')}
          >
            <form onSubmit={personalForm.handleSubmit(handlePersonalSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="First Name"
                  name="firstName"
                  icon="👤"
                  register={personalForm.register}
                  error={personalForm.formState.errors.firstName?.message}
                />
                <InputField
                  label="Last Name"
                  name="lastName"
                  icon="👤"
                  register={personalForm.register}
                  error={personalForm.formState.errors.lastName?.message}
                />
              </div>
              
              <InputField
                label="Email Address"
                name="email"
                type="email"
                icon="📧"
                register={personalForm.register}
                error={personalForm.formState.errors.email?.message}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  icon="📞"
                  register={personalForm.register}
                  error={personalForm.formState.errors.phone?.message}
                />
                <InputField
                  label="Date of Birth"
                  name="dateOfBirth"
                  type="date"
                  icon="🎂"
                  register={personalForm.register}
                  error={personalForm.formState.errors.dateOfBirth?.message}
                />
              </div>
              
              <InputField
                label="Student ID"
                name="studentId"
                icon="🆔"
                register={personalForm.register}
                error={personalForm.formState.errors.studentId?.message}
              />

              <motion.button
                type="submit"
                className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-all disabled:opacity-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Updating...
                  </div>
                ) : (
                  '✓ Update Personal Information'
                )}
              </motion.button>
            </form>
          </FormSection>

          {/* Address Information */}
          <FormSection
            title="Address Information"
            icon="🏠"
            isOpen={openSections.address}
            onToggle={() => toggleSection('address')}
          >
            <form onSubmit={addressForm.handleSubmit(handleAddressSubmit)} className="space-y-4">
              <InputField
                label="Street Address"
                name="street"
                icon="🏠"
                register={addressForm.register}
                error={addressForm.formState.errors.street?.message}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="City"
                  name="city"
                  icon="🏙️"
                  register={addressForm.register}
                  error={addressForm.formState.errors.city?.message}
                />
                <InputField
                  label="State"
                  name="state"
                  icon="📍"
                  register={addressForm.register}
                  error={addressForm.formState.errors.state?.message}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="ZIP Code"
                  name="zipCode"
                  icon="📮"
                  register={addressForm.register}
                  error={addressForm.formState.errors.zipCode?.message}
                />
                <InputField
                  label="Country"
                  name="country"
                  icon="🌍"
                  register={addressForm.register}
                  error={addressForm.formState.errors.country?.message}
                />
              </div>

              <motion.button
                type="submit"
                className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-all disabled:opacity-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Updating...
                  </div>
                ) : (
                  '✓ Update Address Information'
                )}
              </motion.button>
            </form>
          </FormSection>

          {/* Emergency Contact */}
          <FormSection
            title="Emergency Contact"
            icon="🚨"
            isOpen={openSections.emergency}
            onToggle={() => toggleSection('emergency')}
          >
            <form onSubmit={emergencyForm.handleSubmit(handleEmergencySubmit)} className="space-y-4">
              <InputField
                label="Contact Name"
                name="name"
                icon="👤"
                register={emergencyForm.register}
                error={emergencyForm.formState.errors.name?.message}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Relationship"
                  name="relationship"
                  icon="❤️"
                  register={emergencyForm.register}
                  error={emergencyForm.formState.errors.relationship?.message}
                />
                <InputField
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  icon="📞"
                  register={emergencyForm.register}
                  error={emergencyForm.formState.errors.phone?.message}
                />
              </div>
              
              <InputField
                label="Email Address (Optional)"
                name="email"
                type="email"
                icon="📧"
                register={emergencyForm.register}
                error={emergencyForm.formState.errors.email?.message}
              />

              <motion.button
                type="submit"
                className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-all disabled:opacity-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Updating...
                  </div>
                ) : (
                  '✓ Update Emergency Contact'
                )}
              </motion.button>
            </form>
          </FormSection>

          {/* Academic Information */}
          <FormSection
            title="Academic Information"
            icon="🎓"
            isOpen={openSections.academic}
            onToggle={() => toggleSection('academic')}
          >
            <form onSubmit={academicForm.handleSubmit(handleAcademicSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Major"
                  name="major"
                  icon="📚"
                  register={academicForm.register}
                  error={academicForm.formState.errors.major?.message}
                />
                <InputField
                  label="Minor (Optional)"
                  name="minor"
                  icon="📖"
                  register={academicForm.register}
                  error={academicForm.formState.errors.minor?.message}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Academic Advisor"
                  name="advisorName"
                  icon="👨‍🏫"
                  register={academicForm.register}
                  error={academicForm.formState.errors.advisorName?.message}
                />
                <InputField
                  label="Expected Graduation"
                  name="expectedGraduation"
                  type="date"
                  icon="🎓"
                  register={academicForm.register}
                  error={academicForm.formState.errors.expectedGraduation?.message}
                />
              </div>

              <motion.button
                type="submit"
                className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-all disabled:opacity-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Updating...
                  </div>
                ) : (
                  '✓ Update Academic Information'
                )}
              </motion.button>
            </form>
          </FormSection>
        </div>
      </div>
    </div>
  )
}