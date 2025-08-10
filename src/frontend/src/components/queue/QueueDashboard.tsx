import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Typography, Button, Space, Statistic, Tag, Alert, Empty, Tooltip, Progress } from 'antd';
import { PlusOutlined, ReloadOutlined, SettingOutlined, WhatsAppOutlined, PlayCircleOutlined, PauseCircleOutlined, UserOutlined, ClockCircleOutlined, MessageOutlined, TrophyOutlined, BarChartOutlined } from '@ant-design/icons';
import { useSocketStore } from '../../store/socketStore';
import { useAuthStore } from '../../store/authStore';
import type { Queue, QueueStatus } from '../../../../shared/types/queue';
import QueueCard from './QueueCard';
import CreateQueueModal from './CreateQueueModal';
import { queueApi } from '../../services/queueApi';

const { Title, Text } = Typography;

interface QueueDashboardProps {
  businessId?: string;
}

const QueueDashboard: React.FC<QueueDashboardProps> = ({ businessId }) => {
  const [queues, setQueues] = useState<Queue[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const { user } = useAuthStore();
  const { isConnected, activeQueues, connect } = useSocketStore();

  useEffect(() => {
    loadQueues();
    if (!isConnected) {
      connect();
    }
  }, [businessId, isConnected]);

  useEffect(() => {
    // Update local queues when socket store updates
    setQueues(activeQueues);
  }, [activeQueues]);

  const loadQueues = async () => {
    try {
      setLoading(true);
      const response = await queueApi.getQueues();
      setQueues(response.data);
    } catch (error) {
      console.error('Error loading queues:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQueue = async (queueData: any) => {
    try {
      await queueApi.createQueue(queueData);
      setCreateModalVisible(false);
      loadQueues(); // Refresh the list
    } catch (error) {
      console.error('Error creating queue:', error);
    }
  };

  const getQueueStats = () => {
    const activeQueues = queues.filter(q => q.status === 'ACTIVE');
    const totalCustomers = queues.reduce((sum, q) => sum + (q.currentSize || 0), 0);
    const avgWaitTime = queues.length > 0 
      ? Math.round(queues.reduce((sum, q) => sum + (q.estimatedServiceTime || 0), 0) / queues.length)
      : 0;

    return {
      totalQueues: queues.length,
      activeQueues: activeQueues.length,
      totalCustomers,
      avgWaitTime
    };
  };

  const stats = getQueueStats();

  // Onboarding mejorado para pequeños negocios - enfoque en simplicidad
  if (!loading && queues.length === 0) {
    return (
      <div className="queue-dashboard">
        <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-green-200">
          <div className="text-center py-8">
            <div className="bg-green-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <WhatsAppOutlined className="text-3xl text-white" />
            </div>
            
            <Title level={2} className="!mb-3 !text-gray-800">
              🚀 ¡Configura tu primera fila en 2 minutos!
            </Title>
            
            <Text className="text-gray-600 text-lg block mb-6 max-w-2xl mx-auto">
              Transforma la experiencia de tus clientes con filas virtuales por WhatsApp.
              <Text strong className="text-green-600"> Sin apps que descargar, sin complicaciones.</Text>
            </Text>
            
            {/* Beneficios clave para pequeños negocios */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 max-w-4xl mx-auto">
              <div className="bg-white p-4 rounded-lg border border-green-100 shadow-sm">
                <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <ClockCircleOutlined className="text-green-600 text-xl" />
                </div>
                <Title level={5} className="!mb-2">Ahorra Tiempo</Title>
                <Text className="text-sm text-gray-600">
                  Reduce las esperas hasta un <Text strong className="text-green-600">50%</Text> y mejora la satisfacción
                </Text>
              </div>
              
              <div className="bg-white p-4 rounded-lg border border-blue-100 shadow-sm">
                <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <MessageOutlined className="text-blue-600 text-xl" />
                </div>
                <Title level={5} className="!mb-2">100% Automático</Title>
                <Text className="text-sm text-gray-600">
                  Los clientes reciben notificaciones automáticas por <Text strong className="text-blue-600">WhatsApp</Text>
                </Text>
              </div>
              
              <div className="bg-white p-4 rounded-lg border border-orange-100 shadow-sm">
                <div className="bg-orange-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <TrophyOutlined className="text-orange-600 text-xl" />
                </div>
                <Title level={5} className="!mb-2">Más Ingresos</Title>
                <Text className="text-sm text-gray-600">
                  Atiende más clientes y reduce las <Text strong className="text-orange-600">pérdidas por espera</Text>
                </Text>
              </div>
            </div>
            
            {/* Proceso simple de configuración */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 mb-6 max-w-3xl mx-auto">
              <Title level={4} className="!mb-4 text-gray-700">📋 Proceso súper simple:</Title>
              <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-8">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">1</div>
                  <Text className="text-sm">Crea tu fila</Text>
                </div>
                <div className="hidden md:block text-gray-300">→</div>
                <div className="flex items-center space-x-3">
                  <div className="bg-green-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">2</div>
                  <Text className="text-sm">Conecta WhatsApp</Text>
                </div>
                <div className="hidden md:block text-gray-300">→</div>
                <div className="flex items-center space-x-3">
                  <div className="bg-green-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">3</div>
                  <Text className="text-sm">¡Listo para usar!</Text>
                </div>
              </div>
            </div>
            
            <Button 
              type="primary" 
              size="large"
              icon={<PlusOutlined />}
              onClick={() => setCreateModalVisible(true)}
              className="bg-green-500 hover:bg-green-600 border-green-500 text-lg px-8 py-6 h-auto font-semibold"
            >
              🚀 Crear Mi Primera Fila (2 min)
            </Button>
            
            <Text className="block text-xs text-gray-500 mt-4">
              ✅ Gratis por 30 días • ✅ Sin tarjeta de crédito • ✅ Soporte en español
            </Text>
          </div>
        </Card>
        
        <CreateQueueModal
          visible={createModalVisible}
          onCancel={() => setCreateModalVisible(false)}
          onSubmit={handleCreateQueue}
        />
      </div>
    );
  }

  return (
    <div className="queue-dashboard">
      <div className="dashboard-header mb-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center">
            <div className="mb-4 md:mb-0">
              <div className="flex items-center space-x-3 mb-2">
                <div className="bg-green-500 p-2 rounded-lg">
                  <WhatsAppOutlined className="text-white text-lg" />
                </div>
                <div>
                  <Title level={3} className="!mb-0 !text-gray-800">
                    Mis Filas WhatsApp
                  </Title>
                  <Text className="text-sm text-gray-500">
                    Gestión en tiempo real
                  </Text>
                </div>
              </div>
              
              {/* Resumen rápido de valor */}
              <div className="flex flex-wrap gap-4 mt-3">
                <div className="flex items-center space-x-2 bg-green-50 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <Text className="text-sm text-green-700 font-medium">
                    {stats.activeQueues} filas activas
                  </Text>
                </div>
                <div className="flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-full">
                  <UserOutlined className="text-blue-600 text-xs" />
                  <Text className="text-sm text-blue-700 font-medium">
                    {stats.totalCustomers} clientes en espera
                  </Text>
                </div>
                {isConnected && (
                  <div className="flex items-center space-x-2 bg-orange-50 px-3 py-1 rounded-full">
                    <MessageOutlined className="text-orange-600 text-xs" />
                    <Text className="text-sm text-orange-700 font-medium">
                      Notificaciones automáticas
                    </Text>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex flex-col space-y-2">
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => setCreateModalVisible(true)}
                className="bg-green-500 hover:bg-green-600 border-green-500"
                size="large"
              >
                Nueva Fila
              </Button>
              <Button 
                icon={<ReloadOutlined />} 
                onClick={loadQueues}
                loading={loading}
                size="large"
                className="w-full"
              >
                Actualizar
              </Button>
            </div>
          </div>
        </div>
      </div>

      {!isConnected && (
        <Alert
          message="Conexión WhatsApp perdida"
          description="Intentando reconectar para actualizaciones en tiempo real..."
          type="warning"
          showIcon
          className="mb-4"
          action={
            <Button size="small" onClick={connect}>
              Reconectar
            </Button>
          }
        />
      )}

      {/* Enhanced Statistics Cards */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card className="hover:shadow-md transition-shadow">
            <Statistic
              title="Total de Filas"
              value={stats.totalQueues}
              prefix={<SettingOutlined className="text-blue-500" />}
              valueStyle={{ color: '#1890ff' }}
            />
            <div className="mt-2">
              <Text className="text-xs text-gray-500">
                {stats.activeQueues} activas
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="hover:shadow-md transition-shadow">
            <Statistic
              title="Clientes en Espera"
              value={stats.totalCustomers}
              prefix={<UserOutlined className="text-green-500" />}
              valueStyle={{ color: '#52c41a' }}
            />
            <div className="mt-2">
              <Progress 
                percent={Math.min((stats.totalCustomers / 50) * 100, 100)} 
                size="small" 
                strokeColor="#52c41a"
                showInfo={false}
              />
              <Text className="text-xs text-gray-500">
                Capacidad utilizada
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="hover:shadow-md transition-shadow">
            <Statistic
              title="Tiempo Promedio"
              value={stats.avgWaitTime}
              suffix="min"
              prefix={<PlayCircleOutlined className="text-orange-500" />}
              valueStyle={{ color: '#fa8c16' }}
            />
            <div className="mt-2">
              <Tag color={stats.avgWaitTime <= 10 ? 'green' : stats.avgWaitTime <= 20 ? 'orange' : 'red'}>
                {stats.avgWaitTime <= 10 ? 'Excelente' : stats.avgWaitTime <= 20 ? 'Bueno' : 'Mejorable'}
              </Tag>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="hover:shadow-md transition-shadow">
            <Statistic
              title="Filas Activas"
              value={stats.activeQueues}
              prefix={<PlayCircleOutlined className="text-green-500" />}
              valueStyle={{ color: '#52c41a' }}
            />
            <div className="mt-2">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <Text className="text-xs text-green-600">En tiempo real</Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Queue Cards Section */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-4">
          <Title level={4} className="!mb-0">
            Mis Filas ({queues.length})
          </Title>
          <Space>
            <Tag color={isConnected ? 'green' : 'red'}>
              {isConnected ? 'Conectado' : 'Desconectado'}
            </Tag>
          </Space>
        </div>
        
        {loading ? (
          <Row gutter={[16, 16]}>
            {[1, 2, 3].map((i) => (
              <Col key={i} xs={24} sm={12} lg={8} xl={6}>
                <Card loading={true} />
              </Col>
            ))}
          </Row>
        ) : queues.length === 0 ? (
          <Card className="text-center py-8">
            <Title level={4} className="text-gray-500">
              No hay filas creadas
            </Title>
            <Text className="text-gray-400 mb-4 block">
              Crea tu primera fila para comenzar a gestionar clientes
            </Text>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => setCreateModalVisible(true)}
            >
              Crear Primera Fila
            </Button>
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {queues.map((queue) => (
              <Col xs={24} lg={12} xl={8} key={queue.id}>
                <QueueCard queue={queue} onRefresh={loadQueues} />
              </Col>
            ))}
          </Row>
        )}
      </div>

      {/* Sección de valor y consejos para pequeños negocios */}
      {queues.length > 0 && (
        <div className="mt-8 space-y-4">
          {/* Consejo principal */}
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <div className="flex items-start space-x-4">
              <div className="bg-green-500 p-3 rounded-full flex-shrink-0">
                <TrophyOutlined className="text-white text-xl" />
              </div>
              <div className="flex-1">
                <Title level={4} className="!mb-2 text-green-700">
                  🎯 Optimiza tu negocio con estos consejos
                </Title>
                <Text className="text-green-600 block mb-4">
                  Aprovecha al máximo FreeFilas para aumentar tus ingresos y satisfacción del cliente.
                </Text>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-lg border border-green-100">
                    <div className="flex items-center space-x-2 mb-2">
                      <MessageOutlined className="text-blue-500" />
                      <Text className="font-medium text-gray-700">Personaliza tus mensajes</Text>
                    </div>
                    <Text className="text-sm text-gray-600 mb-3">
                      Configura mensajes automáticos con el nombre de tu negocio para una experiencia más personal.
                    </Text>
                    <Button size="small" type="link" className="p-0 text-blue-600">
                      Configurar mensajes →
                    </Button>
                  </div>
                  
                  <div className="bg-white p-4 rounded-lg border border-orange-100">
                    <div className="flex items-center space-x-2 mb-2">
                      <BarChartOutlined className="text-orange-500" />
                      <Text className="font-medium text-gray-700">Analiza tus métricas</Text>
                    </div>
                    <Text className="text-sm text-gray-600 mb-3">
                      Revisa los horarios pico para optimizar tu personal y reducir tiempos de espera.
                    </Text>
                    <Button size="small" type="link" className="p-0 text-orange-600">
                      Ver estadísticas →
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
          
          {/* Estadísticas de impacto */}
          <Card className="bg-blue-50 border-blue-200">
            <div className="text-center">
              <Title level={5} className="!mb-3 text-blue-700">
                📊 Tu impacto con FreeFilas
              </Title>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Text className="text-2xl font-bold text-green-600 block">{stats.totalCustomers * 15}</Text>
                  <Text className="text-sm text-gray-600">Minutos ahorrados</Text>
                </div>
                <div>
                  <Text className="text-2xl font-bold text-blue-600 block">{stats.totalQueues}</Text>
                  <Text className="text-sm text-gray-600">Filas gestionadas</Text>
                </div>
                <div>
                  <Text className="text-2xl font-bold text-orange-600 block">4.8</Text>
                  <Text className="text-sm text-gray-600">Satisfacción promedio</Text>
                </div>
                <div>
                  <Text className="text-2xl font-bold text-purple-600 block">$0</Text>
                  <Text className="text-sm text-gray-600">Costo de implementación</Text>
                </div>
              </div>
              <Text className="text-xs text-gray-500 mt-4 block">
                💡 Los negocios que usan FreeFilas reportan un 25% menos de quejas por esperas
              </Text>
            </div>
          </Card>
        </div>
      )}

      <CreateQueueModal
        visible={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        onSubmit={handleCreateQueue}
      />
    </div>
  );
};

export default QueueDashboard;