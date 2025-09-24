import React, { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useStudentStore } from '@/stores/studentStore'
import { mockAPI } from '@/lib/queryClient'
import { cn } from '@/lib/utils'

// Types
interface Document {
  id: string
  name: string
  type: string
  size: number
  uploadDate: string
  category: string
  tags: string[]
  url: string
  thumbnail?: string | null
  isShared: boolean
  sharedWith: string[]
  description?: string
}

interface UploadProgress {
  id: string
  name: string
  progress: number
  status: 'uploading' | 'processing' | 'completed' | 'error'
  error?: string
}

// Utility functions
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getFileIcon = (type: string): string => {
  if (type.includes('pdf')) return '📄'
  if (type.includes('image')) return '🖼️'
  if (type.includes('video')) return '🎥'
  if (type.includes('audio')) return '🎵'
  if (type.includes('word') || type.includes('doc')) return '📝'
  if (type.includes('excel') || type.includes('sheet')) return '📊'
  if (type.includes('powerpoint') || type.includes('presentation')) return '📽️'
  if (type.includes('zip') || type.includes('rar')) return '🗜️'
  return '📎'
}

const getCategoryColor = (category: string): string => {
  switch (category) {
    case 'academic': return '#3b82f6'
    case 'personal': return '#10b981'
    case 'financial': return '#f59e0b'
    case 'transcript': return '#8b5cf6'
    case 'other': return '#6b7280'
    default: return '#6b7280'
  }
}

const getCategoryIcon = (category: string): string => {
  switch (category) {
    case 'academic': return '🎓'
    case 'personal': return '👤'
    case 'financial': return '💰'
    case 'transcript': return '📜'
    case 'other': return '📁'
    default: return '📁'
  }
}

// File Upload Zone Component
interface FileUploadZoneProps {
  onFileUpload: (files: File[]) => void
  isUploading: boolean
}

