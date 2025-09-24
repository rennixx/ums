'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface FloatingLabelInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  success?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  variant?: 'default' | 'glass' | 'outline'
}

const FloatingLabelInput = React.forwardRef<HTMLInputElement, FloatingLabelInputProps>(
  ({ 
    label, 
    error, 
    success, 
    leftIcon, 
    rightIcon, 
    variant = 'default', 
    className, 
    ...props 
  }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false)
    const [hasValue, setHasValue] = React.useState(false)

    const inputId = React.useId()

    React.useEffect(() => {
      setHasValue(!!props.value || !!props.defaultValue)
    }, [props.value, props.defaultValue])

    const isFloating = isFocused || hasValue

    const variantClasses = {
      default: 'border border-border bg-background',
      glass: 'glass bg-transparent border-white/20 dark:border-white/10',
      outline: 'border-2 border-border hover:border-primary/50 focus:border-primary',
    }

    return (
      <motion.div
        className="relative space-y-2"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="relative">
          {/* Left Icon */}
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground z-10">
              {leftIcon}
            </div>
          )}

          {/* Input */}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'peer w-full h-12 px-4 pt-6 pb-2 text-sm rounded-xl transition-all duration-300',
              'focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              variantClasses[variant],
              leftIcon && 'pl-12',
              rightIcon && 'pr-12',
              error && 'border-error-500 focus:ring-error-500/20 focus:border-error-500',
              success && 'border-success-500 focus:ring-success-500/20 focus:border-success-500',
              className
            )}
            onFocus={(e) => {
              setIsFocused(true)
              props.onFocus?.(e)
            }}
            onBlur={(e) => {
              setIsFocused(false)
              setHasValue(!!e.target.value)
              props.onBlur?.(e)
            }}
            onChange={(e) => {
              setHasValue(!!e.target.value)
              props.onChange?.(e)
            }}
            placeholder=""
            {...props}
          />

          {/* Floating Label */}
          <motion.label
            htmlFor={inputId}
            className={cn(
              'absolute left-4 text-muted-foreground pointer-events-none transition-all duration-300',
              'peer-focus:text-primary peer-disabled:opacity-50',
              leftIcon && 'left-12',
              error && 'peer-focus:text-error-500',
              success && 'peer-focus:text-success-500'
            )}
            animate={{
              top: isFloating ? '8px' : '50%',
              fontSize: isFloating ? '12px' : '14px',
              transform: isFloating ? 'translateY(0)' : 'translateY(-50%)',
            }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {label}
            {props.required && <span className="text-error-500 ml-1">*</span>}
          </motion.label>

          {/* Right Icon */}
          {rightIcon && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              {rightIcon}
            </div>
          )}

          {/* Focus Ring */}
          <motion.div
            className="absolute inset-0 rounded-xl border-2 border-primary opacity-0 pointer-events-none"
            animate={{
              opacity: isFocused ? 0.3 : 0,
              scale: isFocused ? 1.02 : 1,
            }}
            transition={{ duration: 0.2 }}
          />
        </div>

        {/* Messages */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-1 text-xs text-error-500"
            >
              <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </motion.div>
          )}
          {success && (
            <motion.div
              key="success"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-1 text-xs text-success-500"
            >
              <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              {success}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    )
  }
)

FloatingLabelInput.displayName = 'FloatingLabelInput'

export { FloatingLabelInput }