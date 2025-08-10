import React, { useState, useMemo, lazy, Suspense } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Select,
  Button,
  Space,
  Typography,
  Progress,
  Alert,
  Tooltip,
  Badge,
  Skeleton,
  Switch,
  message,
} from 'antd';
import {
  QrcodeOutlined,
  RiseOutlined,
  FallOutlined,
  ClockCircleOutlined,
  MobileOutlined,
  DesktopOutlined,
  WhatsAppOutlined,
  ExclamationCircleOutlined,
  BulbOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { useConversionOptimization } from '../../hooks/useConversionOptimization';
import { useQueueAnalytics } from '../../hooks/useAnalytics';
import type { OptimizationSuggestion } from '../../hooks/useConversionOptimization';

// Lazy load heavy chart components
const ConversionFunnelChart = lazy(() => import('./charts/ConversionFunnelChart'));
const RealtimeActivityChart = lazy(() => import('./charts/RealtimeActivityChart'));
const DeviceBreakdownChart = lazy(() => import('./charts/DeviceBreakdownChart'));

const { Title, Text } = Typography;
const { Option } = Select;

interface QRAnalyticsOptimizedProps {
  queueId: string;
  businessId?: string;
  className?: string;
  compactMode?: boolean;
}

// Componente de métricas clave optimizado
const KeyMetricsCard: React.FC<{
  title: string;
  value: number;
  suffix?: string;
  prefix?: React.ReactNode;
  growth?: number;
  color?: string;
  loading?: boolean;
}> = ({ title, value, suffix, prefix, growth, color = '#1890ff', loading }) => {
  const growthIcon = growth && growth > 0 ? <RiseOutlined /> : <FallOutlined />;
  const growthColor = growth && growth > 0 ? '#52c41a' : '#ff4d4f';

  if (loading) {
    return (
      <Card size="small">
        <Skeleton active paragraph={{ rows: 1 }} />
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card size="small" className="h-full">
        <Statistic
          title={title}
          value={value}
          suffix={suffix}
          prefix={prefix}
          valueStyle={{ color, fontSize: '1.5rem' }}
          precision={suffix === '%' ? 1 : 0}
        />
        {growth !== undefined && (
          <div className="mt-2 flex items-center space-x-1">
            <span style={{ color: growthColor }}>
              {growthIcon}
            </span>
            <Text type="secondary" style={{ color: growthColor, fontSize: '0.75rem' }}>
              {Math.abs(growth).toFixed(1)}% vs período anterior
            </Text>
          </div>
        )}
        <Progress
          percent={Math.min(value, 100)}
          showInfo={false}
          strokeColor={color}
          size="small"
          className="mt-2"
        />
      </Card>
    </motion.div>
  );
};

// Componente de alertas de optimización
const OptimizationAlerts: React.FC<{
  suggestions: OptimizationSuggestion[];
  onApply: (suggestion: OptimizationSuggestion) => void;
  loading?: boolean;
}> = ({ suggestions, onApply, loading }) => {
  if (loading) {
    return <Skeleton active />;
  }

  if (!suggestions || suggestions.length === 0) {
    return (
      <Alert
        message="¡Excelente!"
        description="No hay optimizaciones pendientes. Tu configuración está funcionando bien."
        type="success"
        icon={<BulbOutlined />}
        showIcon
      />
    );
  }

  const highPrioritySuggestions = suggestions.filter(s => s.priority === 'high');

  return (
    <div className="space-y-3">
      {highPrioritySuggestions.map((suggestion, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Alert
            message={
              <div className="flex items-center justify-between">
                <span>{suggestion.description}</span>
                <Badge count={`+${suggestion.expectedImpact}%`} color="green" />
              </div>
            }
            description={
              <div className="flex items-center justify-between mt-2">
                <Text type="secondary" className="text-xs">
                  {suggestion.implementation}
                </Text>
                <Button
                  type="primary"
                  size="small"
                  onClick={() => onApply(suggestion)}
                >
                  Aplicar
                </Button>
              </div>
            }
            type={suggestion.priority === 'high' ? 'warning' : 'info'}
            icon={<BulbOutlined />}
            showIcon
          />
        </motion.div>
      ))}
    </div>
  );
};

// Componente principal optimizado
const QRAnalyticsOptimized: React.FC<QRAnalyticsOptimizedProps> = ({
  queueId,
  businessId,
  className,
  compactMode = false,
}) => {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('day');
  const [realtimeEnabled, setRealtimeEnabled] = useState(true);
  const [showOptimizations, setShowOptimizations] = useState(true);

  // Hooks de datos
  const {
    analytics,
    growthMetrics,
    isLoading: isLoadingAnalytics,
    refetch: refetchAnalytics,
  } = useQueueAnalytics(queueId, period);

  const {
    conversionMetrics,
    optimizationSuggestions,
    abandonmentRisk,
    sessionMetrics,
    isLoadingMetrics,
    isLoadingSuggestions,
    applyOptimization,
    deviceInfo,
  } = useConversionOptimization(queueId);

  // Métricas calculadas
  const calculatedMetrics = useMemo(() => {
    if (!analytics?.current) return null;

    const current = analytics.current;
    const deviceBreakdown = analytics.deviceBreakdown || {};
    
    const mobileScans = deviceBreakdown.mobile || 0;
    const desktopScans = deviceBreakdown.desktop || 0;
    const totalScans = current.totalScans;
    
    const mobileConversionRate = totalScans > 0 ? (mobileScans / totalScans) * 100 : 0;
    const conversionEfficiency = current.conversionRate > 0 ? 
      (current.totalJoins / current.conversionRate) * 100 : 0;

    return {
      totalScans: current.totalScans,
      totalJoins: current.totalJoins,
      conversionRate: current.conversionRate,
      avgWaitTime: current.avgWaitTime,
      mobileUsage: mobileConversionRate,
      conversionEfficiency,
      peakHour: analytics.peakHours?.[0]?.hour || 'N/A',
    };
  }, [analytics]);

  // Manejo de aplicación de optimizaciones
  const handleApplyOptimization = async (suggestion: OptimizationSuggestion) => {
    try {
      await applyOptimization(suggestion);
      message.success('Optimización aplicada correctamente');
    } catch (error) {
      message.error('Error al aplicar optimización');
    }
  };

  // Manejo de actualización manual
  const handleRefresh = () => {
    refetchAnalytics();
    message.success('Datos actualizados');
  };

  const isLoading = isLoadingAnalytics || isLoadingMetrics;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header con controles */}
      <Card size="small">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <Title level={4} className="!mb-0">
              📊 Analytics QR
            </Title>
            {abandonmentRisk && abandonmentRisk.riskScore > 50 && (
              <Badge 
                count={`Riesgo: ${abandonmentRisk.riskScore}%`} 
                color="red" 
              />
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            <Select
              value={period}
              onChange={setPeriod}
              size="small"
              style={{ width: 120 }}
            >
              <Option value="day">Hoy</Option>
              <Option value="week">Esta semana</Option>
              <Option value="month">Este mes</Option>
            </Select>
            
            <Tooltip title="Actualizar datos en tiempo real">
              <Switch
                checked={realtimeEnabled}
                onChange={setRealtimeEnabled}
                size="small"
                checkedChildren="Live"
                unCheckedChildren="Off"
              />
            </Tooltip>
            
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              size="small"
              loading={isLoading}
            >
              Actualizar
            </Button>
          </div>
        </div>
      </Card>

      {/* Métricas clave */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <KeyMetricsCard
            title="Escaneos QR"
            value={calculatedMetrics?.totalScans || 0}
            prefix={<QrcodeOutlined />}
            growth={growthMetrics?.totalScans}
            color="#1890ff"
            loading={isLoading}
          />
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <KeyMetricsCard
            title="Conversiones"
            value={calculatedMetrics?.totalJoins || 0}
            prefix={<WhatsAppOutlined />}
            growth={growthMetrics?.totalJoins}
            color="#52c41a"
            loading={isLoading}
          />
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <KeyMetricsCard
            title="Tasa Conversión"
            value={calculatedMetrics?.conversionRate || 0}
            suffix="%"
            prefix={<RiseOutlined />}
            growth={growthMetrics?.conversionRate}
            color="#faad14"
            loading={isLoading}
          />
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <KeyMetricsCard
            title="Uso Móvil"
            value={calculatedMetrics?.mobileUsage || 0}
            suffix="%"
            prefix={<MobileOutlined />}
            color="#722ed1"
            loading={isLoading}
          />
        </Col>
      </Row>

      {/* Alertas de optimización */}
      {showOptimizations && (
        <Card 
          title={
            <div className="flex items-center space-x-2">
              <BulbOutlined className="text-yellow-500" />
              <span>Oportunidades de Optimización</span>
              <Badge count={optimizationSuggestions?.length || 0} color="orange" />
            </div>
          }
          size="small"
          extra={
            <Button
              type="text"
              size="small"
              onClick={() => setShowOptimizations(false)}
            >
              Ocultar
            </Button>
          }
        >
          <OptimizationAlerts
            suggestions={optimizationSuggestions || []}
            onApply={handleApplyOptimization}
            loading={isLoadingSuggestions}
          />
        </Card>
      )}

      {/* Gráficos principales */}
      {!compactMode && (
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={16}>
            <Card title="Embudo de Conversión" size="small">
              <Suspense fallback={<Skeleton active />}>
                <ConversionFunnelChart 
                  data={conversionMetrics} 
                  loading={isLoadingMetrics}
                />
              </Suspense>
            </Card>
          </Col>
          
          <Col xs={24} lg={8}>
            <Card title="Dispositivos" size="small">
              <Suspense fallback={<Skeleton active />}>
                <DeviceBreakdownChart 
                  data={analytics?.deviceBreakdown} 
                  loading={isLoadingAnalytics}
                />
              </Suspense>
            </Card>
          </Col>
        </Row>
      )}

      {/* Actividad en tiempo real */}
      {realtimeEnabled && (
        <Card 
          title={
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>Actividad en Tiempo Real</span>
            </div>
          }
          size="small"
        >
          <Suspense fallback={<Skeleton active />}>
            <RealtimeActivityChart 
              queueId={queueId} 
              enabled={realtimeEnabled}
            />
          </Suspense>
        </Card>
      )}

      {/* Información de sesión actual (solo en desarrollo) */}
      {process.env.NODE_ENV === 'development' && sessionMetrics && (
        <Card title="Debug: Sesión Actual" size="small">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <Text type="secondary">Duración:</Text>
              <div>{Math.round(sessionMetrics.sessionDuration)}s</div>
            </div>
            <div>
              <Text type="secondary">Pasos:</Text>
              <div>{sessionMetrics.completedSteps}</div>
            </div>
            <div>
              <Text type="secondary">Último paso:</Text>
              <div>{sessionMetrics.lastStep || 'N/A'}</div>
            </div>
            <div>
              <Text type="secondary">Dispositivo:</Text>
              <div>{deviceInfo.isMobile ? 'Móvil' : 'Desktop'}</div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default QRAnalyticsOptimized;