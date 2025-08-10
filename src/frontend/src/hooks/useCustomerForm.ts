import { useState, useCallback } from 'react';
import { Form } from 'antd';
import type { Customer as QueueCustomer } from '@/shared/types/queue';

interface CustomerFormData {
  name: string;
  phoneNumber: string;
  notes?: string;
}

interface UseCustomerFormProps {
  initialValues?: Partial<CustomerFormData>;
  onSubmit?: (data: CustomerFormData) => Promise<void> | void;
  onCancel?: () => void;
  validatePhone?: boolean;
}

export const useCustomerForm = ({
  initialValues = {},
  onSubmit,
  onCancel,
  validatePhone = true
}: UseCustomerFormProps = {}) => {
  const [form] = Form.useForm<CustomerFormData>();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Phone number validation
  const validatePhoneNumber = useCallback((phone: string): boolean => {
    if (!validatePhone) return true;
    
    // Remove all non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Check if it's a valid length (8-15 digits)
    if (cleanPhone.length < 8 || cleanPhone.length > 15) {
      return false;
    }
    
    // Check for common patterns (optional)
    const phonePatterns = [
      /^\+?[1-9]\d{7,14}$/, // International format
      /^[0-9]{8,15}$/, // Simple numeric
      /^\([0-9]{3}\)\s?[0-9]{3}-?[0-9]{4}$/, // US format
      /^[0-9]{2,4}[-\s]?[0-9]{3,4}[-\s]?[0-9]{3,4}$/ // General format
    ];
    
    return phonePatterns.some(pattern => pattern.test(phone));
  }, [validatePhone]);

  // Format phone number for display
  const formatPhoneNumber = useCallback((phone: string): string => {
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (cleanPhone.length === 10) {
      // Format as (XXX) XXX-XXXX
      return `(${cleanPhone.slice(0, 3)}) ${cleanPhone.slice(3, 6)}-${cleanPhone.slice(6)}`;
    } else if (cleanPhone.length === 11 && cleanPhone.startsWith('1')) {
      // Format as +1 (XXX) XXX-XXXX
      return `+1 (${cleanPhone.slice(1, 4)}) ${cleanPhone.slice(4, 7)}-${cleanPhone.slice(7)}`;
    }
    
    return phone; // Return original if no standard format applies
  }, []);

  // Validation rules
  const getValidationRules = useCallback(() => {
    return {
      name: [
        { required: true, message: 'El nombre es requerido' },
        { min: 2, message: 'El nombre debe tener al menos 2 caracteres' },
        { max: 100, message: 'El nombre no puede exceder 100 caracteres' },
        {
          pattern: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
          message: 'El nombre solo puede contener letras y espacios'
        }
      ],
      phoneNumber: [
        { required: true, message: 'El número de teléfono es requerido' },
        {
          validator: (_: unknown, value: string) => {
            if (!value) return Promise.resolve();
            
            if (!validatePhoneNumber(value)) {
              return Promise.reject(new Error('Formato de teléfono inválido'));
            }
            
            return Promise.resolve();
          }
        }
      ],
      notes: [
        { max: 500, message: 'Las notas no pueden exceder 500 caracteres' }
      ]
    };
  }, [validatePhoneNumber]);

  // Handle form submission
  const handleSubmit = useCallback(async (values: CustomerFormData) => {
    setLoading(true);
    setErrors({});
    
    try {
      // Format phone number before submission
      const formattedValues = {
        ...values,
        phoneNumber: formatPhoneNumber(values.phoneNumber),
        name: values.name.trim()
      };
      
      await onSubmit?.(formattedValues);
      form.resetFields();
    } catch (error: unknown) {
      console.error('Form submission error:', error);
      
      // Handle validation errors from server
      if (error.response?.data?.errors) {
        const serverErrors: Record<string, string> = {};
        error.response.data.errors.forEach((err: { field?: string; message: string }) => {
          if (err.field) {
            serverErrors[err.field] = err.message;
          }
        });
        setErrors(serverErrors);
        
        // Set form field errors
        form.setFields(
          Object.entries(serverErrors).map(([field, message]) => ({
            name: field,
            errors: [message]
          }))
        );
      } else {
        setErrors({ general: error.message || 'Error al procesar el formulario' });
      }
    } finally {
      setLoading(false);
    }
  }, [form, formatPhoneNumber, onSubmit]);

  // Handle form cancellation
  const handleCancel = useCallback(() => {
    form.resetFields();
    setErrors({});
    onCancel?.();
  }, [form, onCancel]);

  // Reset form with new values
  const resetForm = useCallback((values?: Partial<CustomerFormData>) => {
    form.resetFields();
    setErrors({});
    
    if (values) {
      form.setFieldsValue(values);
    }
  }, [form]);

  // Validate specific field
  const validateField = useCallback(async (fieldName: keyof CustomerFormData) => {
    try {
      await form.validateFields([fieldName]);
      setErrors(prev => ({ ...prev, [fieldName]: '' }));
      return true;
    } catch (error) {
      return false;
    }
  }, [form]);

  // Check if form has changes
  const hasChanges = useCallback(() => {
    const currentValues = form.getFieldsValue();
    const initialFormValues = {
      name: '',
      phoneNumber: '',
      notes: '',
      ...initialValues
    };
    
    return Object.keys(currentValues).some(
      key => currentValues[key] !== initialFormValues[key as keyof CustomerFormData]
    );
  }, [form, initialValues]);

  // Get form data
  const getFormData = useCallback((): CustomerFormData => {
    return form.getFieldsValue();
  }, [form]);

  // Set form data
  const setFormData = useCallback((data: Partial<CustomerFormData>) => {
    form.setFieldsValue(data);
  }, [form]);

  // Check if form is valid
  const isFormValid = useCallback(async (): Promise<boolean> => {
    try {
      await form.validateFields();
      return true;
    } catch {
      return false;
    }
  }, [form]);

  // Auto-format phone number on change
  const handlePhoneChange = useCallback((value: string) => {
    const formatted = formatPhoneNumber(value);
    form.setFieldValue('phoneNumber', formatted);
  }, [form, formatPhoneNumber]);

  // Utility functions for customer data
  const getCustomerDisplayName = useCallback((customer: QueueCustomer): string => {
    return customer.name || 'Cliente sin nombre';
  }, []);

  const getCustomerDisplayPhone = useCallback((customer: QueueCustomer): string => {
    return formatPhoneNumber(customer.phoneNumber || '');
  }, [formatPhoneNumber]);

  // Initialize form with values
  useState(() => {
    if (Object.keys(initialValues).length > 0) {
      form.setFieldsValue(initialValues);
    }
  });

  return {
    // Form instance
    form,
    
    // State
    loading,
    errors,
    
    // Handlers
    handleSubmit,
    handleCancel,
    handlePhoneChange,
    
    // Validation
    validateField,
    validatePhoneNumber,
    isFormValid,
    getValidationRules,
    
    // Form management
    resetForm,
    getFormData,
    setFormData,
    hasChanges,
    
    // Utilities
    formatPhoneNumber,
    getCustomerDisplayName,
    getCustomerDisplayPhone
  };
};

export default useCustomerForm;