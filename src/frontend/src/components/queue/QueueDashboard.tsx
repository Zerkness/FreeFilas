import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Typography, Button, Space, Statistic, Tag, Alert } from 'antd';
import { PlusOutlined, ReloadOutlined, SettingOutlined } from '@ant-design/icons';
import { useSocketStore } from '@/store/socketStore';
import { useAuthStore } from '@/store/authStore';
import { Queue, QueueStatus } from '@/types/queue';
import QueueCard from './QueueCard';
import CreateQueueModal from './CreateQueueModal';
import { queueApi } from '@/services/queueApi';

const { Title, Text } = Typography;

interface QueueDashboardProps {
  businessId: string;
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
  }, [businessId, isConnected, connect]);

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

  return (
    <div className="queue-dashboard">
      <div className="dashboard-header mb-6">
        <div className="flex justify-between items-center">
          <div>
            <Title level={2} className="!mb-2">
              Gestión de Filas
            </Title>
            <Text className="text-gray-600">
              Administra tus filas y clientes en tiempo real
            </Text>
          </div>
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={loadQueues}
              loading={loading}
            >
              Actualizar
            </Button>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => setCreateModalVisible(true)}
            >
              Nueva Fila
            </Button>
          </Space>
        </div>
      </div>

      {!isConnected && (
        <Alert
          message="Conexión perdida"
          description="Intentando reconectar para actualizaciones en tiempo real..."
          type="warning"
          showIcon
          className="mb-4"
        />
      )}

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total de Filas"
              value={stats.totalQueues}
              prefix={<SettingOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Filas Activas"
              value={stats.activeQueues}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Clientes en Espera"
              value={stats.totalCustomers}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tiempo Promedio"
              value={stats.avgWaitTime}
              suffix="min"
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Queue Cards */}
      {loading ? (
        <div className="text-center py-8">
          <Text>Cargando filas...</Text>
        </div>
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

      <CreateQueueModal
        visible={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        onSubmit={handleCreateQueue}
      />
    </div>
  );
};

export default QueueDashboard;