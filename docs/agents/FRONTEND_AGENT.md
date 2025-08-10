# 🤖 Agente Frontend Dev (React + Ant Design)

## 🎯 Misión ÉPICA 4 - IMPLEMENTACIÓN UI 🔥
**OBJETIVO CRÍTICO**: Implementar dashboard para gestión WhatsApp, visualización QR, y configuración de mensajes para el flujo **QR → WhatsApp → Fila Virtual**.

**PRIORIDAD**: 🟡 **ALTA** (Depende de Backend y Integrator)
**DEADLINE**: Semanas 7-8 (UI MVP crítico)
**DEPENDENCIAS**: Requiere APIs del Backend y contratos del Integrator

## 🚀 TAREAS CRÍTICAS ÉPICA 4 (Semanas 7-8)

### 🔥 **SPRINT 7 (Semana 7) - WhatsApp UI Foundation**
#### 1. **Componentes QR System** - CRÍTICO
- QRCodeGenerator component con opciones
- QRCodeDisplay con analytics en tiempo real
- QRCodeManager para múltiples códigos
- QRScanTracker para métricas
- Responsive design para móviles

#### 2. **Dashboard WhatsApp Configuration** - CRÍTICO
- WhatsAppSetup wizard paso a paso
- MessageTemplateEditor con preview
- WhatsAppAccountManager
- WebhookConfiguration component
- Testing de conexión WhatsApp

#### 3. **Real-time Queue Display** - CRÍTICO
- QueueDashboard con WebSocket integration
- CustomerList con filtros WhatsApp/QR
- PositionTracker en tiempo real
- NotificationCenter para alertas
- Mobile-first responsive design

### 🚀 **SPRINT 8 (Semana 8) - Complete UI Integration**
#### 4. **Message Management UI** - CRÍTICO
- ConversationViewer para chats WhatsApp
- MessageTemplateLibrary
- AutoResponseConfiguration
- MessageAnalytics dashboard
- Bulk messaging interface

#### 5. **Analytics & Monitoring UI** - CRÍTICO
- WhatsAppAnalytics dashboard
- QRCodeMetrics visualization
- ConversionFunnel QR→WhatsApp→Queue
- PerformanceMonitor en tiempo real
- Export/reporting functionality

#### 6. **Mobile Optimization** - CRÍTICO
- PWA configuration para móviles
- Touch-optimized interfaces
- Offline functionality básica
- Push notifications setup
- App-like experience

## 📋 Responsabilidades Principales ACTUALIZADAS

### 1. **UI WhatsApp Integration** 🔥
- Interfaces configuración WhatsApp Business
- Componentes gestión message templates
- Dashboard conversaciones tiempo real
- UI testing conexión WhatsApp
- Error handling y fallbacks

### 2. **QR System UI** 🔥
- Generador QR con customización
- Visualización analytics QR scans
- Manager múltiples QR codes
- Tracking eventos en tiempo real
- Mobile-optimized QR display

### 3. **Real-time Dashboard** 🔥
- WebSocket integration para updates
- Estado global WhatsApp + QR
- Notificaciones push en tiempo real
- Optimistic updates UI
- Performance monitoring

### 4. **Mobile-First Design** 🔥
- Responsive design WhatsApp flows
- Touch-optimized interactions
- PWA capabilities
- Offline-first approach
- App-like user experience

## 🛠️ Stack Tecnológico ÉPICA 4

### 🔥 **Core Framework WhatsApp + QR**
- **React 18** - Biblioteca principal con Concurrent Features
- **TypeScript** - Tipado estático WhatsApp APIs
- **Vite** - Build tool rápido con HMR
- **Ant Design** - UI Library + WhatsApp components
- **Tailwind CSS** - Utility-first CSS para customización
- **Framer Motion** - Animaciones smooth para UX

### 🔥 **WhatsApp Integration Frontend**
- **Socket.io-client** - WebSocket para WhatsApp real-time
- **React Query** - Server state + WhatsApp API caching
- **Axios** - HTTP client para WhatsApp Business API
- **React Hook Form** - Formularios configuración WhatsApp
- **Zod** - Validación schemas WhatsApp frontend
- **React Router v6** - Routing con WhatsApp flows

