import React from 'react'
import { Form, Button, Select, Row, Col } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, ShopOutlined } from '@ant-design/icons'
import { useAuthStore } from '@/store/authStore'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from '@/hooks/useForm'
import { App } from 'antd'
import { InputField, SelectField } from '@/components/common/FormField'
import { z } from 'zod'
import { validateEmail, validatePassword, validatePhone, validateBusinessName } from '@/utils/validation'
import { BUSINESS_CATEGORIES } from '@/utils/constants'

// Función para obtener etiquetas legibles de las categorías
const getCategoryLabel = (category: string): string => {
  const categoryLabels: Record<string, string> = {
    restaurant: 'Restaurante',
    healthcare: 'Salud y Medicina',
    retail: 'Retail y Comercio',
    government: 'Gobierno',
    banking: 'Banca y Finanzas',
    education: 'Educación',
    entertainment: 'Entretenimiento',
    automotive: 'Automotriz',
    beauty: 'Belleza y Estética',
    fitness: 'Deportes y Fitness',
    other: 'Otro'
  };
  return categoryLabels[category] || category;
}

interface RegisterFormData {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  phone: string
  businessName: string
  businessCategory: string
}

const registerSchema = z.object({
  firstName: z.string().min(1, 'El nombre es requerido'),
  lastName: z.string().min(1, 'El apellido es requerido'),
  email: z
    .string()
    .min(1, 'El correo electrónico es requerido')
    .refine(validateEmail, 'Ingresa un correo electrónico válido'),
  password: z
    .string()
    .min(1, 'La contraseña es requerida')
    .refine(validatePassword, 'La contraseña debe tener al menos 8 caracteres'),
  confirmPassword: z
    .string()
    .min(1, 'Confirma tu contraseña'),
  phone: z
    .string()
    .min(1, 'El teléfono es requerido')
    .refine((value) => {
      if (!value) return false;
      // Permitir espacios en el número de teléfono
      const cleanPhone = value.replace(/\s/g, '');
      return validatePhone(cleanPhone);
    }, 'Ingresa un número de teléfono válido'),
  businessName: z
    .string()
    .min(1, 'El nombre del negocio es requerido')
    .refine(validateBusinessName, 'Ingresa un nombre de negocio válido'),
  businessCategory: z.string().min(1, 'Selecciona una categoría')
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword']
})

export const RegisterForm: React.FC = () => {
  const register = useAuthStore((state) => state.register)
  const navigate = useNavigate()
  const { message } = App.useApp()

  const {
    control,
    handleSubmit,
    isSubmitting,
    errors,
    watch
  } = useForm<RegisterFormData>({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      businessName: '',
      businessCategory: ''
    },
    onSubmit: async (data) => {
      const { confirmPassword, ...registerData } = data
      await register(registerData)
      navigate('/login')
    },
    successMessage: 'Bienvenido a FreeFilas',
    messageApi: message
  })

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Crear cuenta</h2>
          <p className="mt-2 text-gray-600">
            Únete a FreeFilas y gestiona tus filas de manera eficiente
          </p>
        </div>

        <div className="bg-white shadow-lg rounded-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <InputField
                  name="firstName"
                  control={control}
                  label="Nombre"
                  placeholder="Tu nombre"
                  prefix={<UserOutlined />}
                  error={errors.firstName}
                />
              </Col>
              <Col xs={24} md={12}>
                <InputField
                  name="lastName"
                  control={control}
                  label="Apellido"
                  placeholder="Tu apellido"
                  prefix={<UserOutlined />}
                  error={errors.lastName}
                />
              </Col>
            </Row>

            <InputField
              name="email"
              control={control}
              label="Correo electrónico"
              type="email"
              placeholder="tu@email.com"
              prefix={<MailOutlined />}
              error={errors.email}
            />

            <Row gutter={16}>
              <Col xs={24} md={12}>
                <InputField
                  name="password"
                  control={control}
                  label="Contraseña"
                  type="password"
                  placeholder="Tu contraseña"
                  prefix={<LockOutlined />}
                  error={errors.password}
                />
              </Col>
              <Col xs={24} md={12}>
                <InputField
                  name="confirmPassword"
                  control={control}
                  label="Confirmar contraseña"
                  type="password"
                  placeholder="Confirma tu contraseña"
                  prefix={<LockOutlined />}
                  error={errors.confirmPassword}
                />
              </Col>
            </Row>

            <InputField
              name="phone"
              control={control}
              label="Teléfono"
              placeholder="+56912345678"
              prefix={<PhoneOutlined />}
              error={errors.phone}
            />

            <Row gutter={16}>
              <Col xs={24} md={12}>
                <InputField
                  name="businessName"
                  control={control}
                  label="Nombre del negocio"
                  placeholder="Mi Negocio"
                  prefix={<ShopOutlined />}
                  error={errors.businessName}
                />
              </Col>
              <Col xs={24} md={12}>
                <SelectField
                  name="businessCategory"
                  control={control}
                  label="Categoría del negocio"
                  placeholder="Selecciona una categoría"
                  options={BUSINESS_CATEGORIES.map(category => ({
                    label: getCategoryLabel(category),
                    value: category
                  }))}
                  error={errors.businessCategory}
                />
              </Col>
            </Row>

            <Button
              type="primary"
              htmlType="submit"
              loading={isSubmitting}
              block
              size="large"
              className="h-12 font-medium"
            >
              {isSubmitting ? 'Creando cuenta...' : 'Crear cuenta'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              ¿Ya tienes una cuenta?{' '}
              <Link to="/login" className="text-blue-600 hover:text-blue-500 font-medium">
                Iniciar sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterForm