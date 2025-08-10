import React from 'react';
import { Button, Space, Popconfirm, Tooltip } from 'antd';
import { 
  SoundOutlined, 
  CheckCircleOutlined, 
  DeleteOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import type { Customer as QueueCustomer, CustomerStatus } from "../../../../shared/types/queue";

interface CustomerActionsProps {
  customer: QueueCustomer;
  onCall: () => void;
  onServe: () => void;
  onRemove: () => void;
  isNext: boolean;
}

const CustomerActions: React.FC<CustomerActionsProps> = ({
  customer,
  onCall,
  onServe,
  onRemove,
  isNext
}) => {
  const getActionsForStatus = (status: CustomerStatus) => {
    switch (status) {
      case 'WAITING':
        return (
          <Space size="small">
            {isNext && (
              <Tooltip title="Llamar al siguiente cliente">
                <Button
                  type="primary"
                  size="small"
                  icon={<SoundOutlined />}
                  onClick={onCall}
                >
                  Llamar
                </Button>
              </Tooltip>
            )}
            <Popconfirm
              title="¿Remover cliente?"
              description="¿Estás seguro de que quieres remover este cliente de la fila?"
              onConfirm={onRemove}
              okText="Sí"
              cancelText="No"
            >
              <Tooltip title="Remover de la fila">
                <Button
                  size="small"
                  icon={<DeleteOutlined />}
                  danger
                >
                  Remover
                </Button>
              </Tooltip>
            </Popconfirm>
          </Space>
        );
      
      case 'CALLED':
        return (
          <Space size="small">
            <Tooltip title="Marcar como atendido">
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                onClick={onServe}
              >
                Atender
              </Button>
            </Tooltip>
            <Popconfirm
              title="¿Cliente no se presentó?"
              description="¿Marcar como 'no se presentó' y remover de la fila?"
              onConfirm={onRemove}
              okText="Sí"
              cancelText="No"
            >
              <Tooltip title="No se presentó">
                <Button
                  size="small"
                  icon={<ClockCircleOutlined />}
                  danger
                >
                  No Show
                </Button>
              </Tooltip>
            </Popconfirm>
          </Space>
        );
      
      case 'SERVED':
      case 'LEFT':
      case 'NO_SHOW':
        return (
          <Button size="small" disabled>
            Finalizado
          </Button>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="customer-actions">
      {getActionsForStatus(customer.status)}
    </div>
  );
};

export default CustomerActions;