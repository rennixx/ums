'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

const inputVariants = cva(
  'flex w-full border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300',
  {
    variants: {
      variant: {
        default: 'rounded-lg border-border',
        glass: 'glass bg-transparent border-white/20 dark:border-white/10 backdrop-blur-xl',
        outline: 'border-2 border-border hover:border-primary/50 focus:border-primary',
        filled: 'bg-secondary border-0 focus:bg-background',
      },
      vSize: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-9 px-3 text-sm',
        lg: 'h-10 px-4 text-base',
        xl: 'h-12 px-4 text-lg',
      },
      state: {
        default: '',
        success: 'border-success-500 focus:ring-success-500',
        error: 'border-error-500 focus:ring-error-500',
        warning: 'border-warning-500 focus:ring-warning-500',
      },
    },
    defaultVariants: {
      variant: 'default',
  vSize: 'md',
      state: 'default',
    },
  }
)

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'onAnimationStart' | 'onAnimationEnd' | 'onDrag' | 'onDragStart' | 'onDragEnd'>,
    VariantProps<typeof inputVariants> {
  label?: string
  description?: string
  error?: string
  success?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  animate?: boolean
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({
    className,
    variant,
  vSize: size,
    state,
    type = 'text',
    label,
    description,
    error,
    success,
    leftIcon,
    rightIcon,
    animate = true,
    ...props
  }, ref) => {
  const [isFocused, setIsFocused] = React.useState(false)

    const currentState = error ? 'error' : success ? 'success' : state

    // no-op

    const MotionDiv = animate ? motion.div : 'div'

    return (
      <MotionDiv
        className="space-y-2"
        {...(animate && {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.3 },
        })}
      >
        {/* Label */}
        {label && (
          <motion.label
            htmlFor={props.id}
            className={cn(
              'block text-sm font-medium transition-colors duration-200',
              isFocused ? 'text-primary' : 'text-foreground',
              props.disabled && 'opacity-50'
            )}
            {...(animate && {
              animate: {
                color: isFocused ? 'hsl(var(--primary))' : 'hsl(var(--foreground))',
              },
            })}
          >
            {label}
            {props.required && <span className="text-error-500 ml-1">*</span>}
          </motion.label>
        )}

        {/* Input Container */}
        <div className="relative">
          {/* Left Icon */}
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              {leftIcon}
            </div>
          )}

          {/* Input Field */}
          <input
            ref={ref}
            type={type}
            className={cn(
              inputVariants({ variant, vSize: size as any, state: currentState }),
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              className
            )}
            onFocus={(e) => {
              setIsFocused(true)
              props.onFocus?.(e)
            }}
            onBlur={(e) => {
              setIsFocused(false)
              props.onBlur?.(e)
            }}
            onChange={(e) => {
              props.onChange?.(e)
            }}
            {...props}
          />

          {/* Right Icon */}
          {rightIcon && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              {rightIcon}
            </div>
          )}

          {/* Focus Ring Animation */}
          {animate && (
            <motion.div
              className="absolute inset-0 rounded-lg border-2 border-primary opacity-0 pointer-events-none"
              animate={{
                opacity: isFocused ? 0.3 : 0,
                scale: isFocused ? 1.02 : 1,
              }}
              transition={{ duration: 0.2 }}
            />
          )}
        </div>

        {/* Description */}
        {description && !error && !success && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}

        {/* Error/Success Messages */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.p
              key="error"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="text-xs text-error-500 flex items-center gap-1"
            >
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </motion.p>
          )}
          {success && (
            <motion.p
              key="success"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="text-xs text-success-500 flex items-center gap-1"
            >
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              {success}
            </motion.p>
          )}
        </AnimatePresence>
      </MotionDiv>
    )
  }
)
Input.displayName = 'Input'

export { Input, inputVariants }