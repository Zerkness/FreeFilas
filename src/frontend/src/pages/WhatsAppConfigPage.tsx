import React, { useState } from 'react';
import {
  Layout,
  Card,
  Form,
  Input,
  Button,
  Typography,
  Space,
  Alert,
  Steps,
  Divider,
  Switch,
  message,
  Row,
  Col,
} from 'antd';
import {
  WhatsAppOutlined,
  ArrowLeftOutlined,
  CheckCircleOutlined,
  SettingOutlined,
  PhoneOutlined,
  KeyOutlined,
  LinkOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;

interface WhatsAppConfigForm {
  phoneNumber: string;
  accessToken: string;
  phoneNumberId: string;
  businessAccountId: string;
  webhookVerifyToken: string;
  enableNotifications: boolean;
  enableAutoResponses: boolean;
}

const WhatsAppConfigPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);

  const handleBack = () => {
    navigate('/dashboard');
  };

  const handleSubmit = async (values: WhatsAppConfigForm) => {
    setLoading(true);
    try {
      // TODO: Implementar guardado de configuración
      console.log('WhatsApp Config:', values);
      message.success('Configuración de WhatsApp guardada exitosamente');
      navigate('/dashboard');
    } catch (error) {
      message.error('Error al guardar la configuración');
    } finally {
      setLoading(false);
    }
  };

  const testConnection = async () => {
    setTestingConnection(true);
    try {
      // TODO: Implementar test de conexión
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simular test
      message.success('Conexión con WhatsApp Business API exitosa');
    } catch (error) {
      message.error('Error al conectar con WhatsApp Business API');
    } finally {
      setTestingConnection(false);
    }
  };

  const steps = [
    {
      title: 'Información Básica',
      icon: <PhoneOutlined />,
    },
    {
      title: 'API Configuration',
      icon: <KeyOutlined />,
    },
    {
      title: 'Configuración Avanzada',
      icon: <SettingOutlined />,
    },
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

  return (
    <Layout className="min-h-screen bg-gray-50">
      <Header className="bg-white shadow-sm border-b border-gray-200 px-6">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center space-x-4">
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={handleBack}
              className="!text-gray-600 hover:!text-blue-600"
            >
              Volver al Dashboard
            </Button>
          </div>

          <Title level={3} className="!mb-0 !text-green-600">
            <WhatsAppOutlined className="mr-2" />
            Configuración WhatsApp
          </Title>

          <div />
        </div>
      </Header>

      <Content className="p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="shadow-sm">
            <div className="mb-6">
              <Steps current={currentStep} items={steps} />
            </div>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                enableNotifications: true,
                enableAutoResponses: true,
              }}
            >
              {currentStep === 0 && (
                <div className="space-y-6">
                  <Alert
                    message="Configuración Básica de WhatsApp"
                    description="Configura tu número de WhatsApp Business para comenzar a recibir clientes."
                    type="info"
                    showIcon
                    className="mb-4"
                  />

                  <Form.Item
                    name="phoneNumber"
                    label="Número de WhatsApp Business"
                    rules={[
                      { required: true, message: 'El número de WhatsApp es requerido' },
                      { pattern: /^\+[1-9]\d{1,14}$/, message: 'Formato inválido (ej: +56912345678)' },
                    ]}
                  >
                    <Input
                      prefix={<PhoneOutlined />}
                      placeholder="+56912345678"
                      size="large"
                    />
                  </Form.Item>

                  <Alert
                    message="Importante"
                    description="Este debe ser un número verificado en WhatsApp Business API. Si no tienes uno, puedes obtenerlo en Meta for Developers."
                    type="warning"
                    showIcon
                  />
                </div>
              )}

              {currentStep === 1 && (
                <div className="space-y-6">
                  <Alert
                    message="Configuración de API"
                    description="Conecta tu aplicación con WhatsApp Business API usando las credenciales de Meta."
                    type="info"
                    showIcon
                    className="mb-4"
                  />

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="accessToken"
                        label="Access Token"
                        rules={[{ required: true, message: 'El Access Token es requerido' }]}
                      >
                        <Input.Password
                          prefix={<KeyOutlined />}
                          placeholder="EAAG..."
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="phoneNumberId"
                        label="Phone Number ID"
                        rules={[{ required: true, message: 'El Phone Number ID es requerido' }]}
                      >
                        <Input
                          prefix={<PhoneOutlined />}
                          placeholder="123456789012345"
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="businessAccountId"
                        label="Business Account ID"
                        rules={[{ required: true, message: 'El Business Account ID es requerido' }]}
                      >
                        <Input
                          prefix={<LinkOutlined />}
                          placeholder="123456789012345"
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="webhookVerifyToken"
                        label="Webhook Verify Token"
                        rules={[{ required: true, message: 'El Webhook Verify Token es requerido' }]}
                      >
                        <Input.Password
                          prefix={<KeyOutlined />}
                          placeholder="mi_token_secreto"
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <div className="mt-4">
                    <Button
                      type="dashed"
                      icon={<CheckCircleOutlined />}
                      onClick={testConnection}
                      loading={testingConnection}
                      block
                    >
                      Probar Conexión
                    </Button>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6">
                  <Alert
                    message="Configuración Avanzada"
                    description="Personaliza el comportamiento de las notificaciones y respuestas automáticas."
                    type="info"
                    showIcon
                    className="mb-4"
                  />

                  <Card className="bg-green-50 border-green-200">
                    <Form.Item
                      name="enableNotifications"
                      valuePropName="checked"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <Text strong>Notificaciones Automáticas</Text>
                          <br />
                          <Text className="text-gray-500 text-sm">
                            Enviar notificaciones cuando sea el turno del cliente
                          </Text>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    </Form.Item>
                  </Card>

                  <Card className="bg-blue-50 border-blue-200">
                    <Form.Item
                      name="enableAutoResponses"
                      valuePropName="checked"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <Text strong>Respuestas Automáticas</Text>
                          <br />
                          <Text className="text-gray-500 text-sm">
                            Responder automáticamente a mensajes de clientes
                          </Text>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    </Form.Item>
                  </Card>

                  <Alert
                    message="¡Configuración Completa!"
                    description="Tu sistema de WhatsApp estará listo para recibir clientes automáticamente."
                    type="success"
                    showIcon
                  />
                </div>
              )}

              <Divider />

              <div className="flex justify-between">
                <Button
                  onClick={currentStep === 0 ? handleBack : prevStep}
                  disabled={loading}
                >
                  {currentStep === 0 ? 'Cancelar' : 'Anterior'}
                </Button>

                <Space>
                  {currentStep < steps.length - 1 ? (
                    <Button type="primary" onClick={nextStep}>
                      Siguiente
                    </Button>
                  ) : (
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                      icon={<WhatsAppOutlined />}
                    >
                      Guardar Configuración
                    </Button>
                  )}
                </Space>
              </div>
            </Form>
          </Card>

          {/* Información adicional */}
          <Card className="mt-6 bg-gray-50">
            <Title level={4}>¿Necesitas ayuda?</Title>
            <Paragraph>
              Para obtener las credenciales de WhatsApp Business API:
            </Paragraph>
            <ol className="list-decimal list-inside space-y-2 text-gray-600">
              <li>Ve a <a href="https://developers.facebook.com" target="_blank" rel="noopener noreferrer" className="text-blue-600">Meta for Developers</a></li>
              <li>Crea una aplicación de WhatsApp Business</li>
              <li>Configura tu número de teléfono</li>
              <li>Obtén tu Access Token y Phone Number ID</li>
              <li>Configura el webhook apuntando a tu dominio</li>
            </ol>
          </Card>
        </div>
      </Content>
    </Layout>
  );
};

export default WhatsAppConfigPage;