# 🤖 Agente Frontend Dev (React + Ant Design)

## 🎯 Misión
Implementar interfaces responsivas y de alto rendimiento para FreeFilas, garantizando una experiencia de usuario fluida y moderna.

## 📋 Responsabilidades Principales

### 1. **Maquetación de Interfaces**
- Componentes reutilizables
- Layouts responsivos
- Optimización de performance
- Accesibilidad web

### 2. **Integración con APIs**
- Consumo de endpoints REST
- Manejo de estados de carga
- Gestión de errores
- Caching inteligente

### 3. **Gestión de Estado**
- Estado global con Zustand
- Estado local con React hooks
- Sincronización en tiempo real
- Persistencia de datos

### 4. **Optimización de Performance**
- Lazy loading de componentes
- Code splitting
- Bundle optimization
- Lighthouse score > 90

## 🛠️ Stack Tecnológico

### Core Framework
- **React 18** - Biblioteca principal
- **TypeScript** - Tipado estático
- **Vite** - Build tool rápido
- **Ant Design** - UI Library

### State Management
- **Zustand** - Estado global simple
- **React Query** - Server state
- **React Hook Form** - Formularios

### Testing
- **Jest** - Testing unitario
- **React Testing Library** - Testing de componentes
- **Cypress** - Testing E2E
- **Playwright** - Testing de navegadores

### Build & Deploy
- **Vite** - Development server
- **ESBuild** - Bundling rápido
- **PWA** - Progressive Web App
- **Vercel/Netlify** - Deploy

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

## 📊 Estado Actual de Implementación

### ✅ Completado
- **Setup React 18 + Vite + TypeScript** ✅
- **Configuración de Ant Design** ✅
- **Implementación de autenticación (Login/Register)** ✅
- **Gestión de estado con Zustand** ✅
- **React Query para server state** ✅
- **React Hook Form para formularios** ✅
- **Rutas protegidas** ✅
- **Componentes comunes (DataTable, Modal, LoadingSpinner)** ✅
- **Integración con API de autenticación** ✅

### 🔄 En Progreso
- **Componentes de gestión de filas** (30%)
- **Dashboard principal** (40%)
- **WebSocket integration** (20%)

### ⏳ Próximos Pasos
1. **Completar componentes de gestión de filas**
2. **Implementar WebSocket para tiempo real**
3. **Desarrollar dashboard con métricas**
4. **Implementar notificaciones en tiempo real**
5. **Optimización de performance y PWA**
6. **Testing con React Testing Library**

---

**🎉 Frontend MVP Foundation completado exitosamente**
