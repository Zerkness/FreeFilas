import React, { useState } from 'react';
import { Modal, Form, Input, InputNumber, Switch, Typography, Space, Steps, Card, Alert } from 'antd';
import { TeamOutlined, ClockCircleOutlined, SettingOutlined, WhatsAppOutlined, CheckCircleOutlined, RocketOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Text } = Typography;

interface QueueFormValues {
  name: string;
  description?: string;
  maxSize: number;
  estimatedServiceTime: number;
  autoStart: boolean;
  whatsappNotifications: boolean;
}

interface CreateQueueData {
  name: string;
  description?: string;
  maxSize: number;
  estimatedServiceTime: number;
  autoStart?: boolean;
}

interface CreateQueueModalProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateQueueData) => void;
}

const CreateQueueModal: React.FC<CreateQueueModalProps> = ({
  visible,
  onCancel,
  onSubmit
}) => {
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      // Map form values to API format
      const queueData = {
        name: values.name,
        description: values.description,
        maxSize: values.maxSize,
        estimatedServiceTime: values.estimatedServiceTime,
        autoStart: values.autoStart
      };
      
      await onSubmit(queueData);
      form.resetFields();
      setCurrentStep(0);
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const steps = [
    {
      title: 'Información Básica',
      icon: <TeamOutlined />
    },
    {
      title: 'Configuración',
      icon: <SettingOutlined />
    },
    {
      title: 'WhatsApp',
      icon: <WhatsAppOutlined />
    }
  ];

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setCurrentStep(0);
    onCancel();
  };

  return (
    <Modal
      title={
        <div className="flex items-center">
          <RocketOutlined className="text-green-500 mr-2" />
          <span>Crear Nueva Fila WhatsApp</span>
        </div>
      }
      open={visible}
      onCancel={currentStep === 0 ? handleCancel : prevStep}
      onOk={currentStep === steps.length - 1 ? handleSubmit : nextStep}
      okText={currentStep === steps.length - 1 ? "🚀 Crear Fila" : "Siguiente"}
      cancelText={currentStep === 0 ? "Cancelar" : "Anterior"}
      width={700}
      className="create-queue-modal"
    >
      <div className="mb-6">
        <Steps current={currentStep} items={steps} size="small" />
      </div>

      <Form
        form={form}
        layout="vertical"
        initialValues={{
          maxSize: 50,
          estimatedServiceTime: 15,
          autoStart: true,
          whatsappNotifications: true
        }}
      >
        {currentStep === 0 && (
          <div className="space-y-4">
            <Card className="bg-green-50 border-green-200">
              <div className="text-center mb-4">
                <WhatsAppOutlined className="text-4xl text-green-500 mb-2" />
                <Typography.Title level={4} className="!mb-1 text-green-700">
                  ¡Configura tu primera fila!
                </Typography.Title>
                <Typography.Text className="text-green-600">
                  Conecta con tus clientes de forma automática
                </Typography.Text>
              </div>
            </Card>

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
                placeholder="Ej: Fila Principal, Atención VIP, Consultas"
                prefix={<TeamOutlined />}
                size="large"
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
                placeholder="Ej: Para consultas generales, atención prioritaria, etc."
                rows={3}
                showCount
                maxLength={200}
              />
            </Form.Item>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-6">
            <Alert
              message="Configuración de Capacidad"
              description="Estos valores se pueden ajustar después según tu experiencia"
              type="info"
              showIcon
              className="mb-4"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="hover:shadow-md transition-shadow">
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
                    size="large"
                    addonAfter="clientes"
                  />
                </Form.Item>
                <Text className="text-gray-500 text-sm">
                  💡 Recomendado: 20-50 para empezar
                </Text>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <Form.Item
                  name="estimatedServiceTime"
                  label="Tiempo de Atención"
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
                    size="large"
                    addonAfter="minutos"
                  />
                </Form.Item>
                <Text className="text-gray-500 text-sm">
                  ⏱️ Tiempo promedio por cliente
                </Text>
              </Card>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <Card className="bg-green-50 border-green-200">
              <div className="flex items-center mb-4">
                <WhatsAppOutlined className="text-2xl text-green-500 mr-3" />
                <div>
                  <Typography.Title level={4} className="!mb-1 text-green-700">
                    Integración WhatsApp
                  </Typography.Title>
                  <Typography.Text className="text-green-600">
                    Automatiza la comunicación con tus clientes
                  </Typography.Text>
                </div>
              </div>
            </Card>

            <div className="space-y-4">
              <Form.Item
                name="autoStart"
                valuePropName="checked"
              >
                <Card className="hover:shadow-sm transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <CheckCircleOutlined className="text-green-500 text-xl mr-3" />
                      <div>
                        <Text strong>Iniciar fila automáticamente</Text>
                        <br />
                        <Text className="text-gray-500 text-sm">
                          La fila estará activa inmediatamente
                        </Text>
                      </div>
                    </div>
                    <Switch defaultChecked size="default" />
                  </div>
                </Card>
              </Form.Item>

              <Form.Item
                name="whatsappNotifications"
                valuePropName="checked"
              >
                <Card className="hover:shadow-sm transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <WhatsAppOutlined className="text-green-500 text-xl mr-3" />
                      <div>
                        <Text strong>Notificaciones por WhatsApp</Text>
                        <br />
                        <Text className="text-gray-500 text-sm">
                          Enviar actualizaciones automáticas a los clientes
                        </Text>
                      </div>
                    </div>
                    <Switch defaultChecked size="default" />
                  </div>
                </Card>
              </Form.Item>
            </div>

            <Alert
              message="¡Todo listo para empezar!"
              description="Podrás personalizar mensajes, horarios y configuraciones avanzadas desde el panel de gestión."
              type="success"
              showIcon
              className="mt-4"
            />
          </div>
        )}
      </Form>
    </Modal>
  );
};

export default CreateQueueModal;