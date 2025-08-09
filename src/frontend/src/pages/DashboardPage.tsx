import React from 'react'
import { Layout, Typography, Button, Space, Avatar, Dropdown } from 'antd'
import { UserOutlined, LogoutOutlined, SettingOutlined, BellOutlined } from '@ant-design/icons'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import QueueDashboard from '@/components/queue/QueueDashboard'

const { Header, Content } = Layout
const { Title, Text } = Typography

const DashboardPage: React.FC = () => {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Mi Perfil',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Configuración',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Cerrar Sesión',
      onClick: handleLogout,
    },
  ]

  return (
    <Layout className="min-h-screen">
      <Header className="bg-white shadow-sm border-b border-gray-200 px-6">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center space-x-4">
            <Title level={3} className="!mb-0 !text-blue-600">
              FreeFilas
            </Title>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button 
              type="text" 
              icon={<BellOutlined />} 
              className="!text-gray-600 hover:!text-blue-600"
            />
            
            <Dropdown 
              menu={{ items: userMenuItems }} 
              placement="bottomRight"
              trigger={['click']}
            >
              <div className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors">
                <Avatar 
                  src={user?.avatar} 
                  icon={<UserOutlined />} 
                  className="bg-blue-500"
                />
                <div className="hidden md:block">
                  <Text className="block text-sm font-medium text-gray-900">
                    {user?.name}
                  </Text>
                  <Text className="block text-xs text-gray-500">
                    {user?.email}
                  </Text>
                </div>
              </div>
            </Dropdown>
          </div>
        </div>
      </Header>
      
      <Content className="p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <Title level={2} className="!mb-2">
              ¡Bienvenido, {user?.name}!
            </Title>
            <Text className="text-gray-600">
              Gestiona tus filas y clientes desde tu panel de control
            </Text>
          </div>
          
          <QueueDashboard />
        </div>
      </Content>
    </Layout>
  )
}

export default DashboardPage