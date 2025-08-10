import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import {
  Card,
  Button,
  Space,
  Typography,
  Spin,
  Alert,
  message,
  Skeleton,
} from 'antd';
import {
  DownloadOutlined,
  ReloadOutlined,
  ShareAltOutlined,
  QrcodeOutlined,
  WhatsAppOutlined,
  CopyOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useQRCode } from '../../hooks/useQRCode';
import type { QRDisplayProps } from '../../types/qr.types';

// Lazy load heavy components
const QRCustomization = lazy(() => import('./QRCustomization'));
const QRPreview = lazy(() => import('./QRPreview'));

const { Title, Text } = Typography;

interface QRGeneratorMobileProps {
  queueId: string;
  businessName?: string;
  className?: string;
  onConversionEvent?: (event: string, data?: any) => void;
}

// Mobile-optimized QR sizes
const getMobileQRSize = () => {
  const screenWidth = window.innerWidth;
  
  if (screenWidth < 480) {
    return { size: 180, margin: 2 }; // Small mobile
  } else if (screenWidth < 768) {
    return { size: 220, margin: 2 }; // Large mobile
  } else {
    return { size: 280, margin: 3 }; // Tablet
  }
};

// Lightweight QR component for mobile
const MobileQRCode: React.FC<{ value: string; size: number }> = ({ value, size }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isGenerating, setIsGenerating] = useState(true);

  useEffect(() => {
    const generateQR = async () => {
      if (!canvasRef.current) return;
      
      try {
        // Use dynamic import for QR generation to reduce initial bundle
        const QRCode = await import('qrcode');
        
        await QRCode.toCanvas(canvasRef.current, value, {
          width: size,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
          errorCorrectionLevel: 'M', // Balanced for mobile
        });
        
        setIsGenerating(false);
      } catch (error) {
        console.error('Error generating QR:', error);
        setIsGenerating(false);
      }
    };

    generateQR();
  }, [value, size]);

  if (isGenerating) {
    return (
      <div className="flex justify-center items-center" style={{ height: size }}>
        <Spin size="large" tip="Generando QR..." />
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <canvas 
        ref={canvasRef} 
        className="border border-gray-200 rounded-lg shadow-sm"
      />
    </div>
  );
};

// Mobile-optimized skeleton
const QRSkeleton: React.FC = () => (
  <Card>
    <div className="text-center space-y-4">
      <Skeleton.Avatar size={200} shape="square" />
      <Skeleton active paragraph={{ rows: 2 }} />
      <div className="flex justify-center space-x-2">
        <Skeleton.Button size="small" />
        <Skeleton.Button size="small" />
        <Skeleton.Button size="small" />
      </div>
    </div>
  </Card>
);

