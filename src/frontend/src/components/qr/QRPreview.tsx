import React, { useState, useRef } from 'react';
import {
  Modal,
  Button,
  Space,
  Typography,
  Row,
  Col,
  Card,
  Select,
  Divider,
  message,
  Tooltip,
  Tag,
  Alert,
} from 'antd';
import {
  DownloadOutlined,
  PrinterOutlined,
  ShareAltOutlined,
  CopyOutlined,
  WhatsAppOutlined,
  QrcodeOutlined,
  MobileOutlined,
  DesktopOutlined,
  TabletOutlined,
} from '@ant-design/icons';
import QRCode from 'react-qr-code';
import { motion } from 'framer-motion';
import type { QRResponse, QRDisplayProps } from '../../types/qr.types';
import { downloadQRCode } from '../../utils/qrUtils';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

interface QRPreviewProps {
  visible: boolean;
  onClose: () => void;
  qrData?: QRResponse;
  qrProps: QRDisplayProps;
  businessName: string;
}

const QRPreview: React.FC<QRPreviewProps> = ({
  visible,
  onClose,
  qrData,
  qrProps,
  businessName,
}) => {
  const previewRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [previewSize, setPreviewSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [showInstructions, setShowInstructions] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  // Size configurations for different preview modes
  const sizeConfigs = {
    small: { qr: 150, container: 200 },
    medium: { qr: 250, container: 300 },
    large: { qr: 350, container: 400 },
  };

  // Device preview configurations
  const deviceConfigs = {
    mobile: { width: 375, height: 667, name: 'Móvil' },
    tablet: { width: 768, height: 1024, name: 'Tablet' },
    desktop: { width: 1200, height: 800, name: 'Escritorio' },
  };

  const currentSize = sizeConfigs[previewSize];
  const currentDevice = deviceConfigs[viewMode];

  // Handle download
  const handleDownload = async (format: 'png' | 'pdf' | 'svg' = 'png') => {
    if (!previewRef.current) {
      message.error('No se pudo encontrar el elemento para descargar');
      return;
    }

    setIsDownloading(true);
    try {
      await downloadQRCode(
        previewRef.current,
        `qr-preview-${businessName.toLowerCase().replace(/\s+/g, '-')}`,
        format
      );
      message.success('Vista previa descargada correctamente');
    } catch (error) {
      console.error('Error downloading preview:', error);
      message.error('Error al descargar la vista previa');
    } finally {
      setIsDownloading(false);
    }
  };

  // Handle print
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      message.error('No se pudo abrir la ventana de impresión');
      return;
    }

    const qrElement = previewRef.current;
    if (!qrElement) {
      message.error('No se pudo encontrar el elemento para imprimir');
      return;
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Código QR - ${businessName}</title>
          <style>
            body {
              margin: 0;
              padding: 20px;
              font-family: Arial, sans-serif;
              text-align: center;
            }
            .qr-container {
              display: inline-block;
              padding: 20px;
              border: 2px solid #ddd;
              border-radius: 8px;
              background: white;
            }
            .business-name {
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 10px;
              color: #333;
            }
            .instructions {
              font-size: 14px;
              color: #666;
              margin-top: 15px;
              max-width: 400px;
              margin-left: auto;
              margin-right: auto;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="qr-container">
            <div class="business-name">${businessName}</div>
            ${qrElement.innerHTML}
            <div class="instructions">
              <p><strong>¿Cómo usar este código QR?</strong></p>
              <p>1. Abre la cámara de tu teléfono</p>
              <p>2. Apunta hacia el código QR</p>
              <p>3. Toca la notificación que aparece</p>
              <p>4. Únete automáticamente a la fila</p>
            </div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  // Handle copy URL
  const handleCopyUrl = async () => {
    if (!qrData?.whatsappUrl) {
      message.error('URL no disponible');
      return;
    }

    try {
      await navigator.clipboard.writeText(qrData.whatsappUrl);
      message.success('URL copiada al portapapeles');
    } catch (error) {
      message.error('Error al copiar la URL');
    }
  };

  // Handle share
  const handleShare = async () => {
    if (!qrData?.whatsappUrl) {
      message.error('URL no disponible para compartir');
      return;
    }

    const shareData = {
      title: `Únete a la fila de ${businessName}`,
      text: `¡Escanea este código QR para unirte a la fila de ${businessName}!`,
      url: qrData.whatsappUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error('Error sharing:', error);
        handleCopyUrl();
      }
    } else {
      handleCopyUrl();
    }
  };

  if (!qrData?.qrContent) {
    return (
      <Modal
        title="Vista Previa del Código QR"
        open={visible}
        onCancel={onClose}
        footer={null}
        width={600}
      >
        <Alert
          message="No hay datos del código QR disponibles"
          type="warning"
          showIcon
        />
      </Modal>
    );
  }

  return (
    <Modal
      title="Vista Previa del Código QR"
      open={visible}
      onCancel={onClose}
      width={900}
      footer={
        <Space>
          <Button onClick={onClose}>
            Cerrar
          </Button>
          <Button
            icon={<PrinterOutlined />}
            onClick={handlePrint}
          >
            Imprimir
          </Button>
          <Button
            icon={<ShareAltOutlined />}
            onClick={handleShare}
          >
            Compartir
          </Button>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => handleDownload('png')}
            loading={isDownloading}
          >
            Descargar
          </Button>
        </Space>
      }
    >
      <Row gutter={[24, 24]}>
        {/* Preview Controls */}
        <Col xs={24} md={8}>
          <Space direction="vertical" size="middle" className="w-full">
            {/* Device Preview */}
            <Card size="small" title="Vista del dispositivo">
              <Space direction="vertical" className="w-full">
                <Select
                  value={viewMode}
                  onChange={setViewMode}
                  style={{ width: '100%' }}
                >
                  <Option value="mobile">
                    <MobileOutlined /> Móvil
                  </Option>
                  <Option value="tablet">
                    <TabletOutlined /> Tablet
                  </Option>
                  <Option value="desktop">
                    <DesktopOutlined /> Escritorio
                  </Option>
                </Select>
                <Text type="secondary">
                  {currentDevice.width} × {currentDevice.height}px
                </Text>
              </Space>
            </Card>

            {/* Size Control */}
            <Card size="small" title="Tamaño del QR">
              <Select
                value={previewSize}
                onChange={setPreviewSize}
                style={{ width: '100%' }}
              >
                <Option value="small">Pequeño (150px)</Option>
                <Option value="medium">Mediano (250px)</Option>
                <Option value="large">Grande (350px)</Option>
              </Select>
            </Card>

            {/* QR Information */}
            <Card size="small" title="Información">
              <Space direction="vertical" size="small" className="w-full">
                <div>
                  <Text strong>Token:</Text>
                  <Text className="ml-2" code>{qrData.qrToken}</Text>
                </div>
                <div>
                  <Text strong>Estado:</Text>
                  <Tag color={qrData.isActive ? 'green' : 'red'} className="ml-2">
                    {qrData.isActive ? 'Activo' : 'Inactivo'}
                  </Tag>
                </div>
                <div>
                  <Text strong>Creado:</Text>
                  <Text className="ml-2">
                    {new Date(qrData.createdAt).toLocaleDateString()}
                  </Text>
                </div>
              </Space>
            </Card>

            {/* Download Options */}
            <Card size="small" title="Opciones de descarga">
              <Space direction="vertical" className="w-full">
                <Button
                  block
                  onClick={() => handleDownload('png')}
                  loading={isDownloading}
                >
                  Descargar PNG
                </Button>
                <Button
                  block
                  onClick={() => handleDownload('pdf')}
                  loading={isDownloading}
                >
                  Descargar PDF
                </Button>
                <Button
                  block
                  onClick={() => handleDownload('svg')}
                  loading={isDownloading}
                >
                  Descargar SVG
                </Button>
              </Space>
            </Card>
          </Space>
        </Col>

        {/* Preview Area */}
        <Col xs={24} md={16}>
          <Card
            size="small"
            title={
              <Space>
                <QrcodeOutlined />
                <span>Vista Previa - {currentDevice.name}</span>
              </Space>
            }
            className="text-center"
          >
            <div
              className="mx-auto border border-gray-300 rounded-lg overflow-hidden"
              style={{
                width: Math.min(currentDevice.width * 0.8, 600),
                height: Math.min(currentDevice.height * 0.6, 400),
                backgroundColor: '#f5f5f5',
              }}
            >
              <div className="h-full flex flex-col items-center justify-center p-6">
                <motion.div
                  ref={previewRef}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white p-6 rounded-lg shadow-lg"
                >
                  {/* Business Name */}
                  <Title level={4} className="text-center mb-4">
                    {businessName}
                  </Title>

                  {/* QR Code */}
                  <div className="text-center mb-4">
                    <QRCode
                      value={qrData.qrContent}
                      size={currentSize.qr}
                      level={qrProps.level}
                      fgColor={qrProps.fgColor}
                      bgColor={qrProps.bgColor}
                    />
                  </div>

                  {/* Instructions */}
                  {showInstructions && (
                    <div className="text-center">
                      <Paragraph className="text-sm text-gray-600 mb-2">
                        <strong>¿Cómo unirse a la fila?</strong>
                      </Paragraph>
                      <Paragraph className="text-xs text-gray-500 mb-0">
                        1. Abre la cámara de tu teléfono<br />
                        2. Apunta hacia el código QR<br />
                        3. Toca la notificación que aparece<br />
                        4. Únete automáticamente a la fila
                      </Paragraph>
                    </div>
                  )}

                  {/* WhatsApp Integration */}
                  {qrData.whatsappUrl && (
                    <div className="text-center mt-4">
                      <Button
                        type="link"
                        icon={<WhatsAppOutlined />}
                        href={qrData.whatsappUrl}
                        target="_blank"
                        size="small"
                      >
                        Abrir en WhatsApp
                      </Button>
                    </div>
                  )}
                </motion.div>
              </div>
            </div>

            <div className="mt-4">
              <Space wrap>
                <Tooltip title="Copiar URL">
                  <Button
                    icon={<CopyOutlined />}
                    onClick={handleCopyUrl}
                    size="small"
                  >
                    Copiar URL
                  </Button>
                </Tooltip>
                <Tooltip title="Mostrar/Ocultar instrucciones">
                  <Button
                    onClick={() => setShowInstructions(!showInstructions)}
                    size="small"
                  >
                    {showInstructions ? 'Ocultar' : 'Mostrar'} instrucciones
                  </Button>
                </Tooltip>
              </Space>
            </div>
          </Card>
        </Col>
      </Row>
    </Modal>
  );
};

export default QRPreview;