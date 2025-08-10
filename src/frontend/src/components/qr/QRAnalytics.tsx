import React, { useState, useMemo } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Select,
  DatePicker,
  Button,
  Space,
  Typography,
  Table,
  Tag,
  Progress,
  Tooltip,
  Empty,
  Spin,
  Alert,
  Tabs,
} from 'antd';
import {
  QrcodeOutlined,
  EyeOutlined,
  UserAddOutlined,
  ClockCircleOutlined,
  RiseOutlined,
  DownloadOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
  WhatsAppOutlined,
  MobileOutlined,
  GlobalOutlined,
} from '@ant-design/icons';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  FunnelChart,
  Funnel,
  LabelList,
} from 'recharts';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  useQRAnalytics,
  useRealtimeAnalytics,
  useConversionFunnel,
  usePeakHours,
  useAnalyticsExport,
  useWhatsAppAnalytics,
} from '../../hooks/useAnalytics';
import type { ExportOptions } from '../../types/analytics.types';

const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;
// Removed deprecated TabPane import

interface QRAnalyticsProps {
  queueId?: string;
  businessId?: string;
  showRealtimeData?: boolean;
}

const QRAnalytics: React.FC<QRAnalyticsProps> = ({
  queueId,
  businessId,
  showRealtimeData = true,
}) => {
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('day');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Analytics hooks
  const {
    data: qrAnalytics,
    isLoading: isLoadingQR,
    refetch: refetchQR,
  } = useQRAnalytics(queueId, period, dateRange);

  const {
    data: realtimeData,
    isLoading: isLoadingRealtime,
  } = useRealtimeAnalytics(queueId, { enabled: showRealtimeData });

  const {
    data: conversionData,
    isLoading: isLoadingConversion,
  } = useConversionFunnel(queueId, period);

  const {
    data: peakHoursData,
    isLoading: isLoadingPeakHours,
  } = usePeakHours(queueId, period);

  const {
    data: whatsappData,
    isLoading: isLoadingWhatsApp,
  } = useWhatsAppAnalytics(queueId, period);

  const { exportReport, isExporting } = useAnalyticsExport();

  // Chart colors
  const colors = {
    primary: '#1890ff',
    success: '#52c41a',
    warning: '#faad14',
    error: '#ff4d4f',
    purple: '#722ed1',
    cyan: '#13c2c2',
  };

  // Handle export
  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    const options: ExportOptions = {
      format,
      period,
      dateRange: dateRange ? {
        start: dateRange[0].toISOString(),
        end: dateRange[1].toISOString(),
      } : undefined,
      includeCharts: format === 'pdf',
      queueId,
      businessId,
    };

    try {
      await exportReport('qr-analytics', options);
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  // Prepare chart data
  const dailyTrendsData = useMemo(() => {
    if (!qrAnalytics?.dailyStats) return [];
    
    return qrAnalytics.dailyStats.map(stat => ({
      date: dayjs(stat.date).format('MMM DD'),
      scans: stat.totalScans,
      joins: stat.totalJoins,
      conversionRate: stat.conversionRate,
    }));
  }, [qrAnalytics]);

  const deviceData = useMemo(() => {
    if (!qrAnalytics?.deviceBreakdown) return [];
    
    return Object.entries(qrAnalytics.deviceBreakdown).map(([device, count]) => ({
      name: device,
      value: count,
      percentage: ((count / qrAnalytics.totalScans) * 100).toFixed(1),
    }));
  }, [qrAnalytics]);

  const hourlyData = useMemo(() => {
    if (!peakHoursData?.hourlyDistribution) return [];
    
    return peakHoursData.hourlyDistribution.map(hour => ({
      hour: `${hour.hour}:00`,
      scans: hour.scans,
      joins: hour.joins,
    }));
  }, [peakHoursData]);

  const funnelData = useMemo(() => {
    if (!conversionData) return [];
    
    return [
      { name: 'QR Escaneados', value: conversionData.totalScans, fill: colors.primary },
      { name: 'Páginas Visitadas', value: conversionData.pageViews, fill: colors.cyan },
      { name: 'Formularios Iniciados', value: conversionData.formStarts, fill: colors.warning },
      { name: 'Uniones Completadas', value: conversionData.completedJoins, fill: colors.success },
    ];
  }, [conversionData]);

  const isLoading = isLoadingQR || isLoadingRealtime || isLoadingConversion || isLoadingPeakHours;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" tip="Cargando analíticas..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <Title level={3}>
            <QrcodeOutlined className="mr-2" />
            Analíticas de Códigos QR
          </Title>
          <Paragraph type="secondary">
            Análisis detallado del rendimiento de tus códigos QR
          </Paragraph>
        </div>
        
        <Space>
          <Select
            value={period}
            onChange={setPeriod}
            style={{ width: 120 }}
          >
            <Select.Option value="24h">24 horas</Select.Option>
            <Select.Option value="7d">7 días</Select.Option>
            <Select.Option value="30d">30 días</Select.Option>
            <Select.Option value="90d">90 días</Select.Option>
            <Select.Option value="custom">Personalizado</Select.Option>
          </Select>
          
          {period === 'custom' && (
            <RangePicker
              value={dateRange}
              onChange={setDateRange}
              format="YYYY-MM-DD"
            />
          )}
          
          <Button icon={<ReloadOutlined />} onClick={refetchQR}>
            Actualizar
          </Button>
          
          <Button.Group>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => handleExport('pdf')}
              loading={isExporting}
            >
              PDF
            </Button>
            <Button
              onClick={() => handleExport('excel')}
              loading={isExporting}
            >
              Excel
            </Button>
          </Button.Group>
        </Space>
      </div>

      {/* Real-time Alert */}
      {showRealtimeData && realtimeData?.activeScans > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Alert
            message={`${realtimeData.activeScans} personas escaneando códigos QR ahora mismo`}
            type="info"
            showIcon
            banner
          />
        </motion.div>
      )}

      {/* Key Metrics */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total de Escaneos"
              value={qrAnalytics?.totalScans || 0}
              prefix={<EyeOutlined />}
              valueStyle={{ color: colors.primary }}
            />
            <div className="mt-2">
              <Text type="secondary" className="text-xs">
                +{qrAnalytics?.growth?.scans || 0}% vs período anterior
              </Text>
            </div>
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Uniones Exitosas"
              value={qrAnalytics?.totalJoins || 0}
              prefix={<UserAddOutlined />}
              valueStyle={{ color: colors.success }}
            />
            <div className="mt-2">
              <Text type="secondary" className="text-xs">
                +{qrAnalytics?.growth?.joins || 0}% vs período anterior
              </Text>
            </div>
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tasa de Conversión"
              value={qrAnalytics?.conversionRate || 0}
              suffix="%"
              prefix={<RiseOutlined />}
              valueStyle={{ color: colors.warning }}
              precision={1}
            />
            <div className="mt-2">
              <Progress
                percent={qrAnalytics?.conversionRate || 0}
                showInfo={false}
                strokeColor={colors.warning}
                size="small"
              />
            </div>
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tiempo Promedio"
              value={qrAnalytics?.averageWaitTime || 0}
              suffix="min"
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: colors.purple }}
            />
            <div className="mt-2">
              <Text type="secondary" className="text-xs">
                Desde escaneo hasta unión
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Analytics Tabs */}
      <Card>
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          items={[
            {
              key: 'overview',
              label: 'Resumen',
              children: (
                <div>
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={16}>
                <Card title="Tendencias Diarias" size="small">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dailyTrendsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <RechartsTooltip />
                      <Legend />
                      <Bar
                        yAxisId="left"
                        dataKey="scans"
                        fill={colors.primary}
                        name="Escaneos"
                      />
                      <Bar
                        yAxisId="left"
                        dataKey="joins"
                        fill={colors.success}
                        name="Uniones"
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="conversionRate"
                        stroke={colors.warning}
                        name="Conversión %"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>
              </Col>
              
              <Col xs={24} lg={8}>
                <Card title="Dispositivos" size="small">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={deviceData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percentage }) => `${name} ${percentage}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {deviceData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={Object.values(colors)[index % Object.values(colors).length]}
                          />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Card>
              </Col>
            </Row>
                </div>
              ),
            },
            {
              key: 'funnel',
              label: 'Embudo de Conversión',
              children: (
                <div>
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={12}>
                <Card title="Embudo de Conversión" size="small">
                  <ResponsiveContainer width="100%" height={400}>
                    <FunnelChart>
                      <Funnel
                        dataKey="value"
                        data={funnelData}
                        isAnimationActive
                      >
                        <LabelList position="center" fill="#fff" stroke="none" />
                      </Funnel>
                      <RechartsTooltip />
                    </FunnelChart>
                  </ResponsiveContainer>
                </Card>
              </Col>
              
              <Col xs={24} lg={12}>
                <Card title="Métricas de Conversión" size="small">
                  <Space direction="vertical" className="w-full">
                    <div className="flex justify-between items-center">
                      <Text>Escaneo → Visita</Text>
                      <div>
                        <Text strong>{conversionData?.scanToView || 0}%</Text>
                        <Progress
                          percent={conversionData?.scanToView || 0}
                          showInfo={false}
                          strokeColor={colors.primary}
                          className="ml-2 w-20"
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <Text>Visita → Formulario</Text>
                      <div>
                        <Text strong>{conversionData?.viewToForm || 0}%</Text>
                        <Progress
                          percent={conversionData?.viewToForm || 0}
                          showInfo={false}
                          strokeColor={colors.cyan}
                          className="ml-2 w-20"
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <Text>Formulario → Unión</Text>
                      <div>
                        <Text strong>{conversionData?.formToJoin || 0}%</Text>
                        <Progress
                          percent={conversionData?.formToJoin || 0}
                          showInfo={false}
                          strokeColor={colors.success}
                          className="ml-2 w-20"
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <Text strong>Conversión Total</Text>
                      <div>
                        <Text strong className="text-lg">{conversionData?.totalConversion || 0}%</Text>
                        <Progress
                          percent={conversionData?.totalConversion || 0}
                          showInfo={false}
                          strokeColor={colors.warning}
                          className="ml-2 w-20"
                        />
                      </div>
                    </div>
                  </Space>
                </Card>
              </Col>
            </Row>
                </div>
              ),
            },
            {
              key: 'peak-hours',
              label: 'Horas Pico',
              children: (
                <div>
            <Card title="Distribución por Horas" size="small">
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={hourlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="scans"
                    stackId="1"
                    stroke={colors.primary}
                    fill={colors.primary}
                    name="Escaneos"
                  />
                  <Area
                    type="monotone"
                    dataKey="joins"
                    stackId="1"
                    stroke={colors.success}
                    fill={colors.success}
                    name="Uniones"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
                </div>
              ),
            },
            {
              key: 'whatsapp',
              label: (
                <span>
                  <WhatsAppOutlined />
                  WhatsApp
                </span>
              ),
              children: (
                <div>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={8}>
                <Card>
                  <Statistic
                    title="Mensajes Enviados"
                    value={whatsappData?.messagesSent || 0}
                    prefix={<WhatsAppOutlined />}
                    valueStyle={{ color: '#25D366' }}
                  />
                </Card>
              </Col>
              
              <Col xs={24} sm={8}>
                <Card>
                  <Statistic
                    title="Tasa de Entrega"
                    value={whatsappData?.deliveryRate || 0}
                    suffix="%"
                    valueStyle={{ color: colors.success }}
                  />
                </Card>
              </Col>
              
              <Col xs={24} sm={8}>
                <Card>
                  <Statistic
                    title="Tasa de Respuesta"
                    value={whatsappData?.responseRate || 0}
                    suffix="%"
                    valueStyle={{ color: colors.warning }}
                  />
                </Card>
              </Col>
            </Row>
            
            <Card title="Actividad de WhatsApp" className="mt-4">
              <Table
                dataSource={whatsappData?.recentActivity || []}
                columns={[
                  {
                    title: 'Hora',
                    dataKey: 'timestamp',
                    render: (timestamp: string) => dayjs(timestamp).format('HH:mm'),
                  },
                  {
                    title: 'Tipo',
                    dataKey: 'type',
                    render: (type: string) => (
                      <Tag color={type === 'sent' ? 'green' : 'blue'}>
                        {type === 'sent' ? 'Enviado' : 'Recibido'}
                      </Tag>
                    ),
                  },
                  {
                    title: 'Estado',
                    dataKey: 'status',
                    render: (status: string) => (
                      <Tag color={status === 'delivered' ? 'success' : 'processing'}>
                        {status === 'delivered' ? 'Entregado' : 'Pendiente'}
                      </Tag>
                    ),
                  },
                  {
                    title: 'Cliente',
                    dataKey: 'customerPhone',
                    render: (phone: string) => phone?.replace(/(.{3})(.{3})(.{4})/, '$1-$2-$3'),
                  },
                ]}
                pagination={{ pageSize: 10 }}
                size="small"
              />
            </Card>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Additional Insights */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title="Insights Clave"
            extra={
              <Tooltip title="Análisis automático basado en datos">
                <InfoCircleOutlined />
              </Tooltip>
            }
          >
            <Space direction="vertical" className="w-full">
              {qrAnalytics?.insights?.map((insight, index) => (
                <Alert
                  key={index}
                  message={insight.title}
                  description={insight.description}
                  type={insight.type as any}
                  showIcon
                  className="mb-2"
                />
              )) || (
                <Empty
                  description="No hay insights disponibles"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              )}
            </Space>
          </Card>
        </Col>
        
        <Col xs={24} lg={12}>
          <Card title="Recomendaciones">
            <Space direction="vertical" className="w-full">
              {qrAnalytics?.recommendations?.map((rec, index) => (
                <div key={index} className="p-3 bg-blue-50 rounded border-l-4 border-blue-400">
                  <Text strong className="text-blue-800">{rec.title}</Text>
                  <Paragraph className="mb-0 mt-1 text-blue-600">
                    {rec.description}
                  </Paragraph>
                </div>
              )) || (
                <Empty
                  description="No hay recomendaciones disponibles"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              )}
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default QRAnalytics;