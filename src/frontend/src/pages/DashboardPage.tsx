import React, { useEffect, useState } from 'react'
import { Layout, Typography, Button, Space, Avatar, Dropdown, Badge, Card, Row, Col, Statistic, Progress, Alert, Tag, message } from 'antd'
import { UserOutlined, LogoutOutlined, SettingOutlined, BellOutlined, WhatsAppOutlined, DashboardOutlined, BarChartOutlined, TeamOutlined, CheckCircleOutlined, ClockCircleOutlined, PlusOutlined, MessageOutlined, TrophyOutlined, QrcodeOutlined } from '@ant-design/icons'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import QueueDashboard from '@/components/queue/QueueDashboard'
import CreateQueueModal from '@/components/queue/CreateQueueModal'
import { queueApi } from '@/services/queueApi'

const { Header, Content } = Layout
const { Title, Text } = Typography

const DashboardPage: React.FC = () => {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [createModalVisible, setCreateModalVisible] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleCreateQueue = async (queueData: any) => {
    try {
      await queueApi.createQueue(queueData)
      setCreateModalVisible(false)
      message.success('¡Fila creada exitosamente!')
      // The QueueDashboard component will automatically refresh via socket updates
    } catch (error) {
      console.error('Error creating queue:', error)
      message.error('Error al crear la fila. Por favor intenta nuevamente.')
      throw error // Re-throw to prevent modal from closing
    }
  }

  const handleMenuClick = ({ key }: { key: string }) => {
    switch (key) {
      case 'profile':
        navigate('/profile')
        break
      case 'settings':
        navigate('/settings')
        break
      case 'logout':
        handleLogout()
        break
    }
  }

  const [notifications] = useState(3) // Mock notifications count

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
      danger: true,
    },
  ]

  // Métricas clave según Product Agent - enfoque en valor para pequeños negocios
  const businessMetrics = {
    todayQueues: 12,
    activeCustomers: 8,
    avgWaitTime: 15,
    satisfaction: 4.8,
    whatsappConnected: true,
    messagesCount: 45,
    timesSaved: 120 // minutos ahorrados hoy
  }

  // Estado de configuración WhatsApp (clave para la propuesta de valor)
  const [whatsappSetup, setWhatsappSetup] = useState({
    connected: true,
    phoneNumber: '+56912345678',
    businessName: user?.businessName || 'Mi Negocio',
    setupComplete: true
  })

  return (
    <Layout className="min-h-screen">
      <Header style={{ background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.1)', borderBottom: '1px solid #e5e7eb', padding: '0 16px', height: '64px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%', maxWidth: '1280px', margin: '0 auto' }}>
          {/* Lado izquierdo - Logo y marca */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: '#10b981', padding: '8px', borderRadius: '8px' }}>
                <WhatsAppOutlined style={{ fontSize: '20px', color: 'white' }} />
              </div>
              <div>
                <Title level={4} style={{ margin: 0, color: '#1f2937' }}>
                  FreeFilas
                </Title>
                <Text style={{ fontSize: '12px', color: '#6b7280' }}>Filas por WhatsApp</Text>
              </div>
            </div>
            
            {/* Estado WhatsApp - Solo en pantallas medianas y grandes */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {whatsappSetup.connected ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f0fdf4', padding: '6px 12px', borderRadius: '20px', border: '1px solid #bbf7d0' }}>
                  <CheckCircleOutlined style={{ color: '#16a34a' }} />
                  <Text style={{ fontSize: '14px', color: '#15803d', fontWeight: 500 }}>
                    WhatsApp Activo
                  </Text>
                  <Text style={{ fontSize: '12px', color: '#16a34a' }}>
                    {whatsappSetup.phoneNumber}
                  </Text>
                </div>
              ) : (
                <Alert
                  message="WhatsApp no configurado"
                  type="warning"
                  size="small"
                  showIcon
                  style={{ padding: '4px' }}
                />
              )}
            </div>
          </div>
          
          {/* Lado derecho - Notificaciones y perfil */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Notificaciones */}
            <Badge count={notifications} size="small">
              <Button 
                type="text" 
                icon={<BellOutlined />} 
                style={{ color: '#6b7280' }}
                size="large"
              />
            </Badge>
            
            {/* Botón de Perfil visible */}
            <Button 
              type="text" 
              icon={<UserOutlined />}
              onClick={() => handleMenuClick({ key: 'profile' })}
              style={{ color: '#6b7280', display: 'flex', alignItems: 'center', gap: '4px' }}
              size="large"
            >
              <span>Perfil</span>
            </Button>
            
            {/* Dropdown del usuario */}
            <Dropdown 
              menu={{ items: userMenuItems, onClick: handleMenuClick }} 
              placement="bottomRight"
              trigger={['click']}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '4px 8px', borderRadius: '8px', border: '1px solid transparent', transition: 'all 0.2s' }}>
                <Avatar 
                  src={user?.avatar} 
                  icon={<UserOutlined />} 
                  style={{ background: '#3b82f6', border: '2px solid white', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}
                  size="small"
                />
                <div style={{ textAlign: 'left', minWidth: '120px' }}>
                  <Text style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '120px' }}>
                    {user?.businessName || 'Mi Negocio'}
                  </Text>
                  <Text style={{ display: 'block', fontSize: '12px', color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '120px' }}>
                    {user?.email}
                  </Text>
                </div>
              </div>
            </Dropdown>
          </div>
        </div>
      </Header>
      
      <Content className="p-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          {/* Sección de bienvenida enfocada en valor para pequeños negocios */}
          <div className="mb-8">
            {/* Mensaje de bienvenida personalizado */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-xl border border-green-100 mb-6">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                <div className="flex-1 min-w-0">
                  <Title level={2} className="!mb-3 !text-gray-800">
                    ¡Hola, {whatsappSetup.businessName}! 👋
                  </Title>
                  <div className="mb-4">
                    <Text className="text-gray-600 text-base block">
                      Tu sistema de filas por WhatsApp está funcionando.
                    </Text>
                    <Text strong className="text-green-600 text-base">
                      Has ahorrado {businessMetrics.timesSaved} minutos hoy a tus clientes.
                    </Text>
                  </div>
                  
                  {/* Indicadores de valor rápido */}
                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircleOutlined className="text-green-500" />
                      <Text className="text-sm text-gray-600">Configuración completa</Text>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MessageOutlined className="text-blue-500" />
                      <Text className="text-sm text-gray-600">{businessMetrics.messagesCount} mensajes enviados hoy</Text>
                    </div>
                    <div className="flex items-center space-x-2">
                      <TeamOutlined className="text-orange-500" />
                      <Text className="text-sm text-gray-600">{businessMetrics.activeCustomers} clientes en fila</Text>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 md:mt-0 md:ml-6">
                  <Space direction="vertical" size="small">
                    <Button 
                      type="primary" 
                      icon={<PlusOutlined />}
                      size="large"
                      className="bg-green-500 hover:bg-green-600 border-green-500 w-full md:w-auto"
                      onClick={() => setCreateModalVisible(true)}
                    >
                      Nueva Fila
                    </Button>
                    <Button 
                      icon={<QrcodeOutlined />}
                      size="large"
                      className="w-full md:w-auto"
                      onClick={() => navigate('/qr')}
                    >
                      Códigos QR
                    </Button>
                    <Button 
                      icon={<SettingOutlined />}
                      size="large"
                      className="w-full md:w-auto"
                      onClick={() => navigate('/whatsapp-config')}
                    >
                      Configurar WhatsApp
                    </Button>
                  </Space>
                </div>
              </div>
            </div>

            {/* Métricas de valor para pequeños negocios */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={24} sm={12} lg={6}>
                <Card className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-green-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <Text className="text-gray-500 text-sm font-medium">Tiempo Ahorrado Hoy</Text>
                      <div className="flex items-baseline space-x-1 mt-1">
                        <Text className="text-2xl font-bold text-green-600">{businessMetrics.timesSaved}</Text>
                        <Text className="text-sm text-gray-500">minutos</Text>
                      </div>
                      <Text className="text-xs text-green-600 font-medium">💰 ~$2,400 CLP ahorrados</Text>
                    </div>
                    <div className="bg-green-100 p-3 rounded-full">
                      <TrophyOutlined className="text-xl text-green-600" />
                    </div>
                  </div>
                </Card>
              </Col>
              
              <Col xs={24} sm={12} lg={6}>
                <Card className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-blue-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <Text className="text-gray-500 text-sm font-medium">Clientes Atendidos</Text>
                      <div className="flex items-baseline space-x-1 mt-1">
                        <Text className="text-2xl font-bold text-blue-600">{businessMetrics.activeCustomers}</Text>
                        <Text className="text-sm text-gray-500">activos</Text>
                      </div>
                      <Text className="text-xs text-blue-600 font-medium">📈 +25% vs ayer</Text>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-full">
                      <TeamOutlined className="text-xl text-blue-600" />
                    </div>
                  </div>
                </Card>
              </Col>
              
              <Col xs={24} sm={12} lg={6}>
                <Card className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-orange-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <Text className="text-gray-500 text-sm font-medium">Mensajes WhatsApp</Text>
                      <div className="flex items-baseline space-x-1 mt-1">
                        <Text className="text-2xl font-bold text-orange-600">{businessMetrics.messagesCount}</Text>
                        <Text className="text-sm text-gray-500">enviados</Text>
                      </div>
                      <Text className="text-xs text-orange-600 font-medium">🚀 Automático</Text>
                    </div>
                    <div className="bg-orange-100 p-3 rounded-full">
                      <MessageOutlined className="text-xl text-orange-600" />
                    </div>
                  </div>
                </Card>
              </Col>
              
              <Col xs={24} sm={12} lg={6}>
                <Card className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-purple-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <Text className="text-gray-500 text-sm font-medium">Satisfacción</Text>
                      <div className="flex items-baseline space-x-1 mt-1">
                        <Text className="text-2xl font-bold text-purple-600">{businessMetrics.satisfaction}</Text>
                        <Text className="text-sm text-gray-500">/5.0</Text>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="flex space-x-0.5">
                          {[1,2,3,4,5].map(star => (
                            <span key={star} className={`text-xs ${star <= businessMetrics.satisfaction ? 'text-yellow-400' : 'text-gray-300'}`}>⭐</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="bg-purple-100 p-3 rounded-full">
                      <TrophyOutlined className="text-xl text-purple-600" />
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>
          </div>
          
          {/* Sección de valor agregado y consejos para pequeños negocios */}
          {businessMetrics.todayQueues > 0 && (
            <div className="mb-6">
              <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
                <div className="flex items-start space-x-4">
                  <div className="bg-blue-500 p-3 rounded-full flex-shrink-0">
                    <TrophyOutlined className="text-white text-xl" />
                  </div>
                  <div className="flex-1">
                    <Title level={4} className="!mb-2 text-blue-700">
                      🎉 ¡Excelente trabajo! Tu negocio está optimizado
                    </Title>
                    <Text className="text-blue-600 block mb-3">
                      Has ahorrado <Text strong>{businessMetrics.timesSaved} minutos</Text> a tus clientes hoy. 
                      Esto equivale a aproximadamente <Text strong className="text-green-600">$2,400 CLP</Text> en valor de tiempo.
                    </Text>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <div className="bg-white p-3 rounded-lg border border-blue-100">
                        <div className="flex items-center space-x-2 mb-2">
                          <CheckCircleOutlined className="text-green-500" />
                          <Text className="font-medium text-gray-700">Configuración Completa</Text>
                        </div>
                        <Text className="text-sm text-gray-600">
                          WhatsApp conectado y funcionando automáticamente
                        </Text>
                      </div>
                      
                      <div className="bg-white p-3 rounded-lg border border-blue-100">
                        <div className="flex items-center space-x-2 mb-2">
                          <MessageOutlined className="text-blue-500" />
                          <Text className="font-medium text-gray-700">Comunicación Automática</Text>
                        </div>
                        <Text className="text-sm text-gray-600">
                          {businessMetrics.messagesCount} mensajes enviados sin intervención manual
                        </Text>
                      </div>
                      
                      <div className="bg-white p-3 rounded-lg border border-blue-100">
                        <div className="flex items-center space-x-2 mb-2">
                          <TeamOutlined className="text-orange-500" />
                          <Text className="font-medium text-gray-700">Clientes Satisfechos</Text>
                        </div>
                        <Text className="text-sm text-gray-600">
                          Satisfacción promedio de {businessMetrics.satisfaction}/5.0 ⭐
                        </Text>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-blue-200">
                      <Text className="text-sm text-blue-600">
                        💡 <Text strong>Consejo:</Text> Configura mensajes personalizados para aumentar la satisfacción del cliente.
                      </Text>
                      <Button type="link" size="small" className="p-0 ml-2 text-blue-600">
                        Personalizar mensajes →
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}
          
          <QueueDashboard />
        </div>
      </Content>
      
      <CreateQueueModal
        visible={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        onSubmit={handleCreateQueue}
      />
    </Layout>
  )
}

export default DashboardPage