import React from 'react';
import { Modal, Form, Input, InputNumber, Switch, Typography, Space } from 'antd';
import { TeamOutlined, ClockCircleOutlined, SettingOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Text } = Typography;

interface CreateQueueModalProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (values: any) => void;
}

const CreateQueueModal: React.FC<CreateQueueModalProps> = ({
  visible,
  onCancel,
  onSubmit
}) => {
  const [form] = Form.useForm();

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      onSubmit(values);
      form.resetFields();
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title="Crear Nueva Fila"
      open={visible}
      onCancel={handleCancel}
      onOk={handleSubmit}
      okText="Crear Fila"
      cancelText="Cancelar"
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          maxSize: 50,
          estimatedServiceTime: 15,
          status: 'ACTIVE'
        }}
      >
        <Form.Item
          name="name"
          label="Nombre de la Fila"
          rules={[
            { required: true, message: 'Por favor ingresa el nombre de la fila' },
            { min: 3, message: 'El nombre debe tener al menos 3 caracteres' },
            { max: 50, message: 'El nombre no puede exceder 50 caracteres' }
          ]}
        >
          <Input 
            placeholder="Ej: Fila Principal, Atención VIP, etc."
            prefix={<TeamOutlined />}
          />
        </Form.Item>

        <Form.Item
          name="description"
          label="Descripción (Opcional)"
          rules={[
            { max: 200, message: 'La descripción no puede exceder 200 caracteres' }
          ]}
        >
          <TextArea 
            placeholder="Describe el propósito de esta fila..."
            rows={3}
            showCount
            maxLength={200}
          />
        </Form.Item>

        <Space direction="vertical" className="w-full">
          <Form.Item
            name="maxSize"
            label="Capacidad Máxima"
            rules={[
              { required: true, message: 'Por favor define la capacidad máxima' },
              { type: 'number', min: 1, message: 'La capacidad debe ser al menos 1' },
              { type: 'number', max: 200, message: 'La capacidad no puede exceder 200' }
            ]}
          >
            <InputNumber
              className="w-full"
              placeholder="50"
              min={1}
              max={200}
              prefix={<TeamOutlined />}
              addonAfter="clientes"
            />
          </Form.Item>

          <Text className="text-gray-500 text-sm">
            Define cuántos clientes pueden estar en la fila simultáneamente
          </Text>
        </Space>

        <Space direction="vertical" className="w-full mt-4">
          <Form.Item
            name="estimatedServiceTime"
            label="Tiempo Estimado de Atención"
            rules={[
              { required: true, message: 'Por favor define el tiempo estimado' },
              { type: 'number', min: 1, message: 'El tiempo debe ser al menos 1 minuto' },
              { type: 'number', max: 120, message: 'El tiempo no puede exceder 120 minutos' }
            ]}
          >
            <InputNumber
              className="w-full"
              placeholder="15"
              min={1}
              max={120}
              prefix={<ClockCircleOutlined />}
              addonAfter="minutos"
            />
          </Form.Item>

          <Text className="text-gray-500 text-sm">
            Tiempo promedio que toma atender a cada cliente (usado para calcular tiempos de espera)
          </Text>
        </Space>

        <Form.Item
          name="autoStart"
          label="Configuración Inicial"
          valuePropName="checked"
          initialValue={true}
        >
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <Text strong>Iniciar fila automáticamente</Text>
              <br />
              <Text className="text-gray-500 text-sm">
                La fila estará activa inmediatamente después de crearla
              </Text>
            </div>
            <Switch defaultChecked />
          </div>
        </Form.Item>

        <div className="bg-blue-50 p-4 rounded-lg mt-4">
          <div className="flex items-start">
            <SettingOutlined className="text-blue-500 mt-1 mr-2" />
            <div>
              <Text strong className="text-blue-700">
                Configuración Avanzada
              </Text>
              <br />
              <Text className="text-blue-600 text-sm">
                Podrás modificar horarios de atención, notificaciones automáticas y otras configuraciones después de crear la fila.
              </Text>
            </div>
          </div>
        </div>
      </Form>
    </Modal>
  );
};

export default CreateQueueModal;