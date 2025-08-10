import React, { useState, useCallback, useEffect } from 'react';
import { useForm as useReactHookForm } from 'react-hook-form';
import type { UseFormProps, FieldValues, Path } from 'react-hook-form';
import { handleApiError } from '@/utils/api';

/**
 * Hook personalizado para manejo de formularios con React Hook Form
 * Incluye manejo de estados de carga, errores y validaciones
 */

interface UseFormOptions<T extends FieldValues> extends UseFormProps<T> {
  onSubmit?: (data: T) => Promise<void> | void
  onSuccess?: (data: T) => void
  onError?: (error: unknown) => void
  showSuccessMessage?: boolean
  successMessage?: string
  showErrorMessage?: boolean
  messageApi?: {
    success: (content: string) => void
    error: (content: string) => void
  }
}

export const useForm = <T extends FieldValues>(
  options: UseFormOptions<T> = {}
) => {
  const {
    onSubmit,
    onSuccess,
    onError,
    showSuccessMessage = true,
    successMessage = 'Operación exitosa',
    showErrorMessage = true,
    messageApi,
    ...formOptions
  } = options

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [notificationState, setNotificationState] = useState<{
    type: 'success' | 'error' | null
    message: string
  }>({ type: null, message: '' })

  const form = useReactHookForm<T>(formOptions)

  // Effect para manejar notificaciones de forma asíncrona
  useEffect(() => {
    if (notificationState.type && messageApi) {
      if (notificationState.type === 'success') {
        messageApi.success(notificationState.message)
      } else if (notificationState.type === 'error') {
        messageApi.error(notificationState.message)
      }
      // Reset notification state
      setNotificationState({ type: null, message: '' })
    }
  }, [notificationState, messageApi])

  const handleSubmit = useCallback(
    async (data: T) => {
      if (!onSubmit) return

      setIsSubmitting(true)
      setSubmitError(null)

      try {
        await onSubmit(data)
        
        if (showSuccessMessage) {
          setNotificationState({ type: 'success', message: successMessage })
        }
        
        onSuccess?.(data)
      } catch (error) {
        const errorMessage = handleApiError(error)
        setSubmitError(errorMessage)
        
        if (showErrorMessage) {
          setNotificationState({ type: 'error', message: errorMessage })
        }
        
        onError?.(error)
      } finally {
        setIsSubmitting(false)
      }
    },
    [onSubmit, onSuccess, onError, showSuccessMessage, successMessage, showErrorMessage]
  )

  const resetForm = useCallback(() => {
    form.reset()
    setSubmitError(null)
  }, [form])

  const setFieldError = useCallback(
    (fieldName: Path<T>, error: string) => {
      form.setError(fieldName, {
        type: 'manual',
        message: error
      })
    },
    [form]
  )

  const clearFieldError = useCallback(
    (fieldName: Path<T>) => {
      form.clearErrors(fieldName)
    },
    [form]
  )

  const setFieldValue = useCallback(
    (fieldName: Path<T>, value: unknown) => {
      form.setValue(fieldName, value, {
        shouldValidate: true,
        shouldDirty: true
      })
    },
    [form]
  )

  const getFieldValue = useCallback(
    (fieldName: Path<T>) => {
      return form.getValues(fieldName)
    },
    [form]
  )

  const validateField = useCallback(
    async (fieldName: Path<T>) => {
      return await form.trigger(fieldName)
    },
    [form]
  )

  const validateForm = useCallback(
    async () => {
      return await form.trigger()
    },
    [form]
  )

  const isDirty = form.formState.isDirty
  const isValid = form.formState.isValid
  const errors = form.formState.errors
  const touchedFields = form.formState.touchedFields

  return {
    // React Hook Form methods
    ...form,
    
    // Custom methods
    handleSubmit: form.handleSubmit(handleSubmit),
    resetForm,
    setFieldError,
    clearFieldError,
    setFieldValue,
    getFieldValue,
    validateField,
    validateForm,
    
    // States
    isSubmitting,
    submitError,
    isDirty,
    isValid,
    errors,
    touchedFields,
    
    // Computed states
    canSubmit: isValid && !isSubmitting,
    hasErrors: Object.keys(errors).length > 0,
    isFormReady: !isSubmitting && isValid
  }
}

