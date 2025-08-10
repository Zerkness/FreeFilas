import React, { useState, useRef, useEffect } from 'react';
import {
  Card,
  Button,
  Space,
  Typography,
  Row,
  Col,
  Spin,
  Alert,
  Tooltip,
  Divider,
  message,
  Modal,
  Input,
  Select,
  ColorPicker,
  Upload,
  Switch,
  Slider,
  Form,
} from 'antd';
import {
  DownloadOutlined,
  ReloadOutlined,
  ShareAltOutlined,
  SettingOutlined,
  QrcodeOutlined,
  WhatsAppOutlined,
  CopyOutlined,
  EyeOutlined,
  EditOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import QRCode from 'react-qr-code';
import { motion, AnimatePresence } from 'framer-motion';
import { useQRCode, useQRImage } from '../../hooks/useQRCode';
import type { QRCustomizationRequest, QRDisplayProps } from '../../types/qr.types';
import { MESSAGE_TEMPLATES } from '../../data/messageTemplates';
import QRCustomization from './QRCustomization';
import QRPreview from './QRPreview';
import QRStats from './QRStats';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

interface QRGeneratorProps {
  queueId: string;
  businessName?: string;
  className?: string;
}

const QRGenerator: React.FC<QRGeneratorProps> = ({
  queueId,
  businessName = 'Mi Negocio',
  className,
}) => {
  const qrRef = useRef<HTMLDivElement>(null);
  const [form] = Form.useForm();
  const [showCustomization, setShowCustomization] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('default');
  const [customMessage, setCustomMessage] = useState('');
  const [downloadFormat, setDownloadFormat] = useState<'png' | 'pdf' | 'svg'>('png');

  const {
    qrData,
    qrDataUrl,
    isLoading,
    isGenerating,
    isUpdating,
    isRegenerating,
    error,
    generateQRImage,
    updateCustomization,
    regenerateToken,
    downloadQR,
    trackScan,
    getWhatsAppUrl,
    getQRToken,
    refetch,
  } = useQRCode(queueId);

  const { downloadQRImage, isDownloading } = useQRImage();

  // Default QR display properties
  const [qrProps, setQrProps] = useState<QRDisplayProps>({
    size: 256,
    level: 'M',
    includeMargin: true,
    fgColor: '#000000',
    bgColor: '#FFFFFF',
  });

  // Handle QR customization update
  const handleCustomizationUpdate = async (customization: QRCustomizationRequest) => {
    try {
      await updateCustomization(customization);
      setShowCustomization(false);
    } catch (error) {
      console.error('Error updating customization:', error);
    }
  };

  // Handle QR regeneration
  const handleRegenerate = async () => {
    Modal.confirm({
      title: '¿Regenerar código QR?',
      content: 'Esto invalidará el código QR actual y creará uno nuevo. Los códigos QR anteriores dejarán de funcionar.',
      okText: 'Regenerar',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await regenerateToken();
          message.success('Código QR regenerado correctamente');
        } catch (error) {
          message.error('Error al regenerar el código QR');
        }
      },
    });
  };

  // Handle download
  const handleDownload = async () => {
    if (!qrRef.current) {
      message.error('No se pudo encontrar el código QR para descargar');
      return;
    }

    try {
      await downloadQR(`qr-${queueId}`, downloadFormat, qrRef.current);
    } catch (error) {
      message.error('Error al descargar el código QR');
    }
  };

  // Handle copy to clipboard
  const handleCopyUrl = async () => {
    try {
      const url = getWhatsAppUrl();
      await navigator.clipboard.writeText(url);
      message.success('URL copiada al portapapeles');
    } catch (error) {
      message.error('Error al copiar la URL');
    }
  };

  // Handle share
  const handleShare = async () => {
    const url = getWhatsAppUrl();
    const text = `¡Únete a la fila de ${businessName}! Escanea este código QR o usa este enlace: ${url}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Fila de ${businessName}`,
          text,
          url,
        });
      } catch (error) {
        console.error('Error sharing:', error);
        handleCopyUrl();
      }
    } else {
      handleCopyUrl();
    }
  };

  // Update QR props when customization changes
  useEffect(() => {
    if (qrData?.customization) {
      setQrProps(prev => ({
        ...prev,
        ...qrData.customization,
      }));
    }
  }, [qrData]);

  if (error) {
    return (
      <Card className={className}>
        <Alert
          message="Error al cargar el código QR"
          description={error.message}
          type="error"
          action={
            <Button size="small" onClick={() => refetch()}>
              Reintentar
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <div className={className}>
      <Card
        title={
          <Space>
            <QrcodeOutlined />
            <span>Generador de Código QR</span>
          </Space>
        }
        extra={
          <Space>
            <Tooltip title="Estadísticas">
              <Button
                icon={<EyeOutlined />}
                onClick={() => setShowStats(true)}
                type="text"
              />
            </Tooltip>
            <Tooltip title="Personalizar">
              <Button
                icon={<SettingOutlined />}
                onClick={() => setShowCustomization(true)}
                type="text"
              />
            </Tooltip>
            <Tooltip title="Regenerar">
              <Button
                icon={<ReloadOutlined />}
                onClick={handleRegenerate}
                loading={isRegenerating}
                type="text"
              />
            </Tooltip>
          </Space>
        }
        loading={isLoading}
      >
        <Row gutter={[24, 24]}>
          {/* QR Code Display */}
          <Col xs={24} md={12}>
            <div className="text-center">
              <motion.div
                ref={qrRef}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="inline-block p-4 bg-white rounded-lg shadow-sm border"
              >
                {isGenerating ? (
                  <div className="flex items-center justify-center" style={{ width: qrProps.size, height: qrProps.size }}>
                    <Spin size="large" />
                  </div>
                ) : qrData?.qrContent ? (
                  <QRCode
                    value={qrData.qrContent}
                    size={qrProps.size}
                    level={qrProps.level}
                    fgColor={qrProps.fgColor}
                    bgColor={qrProps.bgColor}
                  />
                ) : (
                  <div className="flex items-center justify-center text-gray-400" style={{ width: qrProps.size, height: qrProps.size }}>
                    <QrcodeOutlined style={{ fontSize: 48 }} />
                  </div>
                )}
              </motion.div>

              <div className="mt-4">
                <Text type="secondary" className="block mb-2">
                  Token: {getQRToken()}
                </Text>
                <Space wrap>
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    onClick={handleDownload}
                    loading={isDownloading}
                  >
                    Descargar
                  </Button>
                  <Button
                    icon={<ShareAltOutlined />}
                    onClick={handleShare}
                  >
                    Compartir
                  </Button>
                  <Button
                    icon={<CopyOutlined />}
                    onClick={handleCopyUrl}
                  >
                    Copiar URL
                  </Button>
                </Space>
              </div>
            </div>
          </Col>

          {/* QR Information */}
          <Col xs={24} md={12}>
            <Space direction="vertical" size="large" className="w-full">
              <div>
                <Title level={4}>Información del QR</Title>
                <Space direction="vertical" size="small" className="w-full">
                  <div>
                    <Text strong>Negocio:</Text>
                    <Text className="ml-2">{businessName}</Text>
                  </div>
                  <div>
                    <Text strong>Estado:</Text>
                    <Text className="ml-2" type={qrData?.isActive ? 'success' : 'danger'}>
                      {qrData?.isActive ? 'Activo' : 'Inactivo'}
                    </Text>
                  </div>
                  <div>
                    <Text strong>Creado:</Text>
                    <Text className="ml-2">
                      {qrData?.createdAt ? new Date(qrData.createdAt).toLocaleDateString() : '-'}
                    </Text>
                  </div>
                  <div>
                    <Text strong>Última actualización:</Text>
                    <Text className="ml-2">
                      {qrData?.updatedAt ? new Date(qrData.updatedAt).toLocaleDateString() : '-'}
                    </Text>
                  </div>
                </Space>
              </div>

              <Divider />

              <div>
                <Title level={5}>Opciones de descarga</Title>
                <Form layout="vertical" size="small">
                  <Form.Item label="Formato">
                    <Select
                      value={downloadFormat}
                      onChange={setDownloadFormat}
                      style={{ width: '100%' }}
                    >
                      <Option value="png">PNG (Imagen)</Option>
                      <Option value="pdf">PDF (Documento)</Option>
                      <Option value="svg">SVG (Vector)</Option>
                    </Select>
                  </Form.Item>
                </Form>
              </div>

              <div>
                <Button
                  block
                  icon={<EyeOutlined />}
                  onClick={() => setShowPreview(true)}
                >
                  Vista previa
                </Button>
              </div>
            </Space>
          </Col>
        </Row>

        {/* WhatsApp Integration */}
        {qrData?.whatsappUrl && (
          <>
            <Divider />
            <div className="text-center">
              <Title level={5}>
                <WhatsAppOutlined className="text-green-500 mr-2" />
                Integración con WhatsApp
              </Title>
              <Paragraph type="secondary">
                Los clientes pueden escanear este código QR para unirse automáticamente a la fila a través de WhatsApp.
              </Paragraph>
              <Button
                type="link"
                href={qrData.whatsappUrl}
                target="_blank"
                icon={<WhatsAppOutlined />}
              >
                Probar en WhatsApp
              </Button>
            </div>
          </>
        )}
      </Card>

      {/* Modals */}
      <QRCustomization
        visible={showCustomization}
        onClose={() => setShowCustomization(false)}
        onSave={handleCustomizationUpdate}
        initialValues={qrData?.customization}
        isLoading={isUpdating}
      />

      <QRPreview
        visible={showPreview}
        onClose={() => setShowPreview(false)}
        qrData={qrData}
        qrProps={qrProps}
        businessName={businessName}
      />

      <QRStats
        visible={showStats}
        onClose={() => setShowStats(false)}
        queueId={queueId}
      />
    </div>
  );
};

export default QRGenerator;