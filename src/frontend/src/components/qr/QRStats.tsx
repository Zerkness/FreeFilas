import React, { useState, useMemo } from 'react';
import {
  Modal,
  Card,
  Row,
  Col,
  Statistic,
  Select,
  DatePicker,
  Button,
  Space,
  Typography,
  Progress,
  Table,
  Tag,
  Tooltip,
  Alert,
  Spin,
  Empty,
} from 'antd';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import {
  QrcodeOutlined,
  EyeOutlined,
  UserAddOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  ReloadOutlined,
  CalendarOutlined,
  RiseOutlined,
  FallOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { useQRAnalytics, useAnalyticsExport } from '../../hooks/useAnalytics';


const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

interface QRStatsProps {
  visible: boolean;
  onClose: () => void;
  queueId: string;
}

const QRStats: React.FC<QRStatsProps> = ({
  visible,
  onClose,
  queueId,
}) => {
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('day');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'conversion' | 'performance'>('overview');

  const { qrData, isLoading, error, refetch } = useQRAnalytics(queueId, period);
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

  // Process data for charts
  const chartData = useMemo(() => {
    if (!qrData?.dailyStats) return [];
    
    return qrData.dailyStats.map(stat => ({
      date: dayjs(stat.date).format('DD/MM'),
      scans: stat.scans,
      joins: stat.joins,
      conversionRate: stat.scans > 0 ? (stat.joins / stat.scans) * 100 : 0,
    }));
  }, [qrData]);

  // Conversion funnel data
  const funnelData = useMemo(() => {
    if (!qrData?.current) return [];
    
    const { totalScans, totalJoins, totalCompleted } = qrData.current;
    
    return [
      { name: 'Escaneos', value: totalScans, color: colors.primary },
      { name: 'Uniones', value: totalJoins, color: colors.success },
      { name: 'Completados', value: totalCompleted || 0, color: colors.warning },
    ];
  }, [qrData]);

  // Peak hours data
  const peakHoursData = useMemo(() => {
    if (!qrData?.peakHours) return [];
    
    return Array.from({ length: 24 }, (_, hour) => {
      const hourData = qrData.peakHours.find(p => p.hour === hour);
      return {
        hour: `${hour.toString().padStart(2, '0')}:00`,
        scans: hourData?.scans || 0,
        joins: hourData?.joins || 0,
      };
    });
  }, [qrData]);

  // Handle export
  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      await exportReport(queueId, {
        format,
        period,
        includeCharts: true,
        dateRange: dateRange ? {
          start: dateRange[0].toISOString(),
          end: dateRange[1].toISOString(),
        } : undefined,
      });
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  // Calculate growth percentage
  const calculateGrowth = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  // Growth indicators
  const growthData = useMemo(() => {
    if (!qrData?.current || !qrData?.previous) return null;
    
    return {
      scans: calculateGrowth(qrData.current.totalScans, qrData.previous.totalScans),
      joins: calculateGrowth(qrData.current.totalJoins, qrData.previous.totalJoins),
      conversion: calculateGrowth(qrData.current.conversionRate, qrData.previous.conversionRate),
    };
  }, [qrData]);

  if (error) {
    return (
      <Modal
        title="Estadísticas del Código QR"
        open={visible}
        onCancel={onClose}
        footer={null}
        width={1000}
      >
        <Alert
          message="Error al cargar las estadísticas"
          description={error.message}
          type="error"
          action={
            <Button size="small" onClick={() => refetch()}>
              Reintentar
            </Button>
          }
        />
      </Modal>
    );
  }

  return (
    <Modal
      title={
        <Space>
          <QrcodeOutlined />
          <span>Estadísticas del Código QR</span>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      width={1200}
      footer={
        <Space>
          <Button onClick={onClose}>
            Cerrar
          </Button>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => refetch()}
            loading={isLoading}
          >
            Actualizar
          </Button>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => handleExport('pdf')}
            loading={isExporting}
          >
            Exportar Reporte
          </Button>
        </Space>
      }
    >
      <Spin spinning={isLoading}>
        {/* Controls */}
        <Row gutter={[16, 16]} className="mb-6">
          <Col xs={24} sm={8}>
            <Select
              value={period}
              onChange={setPeriod}
              style={{ width: '100%' }}
              prefix={<CalendarOutlined />}
            >
              <Option value="day">Último día</Option>
              <Option value="week">Última semana</Option>
              <Option value="month">Último mes</Option>
            </Select>
          </Col>
          <Col xs={24} sm={8}>
            <RangePicker
              value={dateRange}
              onChange={setDateRange}
              style={{ width: '100%' }}
              placeholder={['Fecha inicio', 'Fecha fin']}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Select
              value={activeTab}
              onChange={setActiveTab}
              style={{ width: '100%' }}
            >
              <Option value="overview">Resumen</Option>
              <Option value="conversion">Conversión</Option>
              <Option value="performance">Rendimiento</Option>
            </Select>
          </Col>
        </Row>

        {qrData ? (
          <>
            {/* Key Metrics */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={12} sm={6}>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  <Card>
                    <Statistic
                      title="Total Escaneos"
                      value={qrData.current.totalScans}
                      prefix={<EyeOutlined />}
                      suffix={
                        growthData && (
                          <Tooltip title={`${growthData.scans > 0 ? '+' : ''}${growthData.scans.toFixed(1)}% vs período anterior`}>
                            {growthData.scans >= 0 ? (
                              <RiseOutlined className="text-green-500" />
                            ) : (
                              <FallOutlined className="text-red-500" />
                            )}
                          </Tooltip>
                        )
                      }
                    />
                  </Card>
                </motion.div>
              </Col>
              <Col xs={12} sm={6}>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <Card>
                    <Statistic
                      title="Total Uniones"
                      value={qrData.current.totalJoins}
                      prefix={<UserAddOutlined />}
                      suffix={
                        growthData && (
                          <Tooltip title={`${growthData.joins > 0 ? '+' : ''}${growthData.joins.toFixed(1)}% vs período anterior`}>
                            {growthData.joins >= 0 ? (
                              <RiseOutlined className="text-green-500" />
                            ) : (
                              <FallOutlined className="text-red-500" />
                            )}
                          </Tooltip>
                        )
                      }
                    />
                  </Card>
                </motion.div>
              </Col>
              <Col xs={12} sm={6}>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <Card>
                    <Statistic
                      title="Tasa de Conversión"
                      value={qrData.current.conversionRate}
                      precision={1}
                      suffix="%"
                      prefix={<TrophyOutlined />}
                    />
                    <Progress
                      percent={qrData.current.conversionRate}
                      size="small"
                      strokeColor={colors.success}
                      className="mt-2"
                    />
                  </Card>
                </motion.div>
              </Col>
              <Col xs={12} sm={6}>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <Card>
                    <Statistic
                      title="Tiempo Promedio"
                      value={qrData.current.avgWaitTime}
                      suffix="min"
                      prefix={<ClockCircleOutlined />}
                    />
                  </Card>
                </motion.div>
              </Col>
            </Row>

            {/* Charts Section */}
            {activeTab === 'overview' && (
              <Row gutter={[16, 16]}>
                {/* Daily Trend */}
                <Col xs={24} lg={16}>
                  <Card title="Tendencia Diaria" className="h-96">
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <RechartsTooltip />
                        <Legend />
                        <Area
                          type="monotone"
                          dataKey="scans"
                          stackId="1"
                          stroke={colors.primary}
                          fill={colors.primary}
                          fillOpacity={0.6}
                          name="Escaneos"
                        />
                        <Area
                          type="monotone"
                          dataKey="joins"
                          stackId="1"
                          stroke={colors.success}
                          fill={colors.success}
                          fillOpacity={0.6}
                          name="Uniones"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>

                {/* Conversion Funnel */}
                <Col xs={24} lg={8}>
                  <Card title="Embudo de Conversión" className="h-96">
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={funnelData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {funnelData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              </Row>
            )}

            {activeTab === 'conversion' && (
              <Row gutter={[16, 16]}>
                {/* Conversion Rate Trend */}
                <Col xs={24}>
                  <Card title="Tendencia de Conversión" className="h-96">
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <RechartsTooltip formatter={(value) => [`${value}%`, 'Tasa de Conversión']} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="conversionRate"
                          stroke={colors.warning}
                          strokeWidth={3}
                          dot={{ fill: colors.warning, strokeWidth: 2, r: 4 }}
                          name="Tasa de Conversión (%)"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              </Row>
            )}

            {activeTab === 'performance' && (
              <Row gutter={[16, 16]}>
                {/* Peak Hours */}
                <Col xs={24}>
                  <Card title="Horas Pico" className="h-96">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={peakHoursData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="hour" />
                        <YAxis />
                        <RechartsTooltip />
                        <Legend />
                        <Bar dataKey="scans" fill={colors.primary} name="Escaneos" />
                        <Bar dataKey="joins" fill={colors.success} name="Uniones" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              </Row>
            )}

            {/* Recent Activity Table */}
            <Card title="Actividad Reciente" className="mt-4">
              <Table
                dataSource={qrData.recentActivity || []}
                columns={[
                  {
                    title: 'Fecha',
                    dataIndex: 'timestamp',
                    key: 'timestamp',
                    render: (timestamp) => dayjs(timestamp).format('DD/MM/YYYY HH:mm'),
                  },
                  {
                    title: 'Evento',
                    dataIndex: 'event',
                    key: 'event',
                    render: (event) => (
                      <Tag color={event === 'scan' ? 'blue' : 'green'}>
                        {event === 'scan' ? 'Escaneo' : 'Unión'}
                      </Tag>
                    ),
                  },
                  {
                    title: 'Usuario',
                    dataIndex: 'user',
                    key: 'user',
                    render: (user) => user || 'Anónimo',
                  },
                  {
                    title: 'Dispositivo',
                    dataIndex: 'device',
                    key: 'device',
                  },
                ]}
                pagination={{ pageSize: 5 }}
                size="small"
              />
            </Card>
          </>
        ) : (
          <Empty
            description="No hay datos disponibles"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </Spin>
    </Modal>
  );
};

export default QRStats;