import React from 'react'
import { Form, Button, Checkbox, Row, Col, Card, Typography, Divider } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useAuthStore } from '@/store/authStore'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useForm } from '@/hooks/useForm'
import { App } from 'antd'
import { InputField } from '@/components/common/FormField'
import { z } from 'zod'
import { validateEmail, validatePassword } from '@/utils/validation'

const { Title, Text } = Typography;

interface LoginFormData {
  email: string
  password: string
  remember: boolean
}

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'El correo electrónico es requerido')
    .refine(validateEmail, 'Ingresa un correo electrónico válido'),
  password: z
    .string()
    .min(1, 'La contraseña es requerida')
    .refine(validatePassword, 'La contraseña debe tener al menos 8 caracteres'),
  remember: z.boolean().optional().default(false)
})

interface LoginFormProps {
  onSuccess?: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const location = useLocation()
  const { message } = App.useApp()

  const from = location.state?.from?.pathname || '/dashboard'

  const {
    control,
    handleSubmit,
    isSubmitting,
    errors,
    watch,
    setFieldValue
  } = useForm<LoginFormData>({
    schema: loginSchema,
    defaultValues: {
      email: '',
      password: '',
      remember: false
    },
    onSubmit: async (data) => {
      await login(data.email, data.password, data.remember)
      
      if (onSuccess) {
        onSuccess();
      } else {
        navigate(from, { replace: true })
      }
    },
    successMessage: 'Bienvenido de vuelta',
    messageApi: message
  })

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-light px-4">
      <Card 
         className="w-full max-w-md shadow-lg"
         styles={{ body: { padding: '2rem' } }}
       >
        <div className="text-center mb-8">
          <Title level={2} className="!mb-2 text-text-primary">
            Iniciar Sesión
          </Title>
          <Text className="text-text-secondary">
            Accede a tu cuenta de FreeFilas
          </Text>
        </div>

        <Form layout="vertical" size="large">
          <InputField
            name="email"
            label="Correo electrónico"
            control={control}
            error={errors.email}
            type="email"
            placeholder="Ingresa tu correo electrónico (no username)"
            prefix={<UserOutlined />}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSubmit()
              }
            }}
            required
          />

          <InputField
            name="password"
            label="Contraseña"
            control={control}
            error={errors.password}
            type="password"
            placeholder="Contraseña"
            prefix={<LockOutlined />}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSubmit()
              }
            }}
            required
          />

          <Form.Item>
            <Row justify="space-between" align="middle">
              <Col>
                <Checkbox 
                  checked={watch('remember')}
                  onChange={(e) => setFieldValue('remember', e.target.checked)}
                >
                  Recordarme
                </Checkbox>
              </Col>
              <Col>
                <Link to="/forgot-password" className="text-primary hover:text-primary-dark">
                  ¿Olvidaste tu contraseña?
                </Link>
              </Col>
            </Row>
          </Form.Item>

          <Form.Item className="mb-4">
            <Button
              type="primary"
              onClick={handleSubmit}
              loading={isSubmitting}
              block
              size="large"
              className="h-12 font-medium"
            >
              Iniciar Sesión
            </Button>
          </Form.Item>
        </Form>

        <Divider className="my-6">
          <Text className="text-text-secondary text-sm">¿No tienes cuenta?</Text>
        </Divider>

        <div className="text-center">
          <Text className="text-text-secondary">
            ¿Nuevo en FreeFilas?{' '}
            <Link 
              to="/register" 
              className="text-primary hover:text-blue-600 font-medium"
            >
              Crear cuenta
            </Link>
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default LoginForm;