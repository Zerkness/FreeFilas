import React, { useState, useEffect } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  ColorPicker,
  Upload,
  Switch,
  Slider,
  Button,
  Space,
  Typography,
  Row,
  Col,
  Divider,
  Card,
  message,
  Tooltip,
  Alert,
} from 'antd';
import {
  UploadOutlined,
  DeleteOutlined,
  EyeOutlined,
  SaveOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import QRCode from 'react-qr-code';
import type { UploadFile, UploadProps } from 'antd';
import { motion } from 'framer-motion';
import type { QRCustomizationRequest, QRDisplayProps } from '../../types/qr.types';
import { qrService } from '../../services/qrService';

const { Title, Text } = Typography;
const { Option } = Select;

interface QRCustomizationProps {
  visible: boolean;
  onClose: () => void;
  onSave: (customization: QRCustomizationRequest) => Promise<void>;
  initialValues?: Partial<QRCustomizationRequest>;
  isLoading?: boolean;
}

const QRCustomization: React.FC<QRCustomizationProps> = ({
  visible,
  onClose,
  onSave,
  initialValues,
  isLoading = false,
}) => {
  const [form] = Form.useForm();
  const [previewProps, setPreviewProps] = useState<QRDisplayProps>({
    size: 200,
    level: 'M',
    includeMargin: true,
    fgColor: '#000000',
    bgColor: '#FFFFFF',
  });
  const [logoFile, setLogoFile] = useState<UploadFile | null>(null);
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [previewContent] = useState('https://wa.me/1234567890?text=join_queue_token_123');

  // Error correction levels
  const errorLevels = [
    { value: 'L', label: 'Bajo (7%)', description: 'Menor resistencia a daños' },
    { value: 'M', label: 'Medio (15%)', description: 'Resistencia estándar' },
    { value: 'Q', label: 'Alto (25%)', description: 'Mayor resistencia' },
    { value: 'H', label: 'Muy Alto (30%)', description: 'Máxima resistencia' },
  ];

  // Predefined color schemes
  const colorSchemes = [
    { name: 'Clásico', fg: '#000000', bg: '#FFFFFF' },
    { name: 'Azul', fg: '#1890ff', bg: '#f0f8ff' },
    { name: 'Verde', fg: '#52c41a', bg: '#f6ffed' },
    { name: 'Rojo', fg: '#ff4d4f', bg: '#fff1f0' },
    { name: 'Púrpura', fg: '#722ed1', bg: '#f9f0ff' },
    { name: 'Dorado', fg: '#faad14', bg: '#fffbe6' },
  ];

  // Handle form values change
  const handleValuesChange = (changedValues: any, allValues: any) => {
    const newProps = {
      size: allValues.size || 200,
      level: allValues.errorCorrection || 'M',
      includeMargin: allValues.includeMargin !== false,
      fgColor: allValues.foregroundColor || '#000000',
      bgColor: allValues.backgroundColor || '#FFFFFF',
    };
    setPreviewProps(newProps);
  };

  // Handle logo upload
  const handleLogoUpload: UploadProps['customRequest'] = async (options) => {
    const { file, onSuccess, onError } = options;
    setUploading(true);

    try {
      const result = await qrService.uploadLogo(file as File);
      setLogoUrl(result.url);
      setLogoFile({
        uid: Date.now().toString(),
        name: (file as File).name,
        status: 'done',
        url: result.url,
      });
      onSuccess?.(result);
      message.success('Logo subido correctamente');
    } catch (error) {
      console.error('Error uploading logo:', error);
      onError?.(error as Error);
      message.error('Error al subir el logo');
    } finally {
      setUploading(false);
    }
  };

  // Handle logo removal
  const handleLogoRemove = async () => {
    if (logoUrl) {
      try {
        await qrService.deleteLogo(logoUrl);
        setLogoUrl('');
        setLogoFile(null);
        form.setFieldValue('logo', undefined);
        message.success('Logo eliminado correctamente');
      } catch (error) {
        console.error('Error deleting logo:', error);
        message.error('Error al eliminar el logo');
      }
    }
  };

  // Apply color scheme
  const applyColorScheme = (scheme: typeof colorSchemes[0]) => {
    form.setFieldsValue({
      foregroundColor: scheme.fg,
      backgroundColor: scheme.bg,
    });
    setPreviewProps(prev => ({
      ...prev,
      fgColor: scheme.fg,
      bgColor: scheme.bg,
    }));
  };

  // Handle form submission
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const customization: QRCustomizationRequest = {
        size: values.size,
        level: values.errorCorrection,
        includeMargin: values.includeMargin,
        fgColor: values.foregroundColor,
        bgColor: values.backgroundColor,
        logo: logoUrl || undefined,
      };
      await onSave(customization);
    } catch (error) {
      console.error('Form validation failed:', error);
    }
  };

  // Reset form
  const handleReset = () => {
    form.resetFields();
    setLogoUrl('');
    setLogoFile(null);
    setPreviewProps({
      size: 200,
      level: 'M',
      includeMargin: true,
      fgColor: '#000000',
      bgColor: '#FFFFFF',
    });
  };

  // Initialize form with initial values
  useEffect(() => {
    if (visible && initialValues) {
      form.setFieldsValue({
        size: initialValues.size || 200,
        errorCorrection: initialValues.level || 'M',
        includeMargin: initialValues.includeMargin !== false,
        foregroundColor: initialValues.fgColor || '#000000',
        backgroundColor: initialValues.bgColor || '#FFFFFF',
      });

      if (initialValues.logo) {
        setLogoUrl(initialValues.logo);
        setLogoFile({
          uid: 'existing-logo',
          name: 'logo.png',
          status: 'done',
          url: initialValues.logo,
        });
      }

      setPreviewProps({
        size: initialValues.size || 200,
        level: initialValues.level || 'M',
        includeMargin: initialValues.includeMargin !== false,
        fgColor: initialValues.fgColor || '#000000',
        bgColor: initialValues.bgColor || '#FFFFFF',
      });
    }
  }, [visible, initialValues, form]);

  return (
    <Modal
      title="Personalizar Código QR"
      open={visible}
      onCancel={onClose}
      width={800}
      footer={
        <Space>
          <Button onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleReset} icon={<ReloadOutlined />}>
            Restablecer
          </Button>
          <Button
            type="primary"
            onClick={handleSubmit}
            loading={isLoading}
            icon={<SaveOutlined />}
          >
            Guardar
          </Button>
        </Space>
      }
    >
      <Row gutter={[24, 24]}>
        {/* Configuration Panel */}
        <Col xs={24} md={14}>
          <Form
            form={form}
            layout="vertical"
            onValuesChange={handleValuesChange}
            initialValues={{
              size: 200,
              errorCorrection: 'M',
              includeMargin: true,
              foregroundColor: '#000000',
              backgroundColor: '#FFFFFF',
            }}
          >
            {/* Size Configuration */}
            <Card size="small" title="Tamaño" className="mb-4">
              <Form.Item
                name="size"
                label="Tamaño del QR (píxeles)"
                tooltip="Tamaño recomendado: 200-400 píxeles"
              >
                <Slider
                  min={100}
                  max={500}
                  step={10}
                  marks={{
                    100: '100px',
                    200: '200px',
                    300: '300px',
                    400: '400px',
                    500: '500px',
                  }}
                />
              </Form.Item>

              <Form.Item
                name="includeMargin"
                valuePropName="checked"
                tooltip="Incluir margen blanco alrededor del código QR"
              >
                <Switch checkedChildren="Con margen" unCheckedChildren="Sin margen" />
              </Form.Item>
            </Card>

            {/* Error Correction */}
            <Card size="small" title="Corrección de Errores" className="mb-4">
              <Form.Item
                name="errorCorrection"
                label="Nivel de corrección"
                tooltip="Mayor nivel = más resistente a daños pero más denso"
              >
                <Select>
                  {errorLevels.map(level => (
                    <Option key={level.value} value={level.value}>
                      <div>
                        <div>{level.label}</div>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {level.description}
                        </Text>
                      </div>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Card>

            {/* Colors */}
            <Card size="small" title="Colores" className="mb-4">
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Form.Item
                    name="foregroundColor"
                    label="Color del código"
                  >
                    <ColorPicker
                      showText
                      format="hex"
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="backgroundColor"
                    label="Color de fondo"
                  >
                    <ColorPicker
                      showText
                      format="hex"
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <div>
                <Text strong className="block mb-2">Esquemas predefinidos:</Text>
                <Space wrap>
                  {colorSchemes.map((scheme, index) => (
                    <Tooltip key={index} title={scheme.name}>
                      <Button
                        size="small"
                        onClick={() => applyColorScheme(scheme)}
                        style={{
                          backgroundColor: scheme.bg,
                          borderColor: scheme.fg,
                          color: scheme.fg,
                        }}
                      >
                        {scheme.name}
                      </Button>
                    </Tooltip>
                  ))}
                </Space>
              </div>
            </Card>

            {/* Logo */}
            <Card size="small" title="Logo" className="mb-4">
              <Alert
                message="Recomendaciones para el logo"
                description="Usa imágenes cuadradas, fondo transparente, tamaño mínimo 100x100px. El logo se colocará en el centro del QR."
                type="info"
                showIcon
                className="mb-3"
              />

              <Form.Item
                name="logo"
                label="Subir logo"
              >
                <Upload
                  customRequest={handleLogoUpload}
                  fileList={logoFile ? [logoFile] : []}
                  onRemove={handleLogoRemove}
                  accept="image/*"
                  maxCount={1}
                  loading={uploading}
                >
                  <Button icon={<UploadOutlined />} loading={uploading}>
                    {logoFile ? 'Cambiar logo' : 'Subir logo'}
                  </Button>
                </Upload>
              </Form.Item>
            </Card>
          </Form>
        </Col>

        {/* Preview Panel */}
        <Col xs={24} md={10}>
          <Card size="small" title="Vista Previa" className="text-center">
            <motion.div
              key={`${previewProps.size}-${previewProps.fgColor}-${previewProps.bgColor}`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="inline-block p-4 bg-gray-50 rounded-lg"
            >
              <QRCode
                value={previewContent}
                size={Math.min(previewProps.size, 250)}
                level={previewProps.level}
                includeMargin={previewProps.includeMargin}
                fgColor={previewProps.fgColor}
                bgColor={previewProps.bgColor}
              />
            </motion.div>

            <div className="mt-4">
              <Text type="secondary" className="block">
                Tamaño: {previewProps.size}px
              </Text>
              <Text type="secondary" className="block">
                Nivel: {previewProps.level}
              </Text>
              <Text type="secondary" className="block">
                Colores: {previewProps.fgColor} / {previewProps.bgColor}
              </Text>
            </div>
          </Card>

          <Card size="small" title="Consejos" className="mt-4">
            <Space direction="vertical" size="small">
              <div>
                <InfoCircleOutlined className="text-blue-500 mr-2" />
                <Text>Usa colores con buen contraste para mejor legibilidad</Text>
              </div>
              <div>
                <InfoCircleOutlined className="text-blue-500 mr-2" />
                <Text>El tamaño mínimo recomendado es 200px</Text>
              </div>
              <div>
                <InfoCircleOutlined className="text-blue-500 mr-2" />
                <Text>Mayor corrección de errores = QR más denso</Text>
              </div>
              <div>
                <InfoCircleOutlined className="text-blue-500 mr-2" />
                <Text>Prueba el QR antes de imprimir</Text>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </Modal>
  );
};

export default QRCustomization;