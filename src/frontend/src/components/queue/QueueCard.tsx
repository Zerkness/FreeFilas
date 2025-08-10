import React, { useState } from 'react';
import { Card, Typography, Button, Space, Tag, Dropdown, Progress, Avatar, List, Tooltip, Badge } from 'antd';
import { 
  PlayCircleOutlined, 
  PauseCircleOutlined, 
  StopOutlined, 
  MoreOutlined,
  UserOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  SettingOutlined,
  EyeOutlined,
  WhatsAppOutlined,
  NotificationOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';
import type { Queue, QueueStatus, Customer as QueueCustomer } from '../../../../shared/types/queue';
import { queueApi } from '../../services/queueApi';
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
        className="queue-card hover:shadow-lg transition-all duration-300 border-l-4"
        style={{
          borderLeftColor: queue.status === 'ACTIVE' ? '#52c41a' : 
                          queue.status === 'PAUSED' ? '#fa8c16' : '#ff4d4f'
        }}
        loading={loading}
        actions={[
          <Tooltip key="view" title="Ver todos los clientes">
            <Button 
              type="text" 
              icon={<EyeOutlined />}
              onClick={() => setShowCustomers(true)}
              className="flex items-center"
            >
              Gestionar
            </Button>
          </Tooltip>,
          <Dropdown 
            key="menu" 
            menu={{ items: menuItems }} 
            trigger={['click']}
            placement="bottomRight"
          >
            <Tooltip title="Más opciones">
              <Button type="text" icon={<MoreOutlined />} />
            </Tooltip>
          </Dropdown>
        ]}
      >
        <div className="queue-header mb-4">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center mb-1">
                <Title level={4} className="!mb-0 mr-2">
                  {queue.name}
                </Title>
                <WhatsAppOutlined className="text-green-500" />
              </div>
              {queue.description && (
                <Text className="text-gray-500 text-sm">
                  {queue.description}
                </Text>
              )}
            </div>
            <div className="flex flex-col items-end">
              <Tag color={getStatusColor(queue.status)} className="mb-1">
                {getStatusText(queue.status)}
              </Tag>
              {queue.status === 'ACTIVE' && (
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1"></div>
                  <Text className="text-xs text-green-600">En vivo</Text>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="queue-metrics mb-4">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <TeamOutlined className="text-blue-500" />
                <Text strong className="text-blue-700">
                  {queue.currentSize || 0}
                </Text>
              </div>
              <Text className="text-xs text-blue-600 mt-1">En fila</Text>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <ClockCircleOutlined className="text-orange-500" />
                <Text strong className="text-orange-700">
                  {queue.estimatedServiceTime}m
                </Text>
              </div>
              <Text className="text-xs text-orange-600 mt-1">Tiempo est.</Text>
            </div>
          </div>
          
          <div className="mb-2">
            <div className="flex justify-between items-center mb-1">
              <Text className="text-xs text-gray-600">Capacidad</Text>
              <Text className="text-xs text-gray-600">
                {queue.currentSize || 0} / {queue.maxSize}
              </Text>
            </div>
            <Progress 
              percent={getCapacityPercentage()} 
              status={getCapacityStatus()}
              size="small"
              showInfo={false}
              strokeColor={{
                '0%': '#52c41a',
                '70%': '#fa8c16',
                '90%': '#ff4d4f'
              }}
            />
          </div>
        </div>

        {previewCustomers.length > 0 && (
          <div className="queue-preview">
            <div className="flex items-center justify-between mb-2">
              <Text className="text-gray-600 text-sm font-medium">
                Próximos clientes
              </Text>
              <Badge 
                count={queue.currentSize || 0} 
                size="small" 
                style={{ backgroundColor: '#52c41a' }}
              />
            </div>
            <div className="space-y-2">
              {previewCustomers.map((customer, index) => (
                <div key={customer.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="relative">
                      <Avatar 
                        size="small" 
                        icon={<UserOutlined />} 
                        className="mr-2"
                        style={{ backgroundColor: index === 0 ? '#52c41a' : '#d9d9d9' }}
                      />
                      {index === 0 && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      )}
                    </div>
                    <div>
                      <Text className="text-sm font-medium">{customer.name}</Text>
                      <br />
                      <Text className="text-xs text-gray-500">
                        #{customer.position} {index === 0 ? '. Siguiente' : ''}
                      </Text>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    {customer.status === 'CALLED' && (
                      <NotificationOutlined className="text-blue-500 text-xs" />
                    )}
                    <Tag 
                      size="small" 
                      color={customer.status === 'CALLED' ? 'blue' : index === 0 ? 'green' : 'default'}
                    >
                      {customer.status === 'CALLED' ? 'Llamado' : index === 0 ? 'Siguiente' : 'Esperando'}
                    </Tag>
                  </div>
                </div>
              ))}
            </div>
            {(queue.currentSize || 0) > 3 && (
              <div className="text-center mt-2">
                <Text className="text-xs text-gray-400">
                  +{(queue.currentSize || 0) - 3} clientes más en la fila
                </Text>
              </div>
            )}
          </div>
        )}

        {(queue.currentSize || 0) === 0 && (
          <div className="text-center py-6 bg-gray-50 rounded-lg">
            <UserOutlined className="text-2xl text-gray-300 mb-2" />
            <div>
              <Text className="text-gray-400 block">
                Fila vacía
              </Text>
              <Text className="text-xs text-gray-400">
                Los clientes aparecerán aquí cuando se unan
              </Text>
            </div>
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