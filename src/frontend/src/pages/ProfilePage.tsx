import React from 'react'
import { Layout, Card, Typography, Descriptions, Avatar, Button, Space, Divider } from 'antd'
import { UserOutlined, EditOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'

const { Header, Content } = Layout
const { Title, Text } = Typography

const ProfilePage: React.FC = () => {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  const handleBack = () => {
    navigate('/dashboard')
  }

  const handleEdit = () => {
    // TODO: Implementar edición de perfil
    // Placeholder for profile editing functionality
  }

  return (
    <Layout className="min-h-screen bg-gray-50">
      <Header className="bg-white shadow-sm border-b border-gray-200 px-6">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center space-x-4">
            <Button 
              type="text" 
              icon={<ArrowLeftOutlined />} 
              onClick={handleBack}
              className="!text-gray-600 hover:!text-blue-600"
            >
              Volver al Dashboard
            </Button>
          </div>
          
          <Title level={3} className="!mb-0 !text-blue-600">
            Mi Perfil
          </Title>
          
          <div>
            <Button 
              type="primary" 
              icon={<EditOutlined />} 
              onClick={handleEdit}
            >
              Editar Perfil
            </Button>
          </div>
        </div>
      </Header>

      <Content className="p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="shadow-sm">
            <div className="flex items-start space-x-6 mb-6">
              <Avatar 
                size={120} 
                src={user?.avatar} 
                icon={<UserOutlined />} 
                className="bg-blue-500"
              />
              <div className="flex-1">
                <Title level={2} className="!mb-2">
                  {user?.businessName || 'Nombre del Negocio'}
                </Title>
                <Text type="secondary" className="text-lg">
                  {user?.email}
                </Text>
              </div>
            </div>

            <Divider />

            <Descriptions 
              title="Información Personal" 
              bordered 
              column={2}
              size="middle"
            >
              <Descriptions.Item label="Email" span={2}>
                {user?.email || 'No especificado'}
              </Descriptions.Item>
              
              <Descriptions.Item label="Nombre del Negocio" span={2}>
                {user?.businessName || 'No especificado'}
              </Descriptions.Item>
              
              <Descriptions.Item label="Teléfono">
                {user?.phoneNumber || 'No especificado'}
              </Descriptions.Item>
              
              <Descriptions.Item label="WhatsApp">
                {user?.whatsappNumber || 'No especificado'}
              </Descriptions.Item>
              
              <Descriptions.Item label="Plan">
                <Text strong className="capitalize">
                  {user?.plan || 'FREE'}
                </Text>
              </Descriptions.Item>
              
              <Descriptions.Item label="Estado">
                <Text type={user?.isActive ? 'success' : 'danger'}>
                  {user?.isActive ? 'Activo' : 'Inactivo'}
                </Text>
              </Descriptions.Item>
              
              <Descriptions.Item label="Email Verificado">
                <Text type={user?.emailVerified ? 'success' : 'warning'}>
                  {user?.emailVerified ? 'Verificado' : 'Pendiente'}
                </Text>
              </Descriptions.Item>
              
              <Descriptions.Item label="WhatsApp Verificado">
                <Text type={user?.whatsappVerified ? 'success' : 'warning'}>
                  {user?.whatsappVerified ? 'Verificado' : 'Pendiente'}
                </Text>
              </Descriptions.Item>
              
              <Descriptions.Item label="Fecha de Registro" span={2}>
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('es-ES', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                }) : 'No disponible'}
              </Descriptions.Item>
              
              {user?.lastLoginAt && (
                <Descriptions.Item label="Último Acceso" span={2}>
                  {new Date(user.lastLoginAt).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </div>
      </Content>
    </Layout>
  )
}

export default ProfilePage