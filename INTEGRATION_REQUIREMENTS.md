# Requerimientos de Integración Frontend-Backend

## 📋 Resumen Ejecutivo

Este documento define los requerimientos específicos para resolver las inconsistencias críticas identificadas en la integración entre el frontend y backend de FreeFilas. Los problemas actuales están causando errores de compilación, fallos de comunicación y dificultades de mantenimiento.

## 🎯 Objetivos

- Unificar tipos y estructuras de datos entre frontend y backend
- Establecer configuraciones consistentes de desarrollo
- Eliminar dependencias duplicadas y conflictivas
- Crear una arquitectura de validación compartida
- Resolver errores de compilación y runtime

## 🔥 Problemas Críticos Identificados

### 1. Inconsistencias en Tipos de Queue

**Estado Actual:**
- Frontend: 365 líneas con estructura compleja (QueueSettings, QueueMetadata, CustomerPriority)
- Backend: 53 líneas con estructura simple
- Campos incompatibles: `maxCapacity` vs `maxSize`, `currentCount` vs `currentPosition`
- Tipos de fecha diferentes: `string` vs `Date`

**Requerimiento:**
- Crear tipos unificados en `src/shared/types/queue.ts`
- Definir interfaz común que satisfaga ambos contextos
- Establecer transformadores de datos para compatibilidad

### 2. Inconsistencias en Tipos de Usuario

**Estado Actual:**
- Frontend: Estructura compleja con `Business`, `Address`, `UserPreferences`
- Backend: Estructura simple con `BusinessSettings`
- Campos incompatibles: `name` vs `businessName`, `avatar` vs ausente

**Requerimiento:**
- Unificar tipos de usuario en `src/shared/types/user.ts`
- Crear DTOs específicos para transferencia de datos
- Mantener compatibilidad con sistemas existentes

### 3. Configuraciones ESLint Incompatibles

**Estado Actual:**
- Frontend: Configuración moderna (flat config) con `typescript-eslint`
- Backend: Configuración legacy (`.eslintrc.json`) con plugin prettier

**Requerimiento:**
- Migrar backend a configuración flat config
- Unificar reglas ESLint en configuración raíz
- Eliminar conflictos con prettier

### 4. Dependencias Inconsistentes

**Estado Actual:**
- Frontend: Zod v4.0.16 (inexistente) + Yup
- Backend: Joi + Zod en código
- Librerías de validación duplicadas

**Requerimiento:**
- Estandarizar en Zod v3.x para toda la aplicación
- Eliminar Joi y Yup completamente
- Crear esquemas de validación compartidos

## 📁 Estructura de Archivos Requerida

```
src/
├── shared/
│   ├── types/
│   │   ├── index.ts
│   │   ├── queue.ts
│   │   ├── user.ts
│   │   ├── api.ts
│   │   └── whatsapp.ts
│   ├── schemas/
│   │   ├── index.ts
│   │   ├── queue.schemas.ts
│   │   ├── user.schemas.ts
│   │   └── api.schemas.ts
│   ├── utils/
│   │   ├── validation.ts
│   │   ├── transformers.ts
│   │   └── constants.ts
│   └── config/
│       ├── eslint.config.js
│       └── prettier.config.js
├── backend/
│   └── src/
│       ├── types/ (solo extensiones específicas)
│       └── ...
└── frontend/
    └── src/
        ├── types/ (solo extensiones específicas)
        └── ...
```

## 🔧 Requerimientos Técnicos Específicos

### 1. Tipos Unificados de Queue

```typescript
// src/shared/types/queue.ts
export interface BaseQueue {
  id: string;
  name: string;
  businessId: string;
  status: QueueStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface QueueSettings {
  maxCapacity: number;
  estimatedServiceTime: number;
  isActive: boolean;
  allowJoinWhenFull: boolean;
}

export interface QueueMetrics {
  currentCount: number;
  averageWaitTime: number;
  totalServed: number;
}

export type QueueStatus = 'active' | 'paused' | 'closed';

export interface Queue extends BaseQueue {
  settings: QueueSettings;
  metrics: QueueMetrics;
}
```

### 2. Tipos Unificados de Usuario

```typescript
// src/shared/types/user.ts
export interface BaseUser {
  id: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  name: string;
  avatar?: string;
  phoneNumber?: string;
}

export interface BusinessInfo {
  businessId: string;
  businessName: string;
  plan: SubscriptionPlan;
}

export interface User extends BaseUser {
  profile: UserProfile;
  business: BusinessInfo;
}

export type UserRole = 'admin' | 'manager' | 'operator';
export type SubscriptionPlan = 'free' | 'basic' | 'premium';
```

