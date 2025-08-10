import React, { useState, useEffect } from 'react';
import { 
  Modal, 
  Table, 
  Button, 
  Space, 
  Tag, 
  Input, 
  Select, 
  Typography, 
  Avatar,
  Popconfirm,
  App,
  Tooltip
} from 'antd';
import { 
  UserOutlined, 
  PhoneOutlined, 
  ClockCircleOutlined,
  SoundOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import type { Queue, Customer as QueueCustomer, CustomerStatus } from "@/shared/types/queue";
import { queueApi } from '../../services/queueApi';
import { useSocketStore } from '../../store/socketStore';
import CustomerActions from './CustomerActions';

const { Text } = Typography;
const { Search } = Input;
const { Option } = Select;

interface CustomerListProps {
  queueId: string;
  visible: boolean;
  onClose: () => void;
  queue: Queue;
}

const CustomerList: React.FC<CustomerListProps> = ({ 
  queueId, 
  visible, 
  onClose, 
  queue 
}) => {
  const { message } = App.useApp();
  const [customers, setCustomers] = useState<QueueCustomer[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | 'all'>('all');
  const { queueUpdates } = useSocketStore();

  useEffect(() => {
    if (visible) {
      loadCustomers();
    }
  }, [visible, queueId]);

  useEffect(() => {
    // Update customers when socket updates arrive
    const updates = queueUpdates[queueId];
    if (updates && updates.length > 0) {
      loadCustomers();
    }
  }, [queueUpdates, queueId]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const response = await queueApi.getQueueCustomers(queueId);
      setCustomers(response.data);
    } catch (error) {
      console.error('Error loading customers:', error);
      message.error('Error al cargar los clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleCallNext = async () => {
    try {
      await queueApi.callNextCustomer(queueId);
      message.success('Cliente llamado exitosamente');
      loadCustomers();
    } catch (error) {
      console.error('Error calling next customer:', error);
      message.error('Error al llamar al siguiente cliente');
    }
  };

  const handleServeCustomer = async (customerId: string) => {
    try {
      await queueApi.serveCustomer(customerId);
      message.success('Cliente atendido exitosamente');
      loadCustomers();
    } catch (error) {
      console.error('Error serving customer:', error);
      message.error('Error al marcar cliente como atendido');
    }
  };

  const handleRemoveCustomer = async (customerId: string) => {
    try {
      await queueApi.updateCustomerStatus(customerId, 'LEFT');
      message.success('Cliente removido de la fila');
      loadCustomers();
    } catch (error) {
      console.error('Error removing customer:', error);
      message.error('Error al remover cliente');
    }
  };

  const getStatusColor = (status: CustomerStatus) => {
    switch (status) {
      case 'WAITING': return 'blue';
      case 'CALLED': return 'orange';
      case 'SERVED': return 'green';
      case 'LEFT': return 'red';
      case 'NO_SHOW': return 'red';
      default: return 'default';
    }
  };

  const getStatusText = (status: CustomerStatus) => {
    switch (status) {
      case 'WAITING': return 'Esperando';
      case 'CALLED': return 'Llamado';
      case 'SERVED': return 'Atendido';
      case 'LEFT': return 'Se fue';
      case 'NO_SHOW': return 'No se presentó';
      default: return status;
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchText.toLowerCase()) ||
                         customer.phoneNumber.includes(searchText);
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const nextCustomer = customers.find(c => c.status === 'WAITING');

  const columns = [
    {
      title: 'Posición',
      dataIndex: 'position',
      key: 'position',
      width: 80,
      sorter: (a: QueueCustomer, b: QueueCustomer) => a.position - b.position,
      render: (position: number, record: QueueCustomer) => (
        <div className="text-center">
          <Text strong className={record.status === 'CALLED' ? 'text-orange-500' : ''}>
            #{position}
          </Text>
        </div>
      )
    },
    {
      title: 'Cliente',
      key: 'customer',
      render: (record: QueueCustomer) => (
        <div className="flex items-center">
          <Avatar 
            icon={<UserOutlined />} 
            className="mr-3"
            style={{ backgroundColor: record.status === 'CALLED' ? '#fa8c16' : '#1890ff' }}
          />
          <div>
            <Text strong>{record.name}</Text>
            <br />
            <Text className="text-gray-500 text-sm">
              <PhoneOutlined className="mr-1" />
              {record.phoneNumber}
            </Text>
          </div>
        </div>
      )
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      filters: [
        { text: 'Esperando', value: 'WAITING' },
        { text: 'Llamado', value: 'CALLED' },
        { text: 'Atendido', value: 'SERVED' },
        { text: 'Se fue', value: 'LEFT' },
        { text: 'No se presentó', value: 'NO_SHOW' }
      ],
      onFilter: (value: string | number | boolean, record: QueueCustomer) => record.status === value,
      render: (status: CustomerStatus) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      )
    },
    {
      title: 'Tiempo Estimado',
      key: 'estimatedTime',
      width: 130,
      render: (record: QueueCustomer) => (
        <div className="text-center">
          <ClockCircleOutlined className="mr-1" />
          <Text>{record.estimatedWaitTime || 0} min</Text>
        </div>
      )
    },
    {
      title: 'Hora de Llegada',
      dataIndex: 'joinedAt',
      key: 'joinedAt',
      width: 120,
      render: (joinedAt: string) => (
        <Text className="text-gray-500">
          {new Date(joinedAt).toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </Text>
      )
    },
    {
      title: 'Acciones',
      key: 'actions',
      width: 200,
      render: (record: QueueCustomer) => (
        <CustomerActions
          customer={record}
          onCall={() => handleCallNext()}
          onServe={() => handleServeCustomer(record.id)}
          onRemove={() => handleRemoveCustomer(record.id)}
          isNext={record.id === nextCustomer?.id}
        />
      )
    }
  ];

  return (
    <Modal
      title={
        <div className="flex items-center justify-between">
          <div>
            <Text strong className="text-lg">{queue.name}</Text>
            <br />
            <Text className="text-gray-500">
              {customers.length} clientes • {customers.filter(c => c.status === 'WAITING').length} esperando
            </Text>
          </div>
          <Tag color={queue.status === 'ACTIVE' ? 'green' : 'orange'}>
            {queue.status === 'ACTIVE' ? 'Activa' : 'Pausada'}
          </Tag>
        </div>
      }
      open={visible}
      onCancel={onClose}
      width={1000}
      footer={[
        <Button key="close" onClick={onClose}>
          Cerrar
        </Button>,
        <Button 
          key="refresh" 
          icon={<ReloadOutlined />} 
          onClick={loadCustomers}
          loading={loading}
        >
          Actualizar
        </Button>,
        nextCustomer && (
          <Button 
            key="callNext" 
            type="primary" 
            icon={<SoundOutlined />}
            onClick={handleCallNext}
          >
            Llamar Siguiente
          </Button>
        )
      ].filter(Boolean)}
    >
      <div className="mb-4">
        <Space className="w-full" direction="vertical">
          <div className="flex gap-4">
            <Search
              placeholder="Buscar por nombre o teléfono"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ flex: 1 }}
              prefix={<SearchOutlined />}
            />
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 150 }}
            >
              <Option value="all">Todos los estados</Option>
              <Option value="WAITING">Esperando</Option>
              <Option value="CALLED">Llamado</Option>
              <Option value="SERVED">Atendido</Option>
              <Option value="LEFT">Se fue</Option>
              <Option value="NO_SHOW">No se presentó</Option>
            </Select>
          </div>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredCustomers}
        rowKey="id"
        loading={loading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => 
            `${range[0]}-${range[1]} de ${total} clientes`
        }}
        scroll={{ x: 800 }}
        rowClassName={(record) => 
          record.status === 'CALLED' ? 'bg-orange-50' : ''
        }
      />
    </Modal>
  );
};

export default CustomerList;