const FileUploadZone: React.FC<FileUploadZoneProps> = ({ onFileUpload, isUploading }) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    onFileUpload(acceptedFiles)
  }, [onFileUpload])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'text/*': ['.txt', '.csv'],
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    disabled: isUploading
  })

  return (
    <motion.div
      {...(getRootProps() as any)}
      className={cn(
        'relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300',
        'bg-gradient-to-br from-background/50 to-background/30 backdrop-blur-sm',
        isDragActive && !isDragReject && 'border-primary bg-primary/5',
        isDragReject && 'border-red-500 bg-red-500/5',
        isUploading && 'pointer-events-none opacity-50',
        !isDragActive && !isUploading && 'border-border/50 hover:border-primary/50 hover:bg-primary/5'
      )}
      whileHover={{ scale: isUploading ? 1 : 1.02 }}
      whileTap={{ scale: isUploading ? 1 : 0.98 }}
    >
      <input {...getInputProps()} />
      
      {/* Upload Animation */}
      <motion.div
        className="flex flex-col items-center gap-4"
        animate={{
          y: isDragActive ? -5 : 0,
          scale: isDragActive ? 1.05 : 1
        }}
        transition={{ type: "spring", bounce: 0.3 }}
      >
        <motion.div
          className="text-6xl"
          animate={{
            rotate: isDragActive ? [0, -10, 10, -10, 0] : 0,
            scale: isDragActive ? 1.1 : 1
          }}
          transition={{ duration: 0.5 }}
        >
          {isUploading ? '⏳' : isDragReject ? '❌' : isDragActive ? '📤' : '📁'}
        </motion.div>
        
        <div>
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {isUploading ? 'Uploading...' : 
             isDragReject ? 'File type not supported' :
             isDragActive ? 'Drop files here' : 'Upload Documents'}
          </h3>
          
          {!isUploading && (
            <p className="text-muted-foreground">
              {isDragReject ? 'Please select supported file types' :
               'Drag & drop files here, or click to select'}
            </p>
          )}
          
          {!isUploading && !isDragReject && (
            <p className="text-sm text-muted-foreground mt-2">
              Supports PDF, Images, Word, Excel, and more (max 50MB)
            </p>
          )}
        </div>
      </motion.div>

      {/* Progress Overlay */}
      <AnimatePresence>
        {isUploading && (
          <motion.div
            className="absolute inset-0 bg-primary/10 rounded-2xl flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-2 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-sm font-semibold text-primary">Processing files...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// Upload Progress Component
interface UploadProgressProps {
  uploads: UploadProgress[]
  onCancel: (id: string) => void
}

const UploadProgress: React.FC<UploadProgressProps> = ({ uploads, onCancel }) => {
  if (uploads.length === 0) return null

  return (
    <motion.div
      className="space-y-3"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <h4 className="font-semibold text-foreground">Upload Progress</h4>
      
      {uploads.map((upload) => (
        <motion.div
          key={upload.id}
          className="p-4 rounded-lg bg-background/60 border border-border/50"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          layout
        >
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium text-foreground truncate flex-1 mr-2">
              {upload.name}
            </span>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {upload.progress}%
              </span>
              
              {upload.status === 'uploading' && (
                <motion.button
                  className="text-red-500 hover:text-red-600 text-sm"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onCancel(upload.id)}
                >
                  ✕
                </motion.button>
              )}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
            <motion.div
              className={cn(
                "h-full rounded-full transition-all duration-300",
                upload.status === 'completed' ? 'bg-green-500' :
                upload.status === 'error' ? 'bg-red-500' :
                upload.status === 'processing' ? 'bg-blue-500' :
                'bg-primary'
              )}
              initial={{ width: 0 }}
              animate={{ width: `${upload.progress}%` }}
            />
          </div>
          
          {/* Status */}
          <div className="mt-2 flex items-center gap-2">
            <span className={cn(
              "text-xs font-semibold",
              upload.status === 'completed' && 'text-green-600',
              upload.status === 'error' && 'text-red-600',
              upload.status === 'processing' && 'text-blue-600',
              upload.status === 'uploading' && 'text-primary'
            )}>
              {upload.status === 'completed' && '✓ Completed'}
              {upload.status === 'error' && '✗ Error'}
              {upload.status === 'processing' && '⚙️ Processing'}
              {upload.status === 'uploading' && '📤 Uploading'}
            </span>
            
            {upload.error && (
              <span className="text-xs text-red-600">{upload.error}</span>
            )}
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}

// Document Card Component
interface DocumentCardProps {
  document: Document
  onShare: (documentId: string) => void
  onDelete: (documentId: string) => void
  onPreview: (document: Document) => void
  onDownload: (document: Document) => void
}

const DocumentCard: React.FC<DocumentCardProps> = ({ 
  document, 
  onShare, 
  onDelete, 
  onPreview,
  onDownload 
}) => {
  const [showActions, setShowActions] = useState(false)

  return (
    <motion.div
      className="relative group"
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, type: "spring", bounce: 0.3 }}
      whileHover={{ scale: 1.02 }}
      layout
    >
      <div className={cn(
        'p-4 rounded-xl backdrop-blur-xl border transition-all duration-300 cursor-pointer',
        'bg-gradient-to-br from-background/80 to-background/40',
        'border-border/20 shadow-lg',
        'group-hover:border-primary/30 group-hover:shadow-xl'
      )}
      onClick={() => onPreview(document)}
      >
        {/* Document Header */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <span className="text-2xl">{getFileIcon(document.type)}</span>
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold text-foreground truncate">
                {document.name}
              </h4>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(document.size)} • {new Date(document.uploadDate).toLocaleDateString()}
              </p>
            </div>
          </div>
          
          {/* Actions Button */}
          <motion.button
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-muted/50 rounded"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation()
              setShowActions(!showActions)
            }}
          >
            ⋮
          </motion.button>
        </div>

        {/* Category Badge */}
        <div className="flex items-center gap-2 mb-3">
          <span
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold"
            style={{
              backgroundColor: getCategoryColor(document.category) + '20',
              color: getCategoryColor(document.category)
            }}
          >
            {getCategoryIcon(document.category)}
            {document.category}
          </span>
          
          {document.isShared && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-600">
              🔗 Shared
            </span>
          )}
        </div>

        {/* Tags */}
        {document.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {document.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-muted/50 text-muted-foreground text-xs rounded"
              >
                #{tag}
              </span>
            ))}
            {document.tags.length > 3 && (
              <span className="px-2 py-1 bg-muted/50 text-muted-foreground text-xs rounded">
                +{document.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Description */}
        {document.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {document.description}
          </p>
        )}

        {/* Thumbnail Preview */}
        {document.thumbnail && (
          <div className="mb-3">
            <img
              src={document.thumbnail}
              alt={document.name}
              className="w-full h-32 object-cover rounded-lg"
            />
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <motion.button
            className="flex-1 py-2 text-xs bg-primary/10 hover:bg-primary/20 text-primary rounded-lg font-semibold transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={(e) => {
              e.stopPropagation()
              onPreview(document)
            }}
          >
            👁️ Preview
          </motion.button>
          
          <motion.button
            className="flex-1 py-2 text-xs bg-green-500/10 hover:bg-green-500/20 text-green-600 rounded-lg font-semibold transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={(e) => {
              e.stopPropagation()
              onDownload(document)
            }}
          >
            📥 Download
          </motion.button>
        </div>
      </div>

      {/* Actions Dropdown */}
      <AnimatePresence>
        {showActions && (
          <motion.div
            className="absolute top-14 right-4 bg-background border border-border/50 rounded-lg shadow-xl z-20 min-w-32"
            initial={{ opacity: 0, scale: 0.8, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -10 }}
            transition={{ type: "spring", bounce: 0.3 }}
          >
            <div className="p-2 space-y-1">
              <button
                className="w-full text-left px-3 py-2 text-sm hover:bg-muted/50 rounded transition-colors"
                onClick={(e) => {
                  e.stopPropagation()
                  onShare(document.id)
                  setShowActions(false)
                }}
              >
                🔗 Share
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm hover:bg-muted/50 rounded transition-colors"
                onClick={(e) => {
                  e.stopPropagation()
                  onDownload(document)
                  setShowActions(false)
                }}
              >
                📥 Download
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-500/10 rounded transition-colors"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(document.id)
                  setShowActions(false)
                }}
              >
                🗑️ Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// Document Preview Modal
interface DocumentPreviewProps {
  document: Document | null
  isOpen: boolean
  onClose: () => void
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({ document, isOpen, onClose }) => {
  if (!document) return null

  const isImage = document.type.includes('image')
  const isPdf = document.type.includes('pdf')

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", bounce: 0.3 }}
          >
            <div className="bg-background rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl border">
              {/* Header */}
              <div className="flex justify-between items-center p-6 border-b border-border/50">
                <div>
                  <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                    {getFileIcon(document.type)} {document.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {formatFileSize(document.size)} • {document.type}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="text-muted-foreground hover:text-foreground transition-colors p-2"
                >
                  ✕
                </button>
              </div>

              {/* Content */}
              <div className="p-6 max-h-[70vh] overflow-auto">
                {isImage ? (
                  <img
                    src={document.url}
                    alt={document.name}
                    className="w-full h-auto rounded-lg"
                  />
                ) : isPdf ? (
                  <iframe
                    src={document.url}
                    className="w-full h-96 rounded-lg border"
                    title={document.name}
                  />
                ) : (
                  <div className="text-center py-16">
                    <div className="text-6xl mb-4">{getFileIcon(document.type)}</div>
                    <h4 className="text-xl font-semibold mb-2">Preview not available</h4>
                    <p className="text-muted-foreground mb-4">
                      This file type cannot be previewed in the browser
                    </p>
                    <motion.button
                      className="px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-all"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => window.open(document.url, '_blank')}
                    >
                      📥 Download File
                    </motion.button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// Filter Controls Component
interface FilterControlsProps {
  categories: string[]
  selectedCategory: string
  onCategoryChange: (category: string) => void
  searchTerm: string
  onSearchChange: (term: string) => void
  sortBy: string
  onSortChange: (sort: string) => void
  viewMode: 'grid' | 'list'
  onViewModeChange: (mode: 'grid' | 'list') => void
}

const FilterControls: React.FC<FilterControlsProps> = ({
  categories,
  selectedCategory,
  onCategoryChange,
  searchTerm,
  onSearchChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange
}) => {
  return (
    <motion.div
      className="space-y-4 mb-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Search Bar */}
      <div className="relative max-w-md">
        <motion.input
          type="text"
          placeholder="Search documents..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-background/50 backdrop-blur-sm border border-border/50 focus:border-primary/50 focus:outline-none transition-all"
          whileFocus={{ scale: 1.02 }}
        />
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
          🔍
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Category Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Category:</span>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="px-3 py-2 rounded-lg bg-background/50 backdrop-blur-sm border border-border/50 focus:border-primary/50 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {getCategoryIcon(category)} {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Options */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="px-3 py-2 rounded-lg bg-background/50 backdrop-blur-sm border border-border/50 focus:border-primary/50 focus:outline-none"
          >
            <option value="name">Name</option>
            <option value="date">Upload Date</option>
            <option value="size">File Size</option>
            <option value="type">File Type</option>
          </select>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2 ml-auto">
          <motion.button
            className={cn(
              'p-2 rounded-lg transition-all',
              viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'bg-background/50 text-muted-foreground'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onViewModeChange('grid')}
          >
            ⊞
          </motion.button>
          <motion.button
            className={cn(
              'p-2 rounded-lg transition-all',
              viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'bg-background/50 text-muted-foreground'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onViewModeChange('list')}
          >
            ☰
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}

// Main Document Management Component
export const DocumentManagement: React.FC = () => {
  const [uploads, setUploads] = useState<UploadProgress[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<string>('date')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  
  const { addNotification } = useStudentStore()
  const queryClient = useQueryClient()

  // Queries
  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: mockAPI.getDocuments,
  })

  // Mutations
  const uploadMutation = useMutation({
    mutationFn: (file: File) => mockAPI.uploadDocument(file),
    onSuccess: () => {
      addNotification({
        type: 'success',
        title: 'Upload Complete!',
        message: 'Your document has been uploaded successfully.',
        timestamp: new Date().toISOString(),
        read: false,
      })
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
    onError: () => {
      addNotification({
        type: 'error',
        title: 'Upload Failed',
        message: 'There was an error uploading your document.',
        timestamp: new Date().toISOString(),
        read: false,
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (documentId: string) => mockAPI.deleteDocument(documentId),
    onSuccess: () => {
      addNotification({
        type: 'success',
        title: 'Document Deleted',
        message: 'The document has been removed successfully.',
        timestamp: new Date().toISOString(),
        read: false,
      })
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
  })

  // File upload handler
  const handleFileUpload = useCallback((files: File[]) => {
    files.forEach((file) => {
      const uploadId = Math.random().toString(36).substr(2, 9)
      const newUpload: UploadProgress = {
        id: uploadId,
        name: file.name,
        progress: 0,
        status: 'uploading'
      }

      setUploads(prev => [...prev, newUpload])

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploads(prev => prev.map(upload => {
          if (upload.id === uploadId) {
            const newProgress = Math.min(upload.progress + Math.random() * 15, 100)
            const newStatus = newProgress === 100 ? 'processing' : 'uploading'
            return { ...upload, progress: newProgress, status: newStatus }
          }
          return upload
        }))
      }, 200)

      // Complete upload after random time
      setTimeout(() => {
        clearInterval(progressInterval)
        setUploads(prev => prev.map(upload =>
          upload.id === uploadId 
            ? { ...upload, progress: 100, status: 'completed' }
            : upload
        ))
        
        uploadMutation.mutate(file)
        
        // Remove from uploads after delay
        setTimeout(() => {
          setUploads(prev => prev.filter(upload => upload.id !== uploadId))
        }, 2000)
      }, 2000 + Math.random() * 3000)
    })
  }, [uploadMutation])

  const handleCancelUpload = (id: string) => {
    setUploads(prev => prev.filter(upload => upload.id !== id))
  }

  const handlePreview = (document: Document) => {
    setPreviewDocument(document)
    setIsPreviewOpen(true)
  }

  const handleDownload = (document: Document) => {
    // Simulate download
    addNotification({
      type: 'success',
      title: 'Download Started',
      message: `Downloading ${document.name}`,
      timestamp: new Date().toISOString(),
      read: false,
    })
  }

  const handleShare = (documentId: string) => {
    // Simulate share
    console.log('Sharing document:', documentId)
    addNotification({
      type: 'success',
      title: 'Share Link Created',
      message: 'Share link has been copied to clipboard.',
      timestamp: new Date().toISOString(),
      read: false,
    })
  }

  const handleDelete = (documentId: string) => {
    deleteMutation.mutate(documentId)
  }

  // Filter and sort documents
  const filteredAndSortedDocuments = useMemo(() => {
    const documentsArray = documents as Document[]
    let filtered = documentsArray.filter((doc: Document) => {
      const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory
      const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      return matchesCategory && matchesSearch
    })

    filtered.sort((a: Document, b: Document) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'size':
          return b.size - a.size
        case 'type':
          return a.type.localeCompare(b.type)
        case 'date':
        default:
          return new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
      }
    })

    return filtered
  }, [documents, selectedCategory, searchTerm, sortBy])

  const categories = useMemo(() => {
    const documentsArray = documents as Document[]
    return [...new Set(documentsArray.map((doc: Document) => doc.category))] as string[]
  }, [documents])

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
          <h2 className="text-xl font-semibold text-foreground">Loading documents...</h2>
          <p className="text-muted-foreground">Organizing your files</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent mb-4">
            Document Management 📁
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Upload, organize, and manage your academic documents with ease
          </p>
        </motion.div>

        {/* File Upload Zone */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <FileUploadZone
            onFileUpload={handleFileUpload}
            isUploading={uploads.some(upload => upload.status === 'uploading')}
          />
        </motion.div>

        {/* Upload Progress */}
        <AnimatePresence>
          {uploads.length > 0 && (
            <motion.div
              className="mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <UploadProgress uploads={uploads} onCancel={handleCancelUpload} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter Controls */}
        <FilterControls
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Documents Grid */}
        <motion.div
          className={cn(
            'gap-6',
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
              : 'flex flex-col'
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <AnimatePresence mode="popLayout">
            {filteredAndSortedDocuments.map((document: Document) => (
              <DocumentCard
                key={document.id}
                document={document}
                onShare={handleShare}
                onDelete={handleDelete}
                onPreview={handlePreview}
                onDownload={handleDownload}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty State */}
        {filteredAndSortedDocuments.length === 0 && (
          <motion.div
            className="text-center py-16"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-6xl mb-4">📄</div>
            <h3 className="text-2xl font-semibold mb-2">No documents found</h3>
            <p className="text-muted-foreground mb-6">
              {searchTerm || selectedCategory !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Start by uploading your first document'
              }
            </p>
            {searchTerm || selectedCategory !== 'all' ? (
              <motion.button
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSearchTerm('')
                  setSelectedCategory('all')
                }}
              >
                Clear Filters
              </motion.button>
            ) : null}
          </motion.div>
        )}

        {/* Document Preview Modal */}
        <DocumentPreview
          document={previewDocument}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
        />
      </div>
    </div>
  )
}