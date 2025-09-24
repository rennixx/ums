'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { universityConfig } from '@/config/university-branding'

interface UniversityLogoProps {
  logoUrl?: string
  universityName?: string
  subtitle?: string
  collapsed?: boolean
  className?: string
}

export const UniversityLogo: React.FC<UniversityLogoProps> = ({
  logoUrl = universityConfig.logo?.url,
  universityName = universityConfig.name,
  subtitle = universityConfig.subtitle,
  collapsed = false,
  className,
}) => {
  return (
    <motion.div
      className={cn(
        'flex items-center transition-all duration-300',
        collapsed ? 'flex-col gap-1' : 'flex-row gap-3',
        className
      )}
      layout
    >
      {/* Logo/Icon */}
      <div className="relative flex-shrink-0">
        {logoUrl ? (
          <motion.img
            src={logoUrl}
            alt={`${universityName} Logo`}
            className={cn(
              'rounded-xl object-cover shadow-lg transition-all duration-300',
              collapsed ? 'w-8 h-8' : 'w-12 h-12'
            )}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          />
        ) : (
          <motion.div
            className={cn(
              'bg-gradient-to-br from-accent to-accent-foreground rounded-xl flex items-center justify-center text-background font-bold shadow-lg transition-all duration-300',
              collapsed ? 'w-8 h-8 text-sm' : 'w-12 h-12 text-xl'
            )}
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ duration: 0.2 }}
          >
            <svg className={cn('text-background', collapsed ? 'w-4 h-4' : 'w-6 h-6')} fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>
            </svg>
          </motion.div>
        )}
        
        {/* Animated ring on hover */}
        <motion.div
          className="absolute inset-0 rounded-xl border-2 border-accent/30"
          initial={{ scale: 0, opacity: 0 }}
          whileHover={{ scale: 1.1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        />
      </div>
      
      {/* University Name */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: 'auto' }}
          exit={{ opacity: 0, width: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col overflow-hidden min-w-0"
        >
          <motion.span
            className="font-bold text-base leading-tight text-foreground truncate"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.3 }}
          >
            {universityName}
          </motion.span>
          <motion.span
            className="text-xs text-muted-foreground leading-tight truncate"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.3 }}
          >
            {subtitle}
          </motion.span>
        </motion.div>
      )}
      
      {/* Collapsed state - university name below */}
      {collapsed && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center text-center"
        >
          <motion.span
            className="font-semibold text-xs leading-tight text-foreground"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.3 }}
          >
            {universityName.split(' ')[0]}
          </motion.span>
        </motion.div>
      )}
    </motion.div>
  )
}

// Preset configurations for different university types
export const universityPresets = {
  default: {
    universityName: 'University',
    subtitle: 'Management System',
  },
  mit: {
    universityName: 'MIT',
    subtitle: 'Massachusetts Institute of Technology',
  },
  harvard: {
    universityName: 'Harvard',
    subtitle: 'Harvard University',
  },
  stanford: {
    universityName: 'Stanford',
    subtitle: 'Stanford University',
  },
  oxford: {
    universityName: 'Oxford',
    subtitle: 'University of Oxford',
  },
  cambridge: {
    universityName: 'Cambridge',
    subtitle: 'University of Cambridge',
  },
  custom: {
    universityName: 'Your University',
    subtitle: 'Customize This Text',
  },
}

export default UniversityLogo