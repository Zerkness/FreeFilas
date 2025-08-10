import React, { useState, useEffect } from 'react';
import {
  Layout,
  Card,
  Button,
  Space,
  Typography,
  Tabs,
  Row,
  Col,
  Breadcrumb,
  FloatButton,
  Tour,
  message,
  Drawer,
  Badge,
} from 'antd';
import {
  QrcodeOutlined,
  ScanOutlined,
  BarChartOutlined,
  SettingOutlined,
  PlusOutlined,
  EyeOutlined,
  DownloadOutlined,
  ShareAltOutlined,
  QuestionCircleOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import QRGenerator from '../components/qr/QRGenerator';
import QRScanner from '../components/qr/QRScanner';
import QRAnalytics from '../components/qr/QRAnalytics';
import { useQRCode, useQRStats } from '../hooks/useQRCode';
import { useRealtimeAnalytics } from '../hooks/useAnalytics';
import { useAuthStore } from '../store/authStore';

const { Content } = Layout;
const { Title, Paragraph } = Typography;
// Removed deprecated TabPane import

interface QRPageProps {
  embedded?: boolean; // For embedding in other pages
}

const QRPage: React.FC<QRPageProps> = ({ embedded = false }) => {
  const { queueId } = useParams<{ queueId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuthStore();

  // State
  const [activeTab, setActiveTab] = useState('generator');
  const [showScanner, setShowScanner] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  // Hooks
  const { data: qrData, isLoading: isLoadingQR } = useQRCode(queueId);
  const { data: qrStats } = useQRStats(queueId);
  const { data: realtimeData } = useRealtimeAnalytics(queueId);

  // Initialize from URL params
  useEffect(() => {
    const tab = searchParams.get('tab');
    const scanner = searchParams.get('scanner');
    const tour = searchParams.get('tour');

    if (tab && ['generator', 'analytics', 'settings'].includes(tab)) {
      setActiveTab(tab);
    }

    if (scanner === 'true') {
      setShowScanner(true);
    }

    if (tour === 'true') {
      setShowTour(true);
    }
  }, [searchParams]);

  // Update URL when tab changes
  const handleTabChange = (key: string) => {
    setActiveTab(key);
    if (!embedded) {
      setSearchParams(prev => {
        prev.set('tab', key);
        return prev;
      });
    }
  };

  // Handle scanner success
  const handleScanSuccess = (result: any) => {
    message.success(`Código QR escaneado: ${result.queueInfo?.name || 'Desconocido'}`);
    setShowScanner(false);
    
    // Navigate to queue if different from current
    if (result.queueInfo?.id && result.queueInfo.id !== queueId) {
      navigate(`/queues/${result.queueInfo.id}?tab=qr&scanner=false`);
    }
  };

  // Tour steps
  const tourSteps = [
    {
      title: '¡Bienvenido a QR Manager!',
      description: 'Aquí puedes generar, personalizar y analizar códigos QR para tus filas.',
      target: () => document.querySelector('[data-tour="qr-tabs"]'),
    },
    {
      title: 'Generador de QR',
      description: 'Crea y personaliza códigos QR únicos para cada fila.',
      target: () => document.querySelector('[data-tour="generator-tab"]'),
    },
    {
      title: 'Escáner QR',
      description: 'Escanea códigos QR para validar y unir clientes a las filas.',
      target: () => document.querySelector('[data-tour="scanner-button"]'),
    },
    {
      title: 'Analíticas',
      description: 'Visualiza estadísticas detalladas del rendimiento de tus códigos QR.',
      target: () => document.querySelector('[data-tour="analytics-tab"]'),
    },
    {
      title: 'Notificaciones en Tiempo Real',
      description: 'Recibe alertas cuando alguien escanee tus códigos QR.',
      target: () => document.querySelector('[data-tour="notifications"]'),
    },
  ];

  // Quick actions
  const quickActions = [
    {
      key: 'scan',
      icon: <ScanOutlined />,
      label: 'Escanear QR',
      onClick: () => setShowScanner(true),
    },
    {
      key: 'generate',
      icon: <PlusOutlined />,
      label: 'Nuevo QR',
      onClick: () => setActiveTab('generator'),
    },
    {
      key: 'analytics',
      icon: <BarChartOutlined />,
      label: 'Ver Analíticas',
      onClick: () => setActiveTab('analytics'),
    },
  ];

  // Render breadcrumb
  const renderBreadcrumb = () => {
    if (embedded) return null;

    const breadcrumbItems = [
      {
        title: <span onClick={() => navigate('/dashboard')} className="cursor-pointer">Dashboard</span>,
      },
      ...(queueId ? [{
        title: <span onClick={() => navigate(`/queues/${queueId}`)} className="cursor-pointer">Fila</span>,
      }] : []),
      {
        title: 'Códigos QR',
      },
    ];

    return (
      <Breadcrumb className="mb-4" items={breadcrumbItems} />
    );
  };

  // Render header
  const renderHeader = () => (
    <div className="flex justify-between items-start mb-6">
      <div>
        <Title level={embedded ? 4 : 2}>
          <QrcodeOutlined className="mr-2" />
          Gestión de Códigos QR
        </Title>
        <Paragraph type="secondary">
          {queueId
            ? 'Administra los códigos QR de esta fila'
            : 'Administra todos tus códigos QR'}
        </Paragraph>
      </div>

      <Space>
        {/* Real-time notifications */}
        <Badge count={realtimeData?.activeScans || 0} size="small">
          <Button
            icon={<BellOutlined />}
            onClick={() => setShowNotifications(true)}
            data-tour="notifications"
          >
            Notificaciones
          </Button>
        </Badge>

        {/* Quick scanner */}
        <Button
          type="primary"
          icon={<ScanOutlined />}
          onClick={() => setShowScanner(true)}
          data-tour="scanner-button"
        >
          Escanear QR
        </Button>

        {/* Help tour */}
        <Button
          icon={<QuestionCircleOutlined />}
          onClick={() => setShowTour(true)}
        >
          Ayuda
        </Button>
      </Space>
    </div>
  );

  // Render stats cards
  const renderStatsCards = () => {
    if (!qrStats) return null;

    return (
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={8}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg mr-3">
                  <EyeOutlined className="text-xl text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{qrStats.totalScans}</div>
                  <div className="text-gray-500 text-sm">Escaneos Totales</div>
                </div>
              </div>
            </Card>
          </motion.div>
        </Col>

        <Col xs={24} sm={8}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg mr-3">
                  <PlusOutlined className="text-xl text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{qrStats.totalJoins}</div>
                  <div className="text-gray-500 text-sm">Uniones Exitosas</div>
                </div>
              </div>
            </Card>
          </motion.div>
        </Col>

        <Col xs={24} sm={8}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <div className="flex items-center">
                <div className="p-3 bg-orange-100 rounded-lg mr-3">
                  <BarChartOutlined className="text-xl text-orange-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{qrStats.conversionRate}%</div>
                  <div className="text-gray-500 text-sm">Tasa de Conversión</div>
                </div>
              </div>
            </Card>
          </motion.div>
        </Col>
      </Row>
    );
  };

  // Main content
  const content = (
    <div className={embedded ? '' : 'p-6'}>
      {renderBreadcrumb()}
      {renderHeader()}
      {renderStatsCards()}

      {/* Main Tabs */}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          data-tour="qr-tabs"
          items={[
            {
              key: 'generator',
              label: (
                <span data-tour="generator-tab">
                  <QrcodeOutlined />
                  Generador
                </span>
              ),
              children: (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <QRGenerator queueId={queueId} />
                </motion.div>
              ),
            },
            {
              key: 'analytics',
              label: (
                <span data-tour="analytics-tab">
                  <BarChartOutlined />
                  Analíticas
                </span>
              ),
              children: (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <QRAnalytics queueId={queueId} businessId={user?.businessId} />
                </motion.div>
              ),
            },
            {
              key: 'settings',
              label: (
                <span>
                  <SettingOutlined />
                  Configuración
                </span>
              ),
              children: (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="text-center py-12">
                    <SettingOutlined className="text-6xl text-gray-300 mb-4" />
                    <Title level={4} type="secondary">
                      Configuración Avanzada
                    </Title>
                    <Paragraph type="secondary">
                      Próximamente: configuración avanzada de códigos QR
                    </Paragraph>
                  </div>
                </motion.div>
              ),
            },
          ]}
        />
      </Card>

      {/* QR Scanner Modal */}
      <QRScanner
        visible={showScanner}
        onClose={() => setShowScanner(false)}
        onSuccess={handleScanSuccess}
        mode="scan"
      />

      {/* Notifications Drawer */}
      <Drawer
        title="Notificaciones en Tiempo Real"
        placement="right"
        onClose={() => setShowNotifications(false)}
        open={showNotifications}
        width={400}
      >
        <Space direction="vertical" className="w-full">
          {realtimeData?.recentActivity?.map((activity, index) => (
            <Card key={index} size="small">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{activity.type}</div>
                  <div className="text-sm text-gray-500">{activity.timestamp}</div>
                </div>
                <Badge status="processing" />
              </div>
            </Card>
          )) || (
            <div className="text-center py-8">
              <BellOutlined className="text-4xl text-gray-300 mb-2" />
              <div className="text-gray-500">No hay actividad reciente</div>
            </div>
          )}
        </Space>
      </Drawer>

      {/* Help Tour */}
      <Tour
        open={showTour}
        onClose={() => setShowTour(false)}
        steps={tourSteps}
        current={tourStep}
        onChange={setTourStep}
      />

      {/* Floating Action Buttons */}
      {!embedded && (
        <FloatButton.Group
          trigger="hover"
          type="primary"
          style={{ right: 24 }}
          icon={<PlusOutlined />}
        >
          {quickActions.map(action => (
            <FloatButton
              key={action.key}
              icon={action.icon}
              tooltip={action.label}
              onClick={action.onClick}
            />
          ))}
        </FloatButton.Group>
      )}
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <Layout>
      <Content>{content}</Content>
    </Layout>
  );
};

export default QRPage;