/**
 * Hook para manejo de formularios con validación en tiempo real
 */
export const useFormWithValidation = <T extends FieldValues>(
  validationSchema: unknown,
  options: UseFormOptions<T> = {}
) => {
  return useForm<T>({
    ...options,
    mode: 'onChange',
    resolver: validationSchema
  })
}

/**
 * Hook para formularios de múltiples pasos
 */
export const useMultiStepForm = <T extends FieldValues>(
  steps: string[],
  options: UseFormOptions<T> = {}
) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  
  const form = useForm<T>(options)
  
  const nextStep = useCallback(async () => {
    const isStepValid = await form.validateForm()
    
    if (isStepValid && currentStep < steps.length - 1) {
      setCompletedSteps(prev => [...prev, currentStep])
      setCurrentStep(prev => prev + 1)
    }
    
    return isStepValid
  }, [currentStep, steps.length, form])
  
  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
    }
  }, [currentStep])
  
  const goToStep = useCallback((step: number) => {
    if (step >= 0 && step < steps.length) {
      setCurrentStep(step)
    }
  }, [steps.length])
  
  const resetSteps = useCallback(() => {
    setCurrentStep(0)
    setCompletedSteps([])
    form.resetForm()
  }, [form])
  
  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === steps.length - 1
  const isStepCompleted = (step: number) => completedSteps.includes(step)
  const progress = ((currentStep + 1) / steps.length) * 100
  
  return {
    ...form,
    
    // Step management
    currentStep,
    currentStepName: steps[currentStep],
    steps,
    nextStep,
    prevStep,
    goToStep,
    resetSteps,
    
    // Step states
    isFirstStep,
    isLastStep,
    isStepCompleted,
    completedSteps,
    progress,
    
    // Navigation helpers
    canGoNext: form.isValid && !form.isSubmitting,
    canGoPrev: !isFirstStep && !form.isSubmitting
  }
}

/**
 * Hook para formularios con auto-guardado
 */
export const useFormWithAutoSave = <T extends FieldValues>(
  saveFunction: (data: T) => Promise<void>,
  options: UseFormOptions<T> & {
    autoSaveDelay?: number
    enableAutoSave?: boolean
  } = {}
) => {
  const {
    autoSaveDelay = 2000,
    enableAutoSave = true,
    ...formOptions
  } = options
  
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  
  const form = useForm<T>(formOptions)
  
  const saveData = useCallback(async (data: T) => {
    if (!enableAutoSave) return
    
    setIsSaving(true)
    setSaveError(null)
    
    try {
      await saveFunction(data)
      setLastSaved(new Date())
    } catch (error) {
      const errorMessage = handleApiError(error)
      setSaveError(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }, [saveFunction, enableAutoSave])
  
  // Auto-save effect
  const watchedValues = form.watch()
  
  React.useEffect(() => {
    if (!enableAutoSave || !form.isDirty) return
    
    const timeoutId = setTimeout(() => {
      if (form.isValid) {
        saveData(watchedValues)
      }
    }, autoSaveDelay)
    
    return () => clearTimeout(timeoutId)
  }, [watchedValues, enableAutoSave, form.isDirty, form.isValid, saveData, autoSaveDelay])
  
  const manualSave = useCallback(async () => {
    const data = form.getValues()
    await saveData(data)
  }, [form, saveData])
  
  return {
    ...form,
    
    // Auto-save specific
    lastSaved,
    isSaving,
    saveError,
    manualSave,
    
    // Save status
    hasUnsavedChanges: form.isDirty && !isSaving,
    saveStatus: isSaving ? 'saving' : saveError ? 'error' : lastSaved ? 'saved' : 'unsaved'
  }
}

export default useForm