const QRGeneratorMobile: React.FC<QRGeneratorMobileProps> = ({
  queueId,
  businessName = 'Negocio',
  className,
  onConversionEvent,
}) => {
  const [showCustomization, setShowCustomization] = useState(false);
  const [qrSize, setQrSize] = useState(() => getMobileQRSize());
  const qrRef = useRef<HTMLCanvasElement>(null);

  const {
    qrData,
    isLoading,
    error,
    refetch,
    updateCustomization,
    regenerateToken,
    getWhatsAppUrl,
  } = useQRCode(queueId);

  // Track conversion events
  const trackEvent = (event: string, data?: any) => {
    onConversionEvent?.(event, data);
    
    // Send to analytics
    if (typeof gtag !== 'undefined') {
      gtag('event', event, {
        event_category: 'QR_Mobile',
        event_label: queueId,
        ...data,
      });
    }
  };

  // Handle responsive resize
  useEffect(() => {
    const handleResize = () => {
      setQrSize(getMobileQRSize());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle share with native API
  const handleShare = async () => {
    trackEvent('share_attempted');
    
    const url = getWhatsAppUrl();
    const text = `¡Únete a la fila de ${businessName}!`;

    if (navigator.share && navigator.canShare?.({ url, text })) {
      try {
        await navigator.share({
          title: `Fila de ${businessName}`,
          text,
          url,
        });
        trackEvent('share_completed', { method: 'native' });
      } catch (error) {
        if (error.name !== 'AbortError') {
          handleCopyUrl();
        }
      }
    } else {
      handleCopyUrl();
    }
  };

  // Fallback copy to clipboard
  const handleCopyUrl = async () => {
    try {
      const url = getWhatsAppUrl();
      await navigator.clipboard.writeText(url);
      message.success('Enlace copiado');
      trackEvent('share_completed', { method: 'clipboard' });
    } catch (error) {
      message.error('Error al copiar');
    }
  };

  // Handle download with mobile optimization
  const handleDownload = async () => {
    trackEvent('download_attempted');
    
    if (!qrRef.current) {
      message.error('No se pudo descargar el QR');
      return;
    }

    try {
      // Use dynamic import for download functionality
      const { downloadQRAsImage } = await import('../../utils/qrUtils');
      
      const canvas = qrRef.current;
      const dataUrl = canvas.toDataURL('image/png');
      
      await downloadQRAsImage(dataUrl, {
        format: 'png',
        size: 'medium',
        filename: `qr-${businessName.toLowerCase().replace(/\s+/g, '-')}`,
      });
      
      trackEvent('download_completed');
      message.success('QR descargado');
    } catch (error) {
      message.error('Error al descargar');
    }
  };

  // Handle regeneration
  const handleRegenerate = async () => {
    trackEvent('regenerate_attempted');
    
    try {
      await regenerateToken();
      message.success('QR regenerado');
      trackEvent('regenerate_completed');
    } catch (error) {
      message.error('Error al regenerar');
    }
  };

  if (error) {
    return (
      <Card className={className}>
        <Alert
          message="Error al cargar QR"
          description="Verifica tu conexión e intenta nuevamente"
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

  if (isLoading) {
    return <QRSkeleton />;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        title={
          <div className="flex items-center space-x-2">
            <QrcodeOutlined className="text-blue-500" />
            <span className="text-sm font-medium">Código QR</span>
          </div>
        }
        size="small"
        className="shadow-sm"
      >
        {/* QR Code Display */}
        <div className="text-center space-y-4">
          {qrData?.whatsappUrl && (
            <MobileQRCode 
              value={qrData.whatsappUrl} 
              size={qrSize.size}
            />
          )}
          
          <div className="space-y-2">
            <Title level={5} className="!mb-1">
              {businessName}
            </Title>
            <Text type="secondary" className="text-xs">
              Escanea para unirte a la fila
            </Text>
          </div>

          {/* Mobile-optimized action buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="primary"
              icon={<ShareAltOutlined />}
              onClick={handleShare}
              size="small"
              className="text-xs"
            >
              Compartir
            </Button>
            
            <Button
              icon={<DownloadOutlined />}
              onClick={handleDownload}
              size="small"
              className="text-xs"
            >
              Descargar
            </Button>
          </div>

          {/* Secondary actions */}
          <div className="flex justify-center space-x-2">
            <Button
              type="text"
              icon={<ReloadOutlined />}
              onClick={handleRegenerate}
              size="small"
              className="text-xs"
            >
              Regenerar
            </Button>
            
            <Button
              type="text"
              icon={<CopyOutlined />}
              onClick={handleCopyUrl}
              size="small"
              className="text-xs"
            >
              Copiar enlace
            </Button>
          </div>
        </div>

        {/* Lazy-loaded customization */}
        {showCustomization && (
          <Suspense fallback={<Skeleton active />}>
            <QRCustomization
              queueId={queueId}
              onSave={() => setShowCustomization(false)}
              onCancel={() => setShowCustomization(false)}
            />
          </Suspense>
        )}
      </Card>
    </motion.div>
  );
};

export default QRGeneratorMobile;