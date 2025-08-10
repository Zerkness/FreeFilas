import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  Button,
  Space,
  Typography,
  Alert,
  Card,
  Upload,
  message,
  Spin,
  Result,
  Divider,
  Input,
  Form,
} from 'antd';
import {
  CameraOutlined,
  UploadOutlined,
  QrcodeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { motion, AnimatePresence } from 'framer-motion';
import { useQRValidation, useQRJoin } from '../../hooks/useQRCode';
import { validateQRContent, extractQRInfo } from '../../utils/qrUtils';

const { Title, Text, Paragraph } = Typography;

interface QRScannerProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: (result: any) => void;
  mode?: 'scan' | 'join'; // scan = just validate, join = validate and join queue
}

interface ScanResult {
  content: string;
  isValid: boolean;
  queueInfo?: any;
  error?: string;
}

const QRScanner: React.FC<QRScannerProps> = ({
  visible,
  onClose,
  onSuccess,
  mode = 'scan',
}) => {
  const scannerRef = useRef<HTMLDivElement>(null);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const [form] = Form.useForm();
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [cameras, setCameras] = useState<any[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>('');
  const [scannerError, setScannerError] = useState<string>('');

  const { validateToken, isValidating } = useQRValidation();
  const { joinByToken, getQueueInfo, isJoining } = useQRJoin();

  // Initialize camera scanner
  const initializeScanner = async () => {
    if (!scannerRef.current) return;

    try {
      // Get available cameras
      const devices = await Html5Qrcode.getCameras();
      setCameras(devices);
      
      if (devices.length === 0) {
        setScannerError('No se encontraron cámaras disponibles');
        return;
      }

      // Use back camera if available, otherwise use first camera
      const backCamera = devices.find(device => 
        device.label.toLowerCase().includes('back') || 
        device.label.toLowerCase().includes('rear')
      );
      const cameraId = backCamera?.id || devices[0].id;
      setSelectedCamera(cameraId);

      // Initialize scanner
      const html5QrCode = new Html5Qrcode('qr-scanner-container');
      html5QrCodeRef.current = html5QrCode;

      await html5QrCode.start(
        cameraId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        handleScanSuccess,
        handleScanError
      );

      setIsScanning(true);
      setScannerError('');
    } catch (error) {
      console.error('Error initializing scanner:', error);
      setScannerError('Error al inicializar la cámara. Verifica los permisos.');
    }
  };

  // Handle successful scan
  const handleScanSuccess = async (decodedText: string) => {
    if (!decodedText) return;

    try {
      // Stop scanning
      await stopScanning();

      // Validate QR content
      const isValid = validateQRContent(decodedText);
      if (!isValid) {
        setScanResult({
          content: decodedText,
          isValid: false,
          error: 'El código QR no es válido para FreeFilas',
        });
        return;
      }

      // Extract QR info
      const qrInfo = extractQRInfo(decodedText);
      if (!qrInfo.token) {
        setScanResult({
          content: decodedText,
          isValid: false,
          error: 'No se pudo extraer el token del código QR',
        });
        return;
      }

      // Validate token with backend
      const validation = await validateToken(qrInfo.token);
      if (!validation.valid) {
        setScanResult({
          content: decodedText,
          isValid: false,
          error: validation.expired ? 'El código QR ha expirado' : 'El código QR no es válido',
        });
        return;
      }

      // Get queue information
      const queueInfo = await getQueueInfo(qrInfo.token);
      
      setScanResult({
        content: decodedText,
        isValid: true,
        queueInfo,
      });

      // If mode is join, show join form
      if (mode === 'join') {
        setShowJoinForm(true);
      } else {
        // Just scanning, call success callback
        onSuccess?.({
          token: qrInfo.token,
          queueInfo,
          content: decodedText,
        });
      }

      message.success('Código QR escaneado correctamente');
    } catch (error) {
      console.error('Error processing scan:', error);
      setScanResult({
        content: decodedText,
        isValid: false,
        error: 'Error al procesar el código QR',
      });
    }
  };

  // Handle scan error (usually just no QR found)
  const handleScanError = (error: string) => {
    // Don't show errors for "No QR code found" as it's normal
    if (!error.includes('No QR code found')) {
      console.warn('QR scan error:', error);
    }
  };

  // Stop scanning
  const stopScanning = async () => {
    if (html5QrCodeRef.current && isScanning) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
        setIsScanning(false);
      } catch (error) {
        console.error('Error stopping scanner:', error);
      }
    }
  };

  // Handle manual token input
  const handleManualSubmit = async (values: { token: string }) => {
    try {
      const validation = await validateToken(values.token);
      if (!validation.valid) {
        message.error(validation.expired ? 'El token ha expirado' : 'Token no válido');
        return;
      }

      const queueInfo = await getQueueInfo(values.token);
      
      setScanResult({
        content: values.token,
        isValid: true,
        queueInfo,
      });

      if (mode === 'join') {
        setShowJoinForm(true);
      } else {
        onSuccess?.({
          token: values.token,
          queueInfo,
          content: values.token,
        });
      }

      setShowManualInput(false);
    } catch (error) {
      message.error('Error al validar el token');
    }
  };

  // Handle join queue
  const handleJoinQueue = async (values: any) => {
    if (!scanResult?.queueInfo) return;

    try {
      const qrInfo = extractQRInfo(scanResult.content);
      const result = await joinByToken(qrInfo.token, {
        name: values.name,
        phoneNumber: values.phoneNumber,
        email: values.email,
      });

      onSuccess?.({
        ...result,
        queueInfo: scanResult.queueInfo,
      });

      message.success('Te has unido a la fila correctamente');
      onClose();
    } catch (error) {
      message.error('Error al unirse a la fila');
    }
  };

  // Handle file upload
  const handleFileUpload = async (file: File) => {
    try {
      const html5QrCode = new Html5Qrcode('temp-scanner');
      const result = await html5QrCode.scanFile(file, true);
      await handleScanSuccess(result);
    } catch (error) {
      message.error('No se pudo leer el código QR de la imagen');
    }
    return false; // Prevent default upload
  };

  // Restart scanning
  const restartScanning = async () => {
    setScanResult(null);
    setScannerError('');
    setShowJoinForm(false);
    await initializeScanner();
  };

  // Initialize scanner when modal opens
  useEffect(() => {
    if (visible && !showManualInput) {
      initializeScanner();
    }

    return () => {
      stopScanning();
    };
  }, [visible, showManualInput]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, []);

  return (
    <Modal
      title={
        <Space>
          <QrcodeOutlined />
          <span>{mode === 'join' ? 'Unirse a la Fila' : 'Escanear Código QR'}</span>
        </Space>
      }
      open={visible}
      onCancel={() => {
        stopScanning();
        onClose();
      }}
      width={600}
      footer={null}
      destroyOnHidden
    >
      <AnimatePresence mode="wait">
        {/* Scanner Interface */}
        {!scanResult && !showManualInput && !showJoinForm && (
          <motion.div
            key="scanner"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="text-center mb-4">
              <Title level={4}>Escanea el código QR</Title>
              <Paragraph type="secondary">
                Apunta la cámara hacia el código QR para escanearlo automáticamente
              </Paragraph>
            </div>

            {scannerError ? (
              <Alert
                message="Error de cámara"
                description={scannerError}
                type="error"
                showIcon
                action={
                  <Button size="small" onClick={restartScanning}>
                    Reintentar
                  </Button>
                }
                className="mb-4"
              />
            ) : (
              <Card className="mb-4">
                <div
                  id="qr-scanner-container"
                  ref={scannerRef}
                  className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center"
                >
                  {!isScanning && (
                    <div className="text-center">
                      <CameraOutlined className="text-4xl text-gray-400 mb-2" />
                      <Text type="secondary">Iniciando cámara...</Text>
                    </div>
                  )}
                </div>
              </Card>
            )}

            <Space direction="vertical" className="w-full">
              <div className="text-center">
                <Space wrap>
                  {isScanning && (
                    <Button
                      icon={<StopOutlined />}
                      onClick={stopScanning}
                      danger
                    >
                      Detener
                    </Button>
                  )}
                  <Button
                    icon={<ReloadOutlined />}
                    onClick={restartScanning}
                    disabled={isValidating}
                  >
                    Reiniciar
                  </Button>
                </Space>
              </div>

              <Divider>O</Divider>

              <Space direction="vertical" className="w-full">
                <Upload
                  accept="image/*"
                  beforeUpload={handleFileUpload}
                  showUploadList={false}
                >
                  <Button icon={<UploadOutlined />} block>
                    Subir imagen con QR
                  </Button>
                </Upload>

                <Button
                  type="link"
                  onClick={() => setShowManualInput(true)}
                  block
                >
                  Ingresar código manualmente
                </Button>
              </Space>
            </Space>
          </motion.div>
        )}

        {/* Manual Input */}
        {showManualInput && (
          <motion.div
            key="manual"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="text-center mb-4">
              <Title level={4}>Ingresar código manualmente</Title>
              <Paragraph type="secondary">
                Ingresa el código del QR si no puedes escanearlo
              </Paragraph>
            </div>

            <Form
              form={form}
              onFinish={handleManualSubmit}
              layout="vertical"
            >
              <Form.Item
                name="token"
                label="Código QR"
                rules={[
                  { required: true, message: 'Ingresa el código QR' },
                  { min: 6, message: 'El código debe tener al menos 6 caracteres' },
                ]}
              >
                <Input
                  placeholder="Ej: ABC123 o enlace completo"
                  size="large"
                />
              </Form.Item>

              <Space className="w-full justify-between">
                <Button onClick={() => setShowManualInput(false)}>
                  Volver al escáner
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isValidating}
                >
                  Validar
                </Button>
              </Space>
            </Form>
          </motion.div>
        )}

        {/* Scan Result */}
        {scanResult && !showJoinForm && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Result
              status={scanResult.isValid ? 'success' : 'error'}
              title={scanResult.isValid ? '¡Código QR válido!' : 'Código QR inválido'}
              subTitle={
                scanResult.isValid
                  ? `Fila: ${scanResult.queueInfo?.name || 'Desconocida'}`
                  : scanResult.error
              }
              extra={
                <Space>
                  <Button onClick={restartScanning}>
                    Escanear otro
                  </Button>
                  {scanResult.isValid && mode === 'join' && (
                    <Button
                      type="primary"
                      onClick={() => setShowJoinForm(true)}
                    >
                      Unirse a la fila
                    </Button>
                  )}
                </Space>
              }
            />

            {scanResult.isValid && scanResult.queueInfo && (
              <Card title="Información de la fila" className="mt-4">
                <Space direction="vertical" className="w-full">
                  <div>
                    <Text strong>Negocio:</Text>
                    <Text className="ml-2">{scanResult.queueInfo.businessName}</Text>
                  </div>
                  <div>
                    <Text strong>Fila:</Text>
                    <Text className="ml-2">{scanResult.queueInfo.name}</Text>
                  </div>
                  <div>
                    <Text strong>Personas en fila:</Text>
                    <Text className="ml-2">{scanResult.queueInfo.currentSize || 0}</Text>
                  </div>
                  <div>
                    <Text strong>Tiempo estimado:</Text>
                    <Text className="ml-2">{scanResult.queueInfo.estimatedWaitTime || 'N/A'} min</Text>
                  </div>
                </Space>
              </Card>
            )}
          </motion.div>
        )}

        {/* Join Form */}
        {showJoinForm && scanResult?.queueInfo && (
          <motion.div
            key="join"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="text-center mb-4">
              <Title level={4}>Unirse a la fila</Title>
              <Paragraph type="secondary">
                Completa tus datos para unirte a la fila de {scanResult.queueInfo.businessName}
              </Paragraph>
            </div>

            <Form
              form={form}
              onFinish={handleJoinQueue}
              layout="vertical"
            >
              <Form.Item
                name="name"
                label="Nombre completo"
                rules={[
                  { required: true, message: 'Ingresa tu nombre' },
                  { min: 2, message: 'El nombre debe tener al menos 2 caracteres' },
                ]}
              >
                <Input placeholder="Tu nombre completo" />
              </Form.Item>

              <Form.Item
                name="phoneNumber"
                label="Número de teléfono"
                rules={[
                  { required: true, message: 'Ingresa tu número de teléfono' },
                  { pattern: /^[+]?[0-9\s-()]+$/, message: 'Formato de teléfono inválido' },
                ]}
              >
                <Input placeholder="+1234567890" />
              </Form.Item>

              <Form.Item
                name="email"
                label="Email (opcional)"
                rules={[
                  { type: 'email', message: 'Email inválido' },
                ]}
              >
                <Input placeholder="tu@email.com" />
              </Form.Item>

              <Space className="w-full justify-between">
                <Button onClick={() => setShowJoinForm(false)}>
                  Volver
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isJoining}
                >
                  Unirse a la fila
                </Button>
              </Space>
            </Form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden temp scanner for file uploads */}
      <div id="temp-scanner" style={{ display: 'none' }} />
    </Modal>
  );
};

export default QRScanner;