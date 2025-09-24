import React, { createContext, useContext, useId, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSpring, animated } from '@react-spring/web';
import { cn } from '@/lib/utils';

// Form context for state management
interface FormContextType {
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  values: Record<string, any>;
  setFieldValue: (name: string, value: any) => void;
  setFieldError: (name: string, error: string) => void;
  setFieldTouched: (name: string, touched: boolean) => void;
  validateField: (name: string, value: any) => Promise<void>;
  isSubmitting: boolean;
}

const FormContext = createContext<FormContextType | null>(null);

export const useFormContext = () => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('Form components must be used within a Form');
  }
  return context;
};

// Validation schemas
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  email?: boolean;
  custom?: (value: any) => string | null;
}

export interface FormSchema {
  [fieldName: string]: ValidationRule;
}

// Main Form component
interface FormProps {
  children: React.ReactNode;
  onSubmit: (values: Record<string, any>) => Promise<void> | void;
  schema?: FormSchema;
  initialValues?: Record<string, any>;
  className?: string;
}

export const Form = ({ children, onSubmit, schema = {}, initialValues = {}, className }: FormProps) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = useCallback(async (name: string, value: any) => {
    const rule = schema[name];
    if (!rule) return;

    let error = '';

    if (rule.required && (!value || value.toString().trim() === '')) {
      error = `${name} is required`;
    } else if (rule.email && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      error = 'Please enter a valid email address';
    } else if (rule.minLength && value && value.toString().length < rule.minLength) {
      error = `${name} must be at least ${rule.minLength} characters`;
    } else if (rule.maxLength && value && value.toString().length > rule.maxLength) {
      error = `${name} must be no more than ${rule.maxLength} characters`;
    } else if (rule.pattern && value && !rule.pattern.test(value)) {
      error = `${name} format is invalid`;
    } else if (rule.custom && value) {
      const customError = rule.custom(value);
      if (customError) error = customError;
    }

    setErrors(prev => ({ ...prev, [name]: error }));
  }, [schema]);

  const setFieldValue = useCallback((name: string, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      validateField(name, value);
    }
  }, [touched, validateField]);

  const setFieldError = useCallback((name: string, error: string) => {
    setErrors(prev => ({ ...prev, [name]: error }));
  }, []);

  const setFieldTouched = useCallback((name: string, isTouched: boolean) => {
    setTouched(prev => ({ ...prev, [name]: isTouched }));
    if (isTouched) {
      validateField(name, values[name]);
    }
  }, [values, validateField]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validate all fields
    for (const [name] of Object.entries(schema)) {
      const value = values[name];
      await validateField(name, value);
    }

    // Check if there are any errors
    const hasErrors = Object.values(errors).some(error => error);
    if (!hasErrors) {
      try {
        await onSubmit(values);
      } catch (error) {
        console.error('Form submission error:', error);
      }
    }

    setIsSubmitting(false);
  };

  const contextValue: FormContextType = {
    errors,
    touched,
    values,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    validateField,
    isSubmitting,
  };

  return (
    <FormContext.Provider value={contextValue}>
      <form onSubmit={handleSubmit} className={cn('space-y-6', className)}>
        {children}
      </form>
    </FormContext.Provider>
  );
};

