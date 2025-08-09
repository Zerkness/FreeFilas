import React, { useState } from 'react';
import { Card, Typography, Button, Space, Tag, Dropdown, Progress, Avatar, List } from 'antd';
import { 
  PlayCircleOutlined, 
  PauseCircleOutlined, 
  StopOutlined, 
  MoreOutlined,
  UserOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  SettingOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { Queue, QueueStatus, QueueCustomer } from '@/types/queue';
import { queueApi } from '@/services/queueApi';
import CustomerList from '../customer/CustomerList';

const { Title, Text } = Typography;

interface QueueCardProps {
  queue: Queue;
  onRefresh: () => void;
}

const QueueCard: React.FC<QueueCardProps> = ({ queue, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [showCustomers, setShowCustomers] = useState(false);

  const getStatusColor = (status: QueueStatus) => {
    switch (status) {
      case 'ACTIVE': return 'green';
      case 'PAUSED': return 'orange';
      case 'CLOSED': return 'red';
      default: return 'default';
    }
  };

  const getStatusText = (status: QueueStatus) => {
    switch (status) {
      case 'ACTIVE': return 'Activa';
      case 'PAUSED': return 'Pausada';
      case 'CLOSED': return 'Cerrada';
      default: return status;
    }
  };

  const handleStatusChange = async (newStatus: QueueStatus) => {
    try {
      setLoading(true);
      await queueApi.updateQueueStatus(queue.id, newStatus);
      onRefresh();
    } catch (error) {
      console.error('Error updating queue status:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCapacityPercentage = () => {
    return Math.round(((queue.currentSize || 0) / queue.maxSize) * 100);
  };

  const getCapacityStatus = () => {
    const percentage = getCapacityPercentage();
    if (percentage >= 90) return 'exception';
    if (percentage >= 70) return 'active';
    return 'normal';
  };

  const menuItems = [
    {
      key: 'view',
      icon: <EyeOutlined />,
      label: 'Ver Detalles',
      onClick: () => setShowCustomers(true)
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Configurar'
    },
    {
      type: 'divider' as const
    },
    ...(queue.status === 'ACTIVE' ? [
      {
        key: 'pause',
        icon: <PauseCircleOutlined />,
        label: 'Pausar Fila',
        onClick: () => handleStatusChange('PAUSED')
      }
    ] : []),
    ...(queue.status === 'PAUSED' ? [
      {
        key: 'resume',
        icon: <PlayCircleOutlined />,
        label: 'Reanudar Fila',
        onClick: () => handleStatusChange('ACTIVE')
      }
    ] : []),
    {
      key: 'close',
      icon: <StopOutlined />,
      label: 'Cerrar Fila',
      onClick: () => handleStatusChange('CLOSED'),
      danger: true
    }
  ];

  // Mock customers for preview (first 3)
  const previewCustomers = [
    { id: '1', name: 'Juan Pérez', position: 1, status: 'WAITING' as const },
    { id: '2', name: 'María González', position: 2, status: 'WAITING' as const },
    { id: '3', name: 'Carlos López', position: 3, status: 'CALLED' as const }
  ].slice(0, Math.min(3, queue.currentSize || 0));

  return (
    <>
      <Card
        className="queue-card hover:shadow-lg transition-shadow"
        loading={loading}
        actions={[
          <Button 
            key="view" 
            type="text" 
            icon={<EyeOutlined />}
            onClick={() => setShowCustomers(true)}
          >
            Ver Clientes
          </Button>,
          <Dropdown 
            key="menu" 
            menu={{ items: menuItems }} 
            trigger={['click']}
            placement="bottomRight"
          >
            <Button type="text" icon={<MoreOutlined />} />
          </Dropdown>
        ]}
      >
        <div className="queue-header mb-4">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <Title level={4} className="!mb-1">
                {queue.name}
              </Title>
              {queue.description && (
                <Text className="text-gray-500 text-sm">
                  {queue.description}
                </Text>
              )}
            </div>
            <Tag color={getStatusColor(queue.status)}>
              {getStatusText(queue.status)}
            </Tag>
          </div>
        </div>

        <div className="queue-metrics mb-4">
          <Space direction="vertical" className="w-full">
            <div className="flex justify-between items-center">
              <Text className="text-gray-600">
                <TeamOutlined className="mr-1" />
                Capacidad
              </Text>
              <Text strong>
                {queue.currentSize || 0} / {queue.maxSize}
              </Text>
            </div>
            <Progress 
              percent={getCapacityPercentage()} 
              status={getCapacityStatus()}
              size="small"
              showInfo={false}
            />
            
            <div className="flex justify-between items-center">
              <Text className="text-gray-600">
                <ClockCircleOutlined className="mr-1" />
                Tiempo promedio
              </Text>
              <Text strong>
                {queue.estimatedServiceTime} min
              </Text>
            </div>
          </Space>
        </div>

        {previewCustomers.length > 0 && (
          <div className="queue-preview">
            <Text className="text-gray-600 text-sm mb-2 block">
              Próximos clientes:
            </Text>
            <List
              size="small"
              dataSource={previewCustomers}
              renderItem={(customer) => (
                <List.Item className="!px-0 !py-1">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center">
                      <Avatar 
                        size="small" 
                        icon={<UserOutlined />} 
                        className="mr-2"
                      />
                      <div>
                        <Text className="text-sm">{customer.name}</Text>
                        <br />
                        <Text className="text-xs text-gray-500">
                          Posición {customer.position}
                        </Text>
                      </div>
                    </div>
                    <Tag 
                      size="small" 
                      color={customer.status === 'CALLED' ? 'blue' : 'default'}
                    >
                      {customer.status === 'CALLED' ? 'Llamado' : 'Esperando'}
                    </Tag>
                  </div>
                </List.Item>
              )}
            />
            {(queue.currentSize || 0) > 3 && (
              <Text className="text-xs text-gray-400">
                +{(queue.currentSize || 0) - 3} clientes más
              </Text>
            )}
          </div>
        )}

        {(queue.currentSize || 0) === 0 && (
          <div className="text-center py-4">
            <Text className="text-gray-400">
              No hay clientes en la fila
            </Text>
          </div>
        )}
      </Card>

      <CustomerList
        queueId={queue.id}
        visible={showCustomers}
        onClose={() => setShowCustomers(false)}
        queue={queue}
      />
    </>
  );
};

export default QueueCard;