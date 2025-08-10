import React, { useState } from 'react';
import {
  Card,
  Button,
  Space,
  Typography,
  Row,
  Col,
  Statistic,
  Progress,
  Avatar,
  Tooltip,
  Badge,
  Dropdown,
  Menu,
} from 'antd';
import {
  QrcodeOutlined,
  ScanOutlined,
  EyeOutlined,
  UserAddOutlined,
  DownloadOutlined,
  ShareAltOutlined,
  MoreOutlined,
  BarChartOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import QRScanner from './QRScanner';
import { useQRCode, useQRStats } from '../../hooks/useQRCode';
import { useRealtimeAnalytics } from '../../hooks/useAnalytics';
import { generateQRCode } from '../../utils/qrUtils';

const { Title, Text } = Typography;

interface QRIntegrationProps {
  queueId?: string;
  businessId?: string;
  compact?: boolean;
  showActions?: boolean;
  showStats?: boolean;
}

const QRIntegration: React.FC<QRIntegrationProps> = ({
  queueId,
  businessId,
  compact = false,
  showActions = true,
  showStats = true,
}) => {
  const navigate = useNavigate();
  const [showScanner, setShowScanner] = useState(false);
  const [qrPreview, setQrPreview] = useState<string>('');

  // Hooks
  const { data: qrData, downloadQR } = useQRCode(queueId);
  const { data: qrStats } = useQRStats(queueId);
  const { data: realtimeData } = useRealtimeAnalytics(queueId);

  // Generate QR preview
  React.useEffect(() => {
    if (qrData?.whatsappUrl) {
      generateQRCode(qrData.whatsappUrl, { size: 120 })
        .then(setQrPreview)
        .catch(console.error);
    }
  }, [qrData]);

  // Handle scanner success
  const handleScanSuccess = (result: any) => {
    setShowScanner(false);
    // Navigate to the scanned queue if different
    if (result.queueInfo?.id && result.queueInfo.id !== queueId) {
      navigate(`/queues/${result.queueInfo.id}`);
    }
  };

  // Quick actions menu
  const actionsMenu = (
    <Menu>
      <Menu.Item
        key="download-png"
        icon={<DownloadOutlined />}
        onClick={() => downloadQR('png')}
      >
        Descargar PNG
      </Menu.Item>
      <Menu.Item
        key="download-pdf"
        icon={<DownloadOutlined />}
        onClick={() => downloadQR('pdf')}
      >
        Descargar PDF
      </Menu.Item>
      <Menu.Item
        key="share"
        icon={<ShareAltOutlined />}
        onClick={() => {
          if (qrData?.whatsappUrl) {
            navigator.clipboard.writeText(qrData.whatsappUrl);
          }
        }}
      >
        Copiar enlace
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item
        key="manage"
        icon={<SettingOutlined />}
        onClick={() => navigate(queueId ? `/queues/${queueId}/qr` : '/qr')}
      >
        Administrar QR
      </Menu.Item>
    </Menu>
  );

  if (compact) {
    return (
      <Card size="small" className="qr-integration-compact">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {qrPreview ? (
              <Avatar
                size={40}
                src={qrPreview}
                className="border-2 border-gray-200"
              />
            ) : (
              <Avatar size={40} icon={<QrcodeOutlined />} />
            )}
            
            <div>
              <Text strong>Código QR</Text>
              <div className="text-xs text-gray-500">
                {qrStats?.totalScans || 0} escaneos
              </div>
            </div>
          </div>

          <Space>
            <Badge count={realtimeData?.activeScans || 0} size="small">
              <Button
                size="small"
                icon={<ScanOutlined />}
                onClick={() => setShowScanner(true)}
              />
            </Badge>
            
            <Dropdown overlay={actionsMenu} trigger={['click']}>
              <Button size="small" icon={<MoreOutlined />} />
            </Dropdown>
          </Space>
        </div>

        <QRScanner
          visible={showScanner}
          onClose={() => setShowScanner(false)}
          onSuccess={handleScanSuccess}
        />
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="qr-integration"
    >
      <Card
        title={
          <div className="flex items-center justify-between">
            <Space>
              <QrcodeOutlined />
              <span>Código QR</span>
              {realtimeData?.activeScans > 0 && (
                <Badge
                  count={realtimeData.activeScans}
                  title={`${realtimeData.activeScans} personas escaneando ahora`}
                />
              )}
            </Space>
            
            {showActions && (
              <Space>
                <Button
                  size="small"
                  icon={<ScanOutlined />}
                  onClick={() => setShowScanner(true)}
                >
                  Escanear
                </Button>
                
                <Dropdown overlay={actionsMenu} trigger={['click']}>
                  <Button size="small" icon={<MoreOutlined />} />
                </Dropdown>
              </Space>
            )}
          </div>
        }
      >
        <Row gutter={[16, 16]}>
          {/* QR Code Preview */}
          <Col xs={24} sm={showStats ? 12 : 24}>
            <div className="text-center">
              {qrPreview ? (
                <div className="inline-block p-4 bg-white rounded-lg border-2 border-gray-200 shadow-sm">
                  <img
                    src={qrPreview}
                    alt="QR Code"
                    className="w-32 h-32 mx-auto"
                  />
                </div>
              ) : (
                <div className="w-32 h-32 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">
                  <QrcodeOutlined className="text-4xl text-gray-400" />
                </div>
              )}
              
              <div className="mt-4">
                <Text type="secondary" className="text-sm">
                  {qrData?.token ? `Token: ${qrData.token}` : 'Generando código...'}
                </Text>
              </div>
              
              {showActions && (
                <Space className="mt-3">
                  <Button
                    type="primary"
                    size="small"
                    icon={<DownloadOutlined />}
                    onClick={() => downloadQR('png')}
                  >
                    Descargar
                  </Button>
                  
                  <Button
                    size="small"
                    icon={<ShareAltOutlined />}
                    onClick={() => {
                      if (qrData?.whatsappUrl) {
                        navigator.clipboard.writeText(qrData.whatsappUrl);
                      }
                    }}
                  >
                    Compartir
                  </Button>
                </Space>
              )}
            </div>
          </Col>

          {/* Statistics */}
          {showStats && qrStats && (
            <Col xs={24} sm={12}>
              <Space direction="vertical" className="w-full">
                <div className="flex justify-between items-center">
                  <Text strong>Estadísticas</Text>
                  <Button
                    type="link"
                    size="small"
                    icon={<BarChartOutlined />}
                    onClick={() => navigate(queueId ? `/queues/${queueId}/qr?tab=analytics` : '/qr?tab=analytics')}
                  >
                    Ver más
                  </Button>
                </div>
                
                <Row gutter={[8, 8]}>
                  <Col span={12}>
                    <Statistic
                      title="Escaneos"
                      value={qrStats.totalScans}
                      prefix={<EyeOutlined />}
                      valueStyle={{ fontSize: '18px' }}
                    />
                  </Col>
                  
                  <Col span={12}>
                    <Statistic
                      title="Uniones"
                      value={qrStats.totalJoins}
                      prefix={<UserAddOutlined />}
                      valueStyle={{ fontSize: '18px' }}
                    />
                  </Col>
                </Row>
                
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <Text className="text-sm">Tasa de conversión</Text>
                    <Text strong className="text-sm">{qrStats.conversionRate}%</Text>
                  </div>
                  <Progress
                    percent={qrStats.conversionRate}
                    showInfo={false}
                    strokeColor={{
                      '0%': '#108ee9',
                      '100%': '#87d068',
                    }}
                  />
                </div>
                
                {qrStats.lastScanAt && (
                  <div className="text-xs text-gray-500">
                    Último escaneo: {new Date(qrStats.lastScanAt).toLocaleString()}
                  </div>
                )}
              </Space>
            </Col>
          )}
        </Row>
      </Card>

      {/* QR Scanner Modal */}
      <QRScanner
        visible={showScanner}
        onClose={() => setShowScanner(false)}
        onSuccess={handleScanSuccess}
      />
    </motion.div>
  );
};

export default QRIntegration;