// Form Field component
interface FormFieldProps {
  name: string;
  label?: string;
  description?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const FormField = ({ name, label, description, required, children, className }: FormFieldProps) => {
  const { errors, touched } = useFormContext();
  const error = touched[name] ? errors[name] : '';
  const hasError = !!error;
  const fieldId = useId();

  // Spring animation for error state
  const errorSpring = useSpring({
    opacity: hasError ? 1 : 0,
    transform: hasError ? 'translateY(0px)' : 'translateY(-10px)',
    config: { tension: 300, friction: 30 },
  });

  // Spring animation for field focus glow
  const [isFocused, setIsFocused] = useState(false);
  const glowSpring = useSpring({
    boxShadow: isFocused 
      ? '0 0 0 2px hsl(var(--ring)), 0 0 20px hsl(var(--ring) / 0.3)'
      : '0 0 0 0px transparent, 0 0 0px transparent',
    config: { tension: 300, friction: 30 },
  });

  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <motion.label
          htmlFor={fieldId}
          className={cn(
            'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
            hasError && 'text-destructive'
          )}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </motion.label>
      )}
      
      <animated.div
        style={glowSpring}
        className="relative"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      >
        {React.cloneElement(children as React.ReactElement, {
          id: fieldId,
          'aria-invalid': hasError,
          'aria-describedby': description ? `${fieldId}-description` : undefined,
        })}
      </animated.div>

      {description && (
        <motion.p
          id={`${fieldId}-description`}
          className="text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {description}
        </motion.p>
      )}

      <AnimatePresence>
        {hasError && (
          <animated.div style={errorSpring}>
            <motion.p
              className="text-sm text-destructive flex items-center gap-1"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <svg
                className="h-4 w-4"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {error}
            </motion.p>
          </animated.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Enhanced Input component with premium animations
interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string;
}

export const FormInput = ({ name, className, ...props }: FormInputProps) => {
  const { values, setFieldValue, setFieldTouched } = useFormContext();
  const [isFocused, setIsFocused] = useState(false);

  // Spring animation for input interaction
  const inputSpring = useSpring({
    transform: isFocused ? 'scale(1.02)' : 'scale(1)',
    borderColor: isFocused ? 'hsl(var(--ring))' : 'hsl(var(--border))',
    config: { tension: 300, friction: 30 },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFieldValue(name, e.target.value);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setFieldTouched(name, true);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  return (
    <animated.input
      style={inputSpring}
      className={cn(
        'flex h-10 w-full rounded-md bg-background px-3 py-2 text-sm',
        'ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium',
        'placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2',
        'focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        'transition-all duration-200 ease-in-out transform-gpu',
        className
      )}
      value={values[name] || ''}
      onChange={handleChange}
      onBlur={handleBlur}
      onFocus={handleFocus}
      {...props}
    />
  );
};

// Enhanced Textarea component
interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  name: string;
}

export const FormTextarea = ({ name, className, ...props }: FormTextareaProps) => {
  const { values, setFieldValue, setFieldTouched } = useFormContext();
  const [isFocused, setIsFocused] = useState(false);

  const textareaSpring = useSpring({
    transform: isFocused ? 'scale(1.01)' : 'scale(1)',
    borderColor: isFocused ? 'hsl(var(--ring))' : 'hsl(var(--border))',
    config: { tension: 300, friction: 30 },
  });

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFieldValue(name, e.target.value);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setFieldTouched(name, true);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  return (
    <animated.textarea
      style={textareaSpring}
      className={cn(
        'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm',
        'ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50 resize-none',
        'transition-all duration-200 ease-in-out transform-gpu',
        className
      )}
      value={values[name] || ''}
      onChange={handleChange}
      onBlur={handleBlur}
      onFocus={handleFocus}
      {...props}
    />
  );
};

// Submit button with loading animation
interface FormSubmitProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  children: React.ReactNode;
}

export const FormSubmit = ({ loading, children, className, disabled, ...props }: FormSubmitProps) => {
  const { isSubmitting } = useFormContext();
  const isLoading = loading || isSubmitting;

  const buttonSpring = useSpring({
    transform: isLoading ? 'scale(0.98)' : 'scale(1)',
    opacity: isLoading ? 0.8 : 1,
    config: { tension: 300, friction: 30 },
  });

  return (
    <animated.button
      style={buttonSpring}
      type="submit"
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:pointer-events-none bg-primary text-primary-foreground',
        'hover:bg-primary/90 h-10 py-2 px-4 magnetic-btn',
        className
      )}
      {...props}
    >
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-2"
          >
            <svg
              className="animate-spin h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Processing...
          </motion.div>
        ) : (
          <motion.span
            key="content"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </animated.button>
  );
};