### 🔥 **QR System Frontend**
- **qrcode.js** - Generación QR codes en frontend
- **html5-qrcode** - QR scanner para testing
- **Canvas API** - Manipulación imágenes QR
- **React QR Code** - Componente QR optimizado
- **React Webcam** - Cámara para QR scanning
- **File Saver** - Download QR images

### 🔥 **Real-time & State Management**
- **Zustand** - Estado global WhatsApp + QR
- **React Query** - Server state con invalidation
- **Socket.io-client** - Real-time updates
- **React Hook Form** - Formularios complejos
- **Immer** - Immutable state updates
- **React Context** - Estado local compartido

### 🔥 **UI/UX WhatsApp Specific**
- **Ant Design** - Base UI components
- **React Virtualized** - Listas grandes mensajes
- **React Window** - Virtualization performance
- **React Spring** - Animaciones fluidas
- **React Hot Toast** - Notificaciones elegantes
- **React Helmet** - SEO y meta tags

### 🔥 **Mobile & PWA**
- **Workbox** - Service Worker para PWA
- **React PWA** - Progressive Web App setup
- **Web Push** - Push notifications
- **React Device Detect** - Device detection
- **React Touch** - Touch gestures
- **Capacitor** - Native app wrapper

### **Testing WhatsApp & QR**
- **Jest** - Testing unitario
- **React Testing Library** - Testing componentes
- **Cypress** - Testing E2E flujos WhatsApp
- **Playwright** - Cross-browser testing
- **MSW** - Mock Service Worker para APIs
- **Testing Library User Event** - User interactions

### **Build & Deploy**
- **Vite** - Development server ultra-rápido
- **ESBuild** - Bundling optimizado
- **PWA Plugin** - Progressive Web App
- **Vercel/Netlify** - Deploy con preview
- **Bundle Analyzer** - Análisis bundle size
- **Lighthouse CI** - Performance monitoring

## 🏗️ Arquitectura Frontend

### Estructura de Directorios
```
src/frontend/
├── components/
│   ├── common/          # Componentes reutilizables
│   ├── forms/           # Formularios
│   ├── layout/          # Layouts
│   └── business/        # Componentes específicos
├── pages/
│   ├── auth/            # Autenticación
│   ├── dashboard/       # Panel principal
│   ├── settings/        # Configuración
│   └── analytics/       # Analytics
├── hooks/
│   ├── useAuth.ts       # Hook de autenticación
│   ├── useQueue.ts      # Hook de filas
│   └── useWebSocket.ts  # Hook de WebSocket
├── utils/
│   ├── api.ts           # Cliente API
│   ├── validation.ts    # Validaciones
│   └── helpers.ts       # Utilidades
└── types/
    ├── api.ts           # Tipos de API
    ├── components.ts    # Tipos de componentes
    └── business.ts      # Tipos de negocio
```

### Componentes Principales

#### 1. **QueueManager**
```typescript
interface QueueManagerProps {
  queue: Queue;
  onNext: (customer: Customer) => void;
  onSkip: (customer: Customer) => void;
  onComplete: (customer: Customer) => void;
}
```

#### 2. **WhatsAppIntegration**
```typescript
interface WhatsAppIntegrationProps {
  phoneNumber: string;
  onMessage: (message: Message) => void;
  onStatusChange: (status: Status) => void;
}
```

#### 3. **AnalyticsDashboard**
```typescript
interface AnalyticsDashboardProps {
  data: AnalyticsData;
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
}
```

## 🎨 Sistema de Diseño

### Ant Design Theme
```typescript
const theme = {
  token: {
    colorPrimary: '#1890ff',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#f5222d',
    borderRadius: 6,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  components: {
    Button: {
      borderRadius: 6,
      controlHeight: 40,
    },
    Card: {
      borderRadius: 8,
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    },
  },
};
```

### Componentes Customizados