### 3. Esquemas de Validación Compartidos

```typescript
// src/shared/schemas/queue.schemas.ts
import { z } from 'zod';

export const QueueStatusSchema = z.enum(['active', 'paused', 'closed']);

export const QueueSettingsSchema = z.object({
  maxCapacity: z.number().min(1).max(1000),
  estimatedServiceTime: z.number().min(1),
  isActive: z.boolean(),
  allowJoinWhenFull: z.boolean()
});

export const CreateQueueSchema = z.object({
  name: z.string().min(1).max(100),
  businessId: z.string().uuid(),
  settings: QueueSettingsSchema
});
```

### 4. Configuración ESLint Unificada

```javascript
// src/shared/config/eslint.config.js
import js from '@eslint/js';
import typescript from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';

export default [
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module'
      }
    },
    plugins: {
      '@typescript-eslint': typescript
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/explicit-function-return-type': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn'
    }
  }
];
```

## 📦 Dependencias Requeridas

### Package.json Raíz
```json
{
  "devDependencies": {
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0",
    "typescript": "^5.0.0",
    "zod": "^3.22.0"
  }
}
```

### Frontend Package.json
```json
{
  "dependencies": {
    "zod": "^3.22.0"
  },
  "devDependencies": {
    // Remover: "yup": "^1.7.0"
  }
}
```

### Backend Package.json
```json
{
  "dependencies": {
    "zod": "^3.22.0"
  },
  "devDependencies": {
    // Remover: "joi": "^17.11.0"
  }
}
```

## 🔄 Plan de Migración

### Fase 1: Preparación (1-2 días)
1. Crear directorio `src/shared/`
2. Instalar dependencias correctas
3. Configurar ESLint y Prettier unificados

### Fase 2: Tipos Compartidos (2-3 días)
1. Migrar tipos de Queue a shared
2. Migrar tipos de User a shared
3. Crear transformadores de datos
4. Actualizar imports en frontend y backend

### Fase 3: Validación Unificada (2-3 días)
1. Crear esquemas Zod compartidos
2. Migrar validaciones del backend
3. Implementar validación en frontend
4. Remover librerías obsoletas

### Fase 4: Servicios API (1-2 días)
1. Consolidar clientes API del frontend
2. Unificar interceptores y manejo de errores
3. Implementar tipos compartidos en API

### Fase 5: Testing y Validación (1-2 días)
1. Ejecutar tests de integración
2. Verificar compilación sin errores
3. Validar funcionalidad end-to-end

## ✅ Criterios de Aceptación

### Funcionales
- [ ] Compilación sin errores en TypeScript
- [ ] Tipos consistentes entre frontend y backend
- [ ] Validación unificada con Zod
- [ ] API client consolidado
- [ ] Socket.io funcionando correctamente

### Técnicos
- [ ] ESLint configurado uniformemente
- [ ] Prettier configurado uniformemente
- [ ] Dependencias sin duplicados
- [ ] Estructura de archivos según especificación
- [ ] Tests pasando correctamente

### Calidad
- [ ] Código documentado
- [ ] Tipos exportados correctamente
- [ ] Transformadores implementados
- [ ] Manejo de errores consistente

## 🚨 Riesgos y Mitigaciones

### Riesgo: Breaking Changes
**Mitigación:** Implementar transformadores de compatibilidad durante la transición

### Riesgo: Conflictos de Merge
**Mitigación:** Coordinar con el equipo y hacer commits pequeños y frecuentes

### Riesgo: Regresiones
**Mitigación:** Mantener tests existentes y agregar nuevos para validar cambios

## 📊 Métricas de Éxito

- **Errores de TypeScript:** 0
- **Warnings de ESLint:** < 10
- **Tiempo de compilación:** < 30 segundos
- **Cobertura de tests:** > 80%
- **Duplicación de código:** < 5%

## 🔗 Referencias

- [Integrator Agent Documentation](./docs/agents/INTEGRATOR_AGENT.md)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Zod Documentation](https://zod.dev/)
- [ESLint Flat Config](https://eslint.org/docs/latest/use/configure/configuration-files-new)

---

**Fecha de creación:** $(date)
**Versión:** 1.0
**Estado:** Pendiente de implementación
**Responsable:** Equipo de Integración