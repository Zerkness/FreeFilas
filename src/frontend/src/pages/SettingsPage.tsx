import React, { useState } from 'react';
import { Layout, Typography, Card, Form, Input, Button, Switch, Space, Divider, Alert, Row, Col } from 'antd';
import { SettingOutlined, UserOutlined, BellOutlined, SecurityScanOutlined, SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSave = async (values: any) => {
    setLoading(true);
    try {
      // TODO: Implement settings save functionality
      console.log('Settings to save:', values);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Show success message or handle response
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout className="min-h-screen bg-gray-50">
      <Header className="bg-white shadow-sm border-b border-gray-200">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center space-x-4">
            <Button 
              type="text" 
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/dashboard')}
              className="flex items-center"
            >
              Volver al Dashboard
            </Button>
            <Divider type="vertical" className="h-6" />
            <div className="flex items-center space-x-2">
              <SettingOutlined className="text-blue-500 text-xl" />
              <Title level={3} className="!mb-0 text-gray-800">
                Configuración
              </Title>
            </div>
          </div>
        </div>
      </Header>

      <Content className="p-6">
        <div className="max-w-4xl mx-auto">
          <Alert
            message="Configuración del Sistema"
            description="Personaliza tu experiencia y configura las preferencias de tu negocio."
            type="info"
            showIcon
            className="mb-6"
          />

          <Row gutter={[24, 24]}>
            {/* Configuración de Perfil */}
            <Col xs={24} lg={12}>
              <Card 
                title={
                  <div className="flex items-center space-x-2">
                    <UserOutlined className="text-blue-500" />
                    <span>Información del Perfil</span>
                  </div>
                }
                className="h-full"
              >
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleSave}
                  initialValues={{
                    businessName: user?.businessName || '',
                    email: user?.email || '',
                    phone: user?.phone || '',
                    address: user?.address || ''
                  }}
                >
                  <Form.Item
                    name="businessName"
                    label="Nombre del Negocio"
                    rules={[{ required: true, message: 'Por favor ingresa el nombre del negocio' }]}
                  >
                    <Input placeholder="Ej: Mi Negocio" />
                  </Form.Item>

                  <Form.Item
                    name="email"
                    label="Correo Electrónico"
                    rules={[
                      { required: true, message: 'Por favor ingresa tu correo' },
                      { type: 'email', message: 'Ingresa un correo válido' }
                    ]}
                  >
                    <Input placeholder="correo@ejemplo.com" />
                  </Form.Item>

                  <Form.Item
                    name="phone"
                    label="Teléfono"
                  >
                    <Input placeholder="+56 9 1234 5678" />
                  </Form.Item>

                  <Form.Item
                    name="address"
                    label="Dirección"
                  >
                    <Input placeholder="Dirección del negocio" />
                  </Form.Item>

                  <Button 
                    type="primary" 
                    htmlType="submit" 
                    loading={loading}
                    icon={<SaveOutlined />}
                    className="w-full"
                  >
                    Guardar Cambios
                  </Button>
                </Form>
              </Card>
            </Col>

            {/* Configuración de Notificaciones */}
            <Col xs={24} lg={12}>
              <Card 
                title={
                  <div className="flex items-center space-x-2">
                    <BellOutlined className="text-green-500" />
                    <span>Notificaciones</span>
                  </div>
                }
                className="h-full"
              >
                <Space direction="vertical" className="w-full" size="large">
                  <div className="flex items-center justify-between">
                    <div>
                      <Text strong>Notificaciones por Email</Text>
                      <br />
                      <Text className="text-gray-500 text-sm">
                        Recibir actualizaciones por correo electrónico
                      </Text>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Text strong>Notificaciones WhatsApp</Text>
                      <br />
                      <Text className="text-gray-500 text-sm">
                        Alertas importantes por WhatsApp
                      </Text>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Text strong>Reportes Diarios</Text>
                      <br />
                      <Text className="text-gray-500 text-sm">
                        Resumen diario de actividad
                      </Text>
                    </div>
                    <Switch />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Text strong>Alertas de Fila Llena</Text>
                      <br />
                      <Text className="text-gray-500 text-sm">
                        Notificar cuando las filas estén llenas
                      </Text>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </Space>
              </Card>
            </Col>

            {/* Configuración de Seguridad */}
            <Col xs={24}>
              <Card 
                title={
                  <div className="flex items-center space-x-2">
                    <SecurityScanOutlined className="text-red-500" />
                    <span>Seguridad</span>
                  </div>
                }
              >
                <Row gutter={[16, 16]}>
                  <Col xs={24} md={12}>
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <Text strong className="block mb-2">Cambiar Contraseña</Text>
                      <Text className="text-gray-500 text-sm block mb-3">
                        Actualiza tu contraseña regularmente para mayor seguridad
                      </Text>
                      <Button type="default">
                        Cambiar Contraseña
                      </Button>
                    </div>
                  </Col>
                  
                  <Col xs={24} md={12}>
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <Text strong className="block mb-2">Autenticación de Dos Factores</Text>
                      <Text className="text-gray-500 text-sm block mb-3">
                        Agrega una capa extra de seguridad a tu cuenta
                      </Text>
                      <Button type="default">
                        Configurar 2FA
                      </Button>
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </div>
      </Content>
    </Layout>
  );
};

export default SettingsPage;