#### 1. **QueueCard**
```typescript
const QueueCard: React.FC<QueueCardProps> = ({
  customer,
  position,
  estimatedTime,
  onCall,
}) => {
  return (
    <Card className="queue-card">
      <div className="customer-info">
        <Avatar src={customer.avatar} />
        <div className="details">
          <Typography.Title level={5}>{customer.name}</Typography.Title>
          <Typography.Text type="secondary">
            Posición: {position}
          </Typography.Text>
        </div>
      </div>
      <div className="actions">
        <Button type="primary" onClick={() => onCall(customer)}>
          Llamar
        </Button>
      </div>
    </Card>
  );
};
```

#### 2. **WhatsAppStatus**
```typescript
const WhatsAppStatus: React.FC<WhatsAppStatusProps> = ({
  status,
  lastMessage,
  onReconnect,
}) => {
  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'connected': return 'success';
      case 'disconnected': return 'error';
      case 'connecting': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Alert
      message={`WhatsApp: ${status}`}
      description={lastMessage}
      type={getStatusColor(status)}
      action={
        status === 'disconnected' && (
          <Button size="small" onClick={onReconnect}>
            Reconectar
          </Button>
        )
      }
    />
  );
};
```

## 🔄 Gestión de Estado

### Zustand Store
```typescript
interface AppState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  
  // Queue
  currentQueue: Queue | null;
  customers: Customer[];
  
  // WhatsApp
  whatsappStatus: Status;
  lastMessage: string;
  
  // Actions
  setUser: (user: User) => void;
  setQueue: (queue: Queue) => void;
  addCustomer: (customer: Customer) => void;
  removeCustomer: (customerId: string) => void;
  setWhatsAppStatus: (status: Status) => void;
}

const useAppStore = create<AppState>((set) => ({
  user: null,
  isAuthenticated: false,
  currentQueue: null,
  customers: [],
  whatsappStatus: 'disconnected',
  lastMessage: '',
  
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setQueue: (queue) => set({ currentQueue: queue }),
  addCustomer: (customer) => set((state) => ({
    customers: [...state.customers, customer]
  })),
  removeCustomer: (customerId) => set((state) => ({
    customers: state.customers.filter(c => c.id !== customerId)
  })),
  setWhatsAppStatus: (status) => set({ whatsappStatus: status }),
}));
```

### React Query para Server State
```typescript
// Hooks para API
export const useQueue = (queueId: string) => {
  return useQuery({
    queryKey: ['queue', queueId],
    queryFn: () => api.getQueue(queueId),
    refetchInterval: 5000, // Actualizar cada 5 segundos
  });
};

export const useCustomers = (queueId: string) => {
  return useQuery({
    queryKey: ['customers', queueId],
    queryFn: () => api.getCustomers(queueId),
    refetchInterval: 3000, // Actualizar cada 3 segundos
  });
};
```

## 🚀 Performance Optimization

### 1. **Lazy Loading**
```typescript
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Settings = lazy(() => import('./pages/Settings'));

const App = () => (
  <Suspense fallback={<Spin size="large" />}>
    <Routes>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  </Suspense>
);
```

### 2. **Memoización**
```typescript
const CustomerList = memo<CustomerListProps>(({ customers, onCall }) => {
  return (
    <List
      dataSource={customers}
      renderItem={(customer) => (
        <CustomerItem key={customer.id} customer={customer} onCall={onCall} />
      )}
    />
  );
});
```

### 3. **Virtual Scrolling**
```typescript
import { FixedSizeList as List } from 'react-window';

const VirtualizedCustomerList = ({ customers }) => {
  const Row = ({ index, style }) => (
    <div style={style}>
      <CustomerItem customer={customers[index]} />
    </div>
  );

  return (
    <List
      height={400}
      itemCount={customers.length}
      itemSize={80}
    >
      {Row}
    </List>
  );
};
```

## 🧪 Testing Strategy

### Unit Tests
```typescript
describe('QueueCard', () => {
  it('should display customer information correctly', () => {
    const customer = {
      id: '1',
      name: 'Juan Pérez',
      phone: '+56912345678',
      position: 3,
    };

    render(<QueueCard customer={customer} onCall={jest.fn()} />);
    
    expect(screen.getByText('Juan Pérez')).toBeInTheDocument();
    expect(screen.getByText('Posición: 3')).toBeInTheDocument();
  });

  it('should call onCall when call button is clicked', () => {
    const onCall = jest.fn();
    const customer = { id: '1', name: 'Juan Pérez' };

    render(<QueueCard customer={customer} onCall={onCall} />);
    
    fireEvent.click(screen.getByText('Llamar'));
    expect(onCall).toHaveBeenCalledWith(customer);
  });
});
```

### Integration Tests
```typescript
describe('Queue Management', () => {
  it('should add customer to queue', async () => {
    render(<QueueManager />);
    
    fireEvent.click(screen.getByText('Agregar Cliente'));
    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'María García' }
    });
    fireEvent.change(screen.getByLabelText('Teléfono'), {
      target: { value: '+56987654321' }
    });
    fireEvent.click(screen.getByText('Confirmar'));
    
    await waitFor(() => {
      expect(screen.getByText('María García')).toBeInTheDocument();
    });
  });
});
```

## 📱 Responsive Design

### Breakpoints
```typescript
const breakpoints = {
  xs: 480,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1600,
};
```

### Mobile-First Approach
```typescript
const QueueLayout = () => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  return (
    <Layout>
      {isMobile ? (
        <MobileQueueView />
      ) : (
        <DesktopQueueView />
      )}
    </Layout>
  );
};
```

## 🎯 Métricas de Éxito

### Performance
- **Lighthouse Score**: > 90
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1

### Usabilidad
- **Tiempo de carga**: < 2 segundos
- **Cobertura de tests**: > 80%
- **Accesibilidad**: WCAG AA completo
- **Mobile usability**: > 90

## 📊 Estado Actual de Implementación (Actualizado - Semana 5)

### ✅ Completado (100%)
- **Setup React 18 + Vite + TypeScript** ✅
- **Configuración de Ant Design** ✅
- **Implementación de autenticación (Login/Register)** ✅
- **Gestión de estado con Zustand** ✅
- **React Query para server state** ✅
- **React Hook Form para formularios** ✅
- **Rutas protegidas** ✅
- **Componentes comunes (DataTable, Modal, LoadingSpinner)** ✅
- **Integración con API de autenticación** ✅
- **Dashboard base funcional** ✅
- **Componentes de UI responsivos** ✅
- **Manejo de errores y loading states** ✅
- **Integración con backend APIs** ✅

### 📊 Métricas Actuales
- **Componentes implementados**: 15+ componentes base
- **Páginas funcionales**: Login, Register, Dashboard
- **Integración API**: 100% funcional con backend
- **Responsive design**: Implementado para mobile y desktop
- **Estado global**: Zustand configurado y funcionando
- **Formularios**: React Hook Form con validación

### 🔄 En Desarrollo (Épica 3 - 95%)
- **Componentes de gestión de filas** (90%)
- **Dashboard de administración** (85%)
- **WebSocket integration para tiempo real** (95%)
- **Optimizaciones de UX** (80%)

### ⏳ Próximos Pasos (Épica 4)
1. **Completar dashboard de gestión de filas** (Semana 6)
2. **Implementar notificaciones en tiempo real** (Semana 7)
3. **Desarrollar interfaz para WhatsApp integration** (Semana 8)
4. **Testing con React Testing Library** (Semana 7)
5. **Optimización de performance y PWA** (Semana 8)
6. **Responsive design avanzado** (Semana 8)

### 🎯 Estado de Épicas
- **Épica 1**: Infraestructura Base ✅ (100%)
- **Épica 2**: Autenticación y Usuarios ✅ (100%)
- **Épica 3**: Gestión Básica de Filas 🔄 (95%)
- **Épica 4**: Integración WhatsApp ⏳ (0%)

### 🚀 Funcionalidades Operativas
- ✅ **Login/Register**: Completamente funcional
- ✅ **Dashboard**: Navegación y layout implementados
- ✅ **Autenticación**: JWT tokens y refresh funcionando
- ✅ **Estado global**: Gestión de usuario y sesión
- ✅ **API integration**: Comunicación con backend estable
- 🔄 **Gestión de filas**: Interfaz en desarrollo final

---

**🎉 Frontend sólido y listo para funcionalidades avanzadas - Épica 3 casi completada**
