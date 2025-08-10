import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { analyticsService } from '../services/analyticsService';
import type { ConversionMetrics, ConversionEvent } from '../types/analytics.types';

// Tipos para optimización de conversión
interface ConversionStep {
  step: 'qr_scan' | 'page_view' | 'form_start' | 'form_complete' | 'whatsapp_redirect';
  timestamp: Date;
  metadata?: Record<string, any>;
}

interface ConversionSession {
  sessionId: string;
  queueId: string;
  steps: ConversionStep[];
  deviceInfo: {
    isMobile: boolean;
    userAgent: string;
    screenSize: string;
  };
  startTime: Date;
  lastActivity: Date;
}

interface ConversionPrediction {
  riskScore: number; // 0-100, donde 100 = alta probabilidad de abandono
  recommendedAction: 'immediate_followup' | 'incentive' | 'simplify_flow' | 'none';
  timeToAbandon: number; // segundos estimados
  confidence: number; // 0-1
}

interface OptimizationSuggestion {
  type: 'message' | 'ui' | 'timing' | 'incentive';
  priority: 'high' | 'medium' | 'low';
  description: string;
  expectedImpact: number; // % de mejora esperada
  implementation: string;
}

// Hook principal para optimización de conversión
export const useConversionOptimization = (queueId: string) => {
  const queryClient = useQueryClient();
  const [currentSession, setCurrentSession] = useState<ConversionSession | null>(null);
  const [conversionEvents, setConversionEvents] = useState<ConversionEvent[]>([]);

  // Detectar información del dispositivo
  const deviceInfo = useMemo(() => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
    
    return {
      isMobile,
      userAgent: navigator.userAgent,
      screenSize: `${window.screen.width}x${window.screen.height}`,
    };
  }, []);

  // Obtener métricas de conversión actuales
  const {
    data: conversionMetrics,
    isLoading: isLoadingMetrics,
    refetch: refetchMetrics,
  } = useQuery({
    queryKey: ['conversion-metrics', queueId],
    queryFn: () => analyticsService.getConversionMetrics(queueId),
    enabled: !!queueId,
    staleTime: deviceInfo.isMobile ? 5 * 60 * 1000 : 2 * 60 * 1000, // Cache más largo en móviles
    refetchInterval: deviceInfo.isMobile ? 30000 : 15000, // Menos frecuente en móviles
  });

  // Obtener predicciones de abandono
  const {
    data: abandonmentPrediction,
    isLoading: isLoadingPrediction,
  } = useQuery({
    queryKey: ['abandonment-prediction', queueId, currentSession?.sessionId],
    queryFn: () => analyticsService.getAbandonmentPrediction(queueId, currentSession?.sessionId),
    enabled: !!queueId && !!currentSession,
    refetchInterval: 10000, // Actualizar predicción cada 10s
  });

  // Obtener sugerencias de optimización
  const {
    data: optimizationSuggestions,
    isLoading: isLoadingSuggestions,
  } = useQuery({
    queryKey: ['optimization-suggestions', queueId],
    queryFn: () => analyticsService.getOptimizationSuggestions(queueId),
    enabled: !!queueId,
    staleTime: 10 * 60 * 1000, // Cache por 10 minutos
  });

  // Mutation para enviar eventos de conversión
  const trackEventMutation = useMutation({
    mutationFn: (event: ConversionEvent) => analyticsService.trackConversionEvent(event),
    onSuccess: () => {
      // Invalidar métricas para actualizar
      queryClient.invalidateQueries({ queryKey: ['conversion-metrics', queueId] });
    },
  });

  // Inicializar sesión de conversión
  const initializeSession = useCallback(() => {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const session: ConversionSession = {
      sessionId,
      queueId,
      steps: [],
      deviceInfo,
      startTime: new Date(),
      lastActivity: new Date(),
    };

    setCurrentSession(session);
    
    // Track session start
    trackEvent('session_start', {
      sessionId,
      deviceType: deviceInfo.isMobile ? 'mobile' : 'desktop',
    });

    return session;
  }, [queueId, deviceInfo]);

  // Trackear evento de conversión
  const trackEvent = useCallback((
    eventType: string,
    metadata?: Record<string, any>
  ) => {
    const event: ConversionEvent = {
      queueId,
      sessionId: currentSession?.sessionId || 'unknown',
      eventType,
      timestamp: new Date(),
      metadata: {
        ...metadata,
        deviceInfo,
        url: window.location.href,
      },
    };

    // Agregar a eventos locales
    setConversionEvents(prev => [...prev, event]);

    // Enviar al servidor
    trackEventMutation.mutate(event);

    // Actualizar sesión actual
    if (currentSession) {
      const step: ConversionStep = {
        step: eventType as any,
        timestamp: new Date(),
        metadata,
      };

      setCurrentSession(prev => prev ? {
        ...prev,
        steps: [...prev.steps, step],
        lastActivity: new Date(),
      } : null);
    }
  }, [currentSession, queueId, deviceInfo, trackEventMutation]);

  // Calcular métricas de la sesión actual
  const sessionMetrics = useMemo(() => {
    if (!currentSession) return null;

    const { steps, startTime } = currentSession;
    const currentTime = new Date();
    const sessionDuration = (currentTime.getTime() - startTime.getTime()) / 1000;

    const completedSteps = steps.length;
    const lastStep = steps[steps.length - 1];
    
    // Calcular tiempo entre pasos
    const stepTimes = steps.map((step, index) => {
      const prevTime = index === 0 ? startTime : steps[index - 1].timestamp;
      return (step.timestamp.getTime() - prevTime.getTime()) / 1000;
    });

    return {
      sessionDuration,
      completedSteps,
      lastStep: lastStep?.step,
      averageStepTime: stepTimes.length > 0 ? stepTimes.reduce((a, b) => a + b, 0) / stepTimes.length : 0,
      stepTimes,
    };
  }, [currentSession]);

  // Detectar riesgo de abandono
  const abandonmentRisk = useMemo(() => {
    if (!sessionMetrics || !conversionMetrics) return null;

    const { sessionDuration, completedSteps, averageStepTime } = sessionMetrics;
    const { averageCompletionTime, stepCompletionRates } = conversionMetrics;

    // Factores de riesgo
    const timeRisk = sessionDuration > averageCompletionTime * 1.5 ? 30 : 0;
    const stepRisk = completedSteps < 2 ? 25 : 0;
    const paceRisk = averageStepTime > 30 ? 20 : 0; // Más de 30s por paso
    const deviceRisk = deviceInfo.isMobile ? 15 : 0; // Móviles tienen mayor abandono

    const totalRisk = Math.min(timeRisk + stepRisk + paceRisk + deviceRisk, 100);

    let recommendedAction: ConversionPrediction['recommendedAction'] = 'none';
    
    if (totalRisk > 70) {
      recommendedAction = 'immediate_followup';
    } else if (totalRisk > 50) {
      recommendedAction = 'incentive';
    } else if (totalRisk > 30) {
      recommendedAction = 'simplify_flow';
    }

    return {
      riskScore: totalRisk,
      recommendedAction,
      timeToAbandon: Math.max(60 - sessionDuration, 0),
      confidence: 0.75,
    };
  }, [sessionMetrics, conversionMetrics, deviceInfo]);

  // Obtener mensaje optimizado basado en contexto
  const getOptimizedMessage = useCallback((context: 'initial' | 'followup' | 'incentive') => {
    const hour = new Date().getHours();
    const isBusinessHours = hour >= 9 && hour <= 18;
    const isMobile = deviceInfo.isMobile;

    const messages = {
      initial: {
        mobile: {
          business: "¡Hola! 👋 Únete a nuestra fila virtual y ahorra tiempo",
          afterHours: "¡Hola! 🌙 Reserva tu lugar para mañana"
        },
        desktop: {
          business: "¡Bienvenido! Únete a nuestra fila virtual y evita esperas",
          afterHours: "¡Bienvenido! Programa tu visita para el horario de atención"
        }
      },
      followup: {
        mobile: {
          business: "⏰ ¡Solo te tomará 30 segundos completar tu registro!",
          afterHours: "🌟 ¡Asegura tu lugar para mañana en solo 30 segundos!"
        },
        desktop: {
          business: "¿Necesitas ayuda? Completa tu registro en unos simples pasos",
          afterHours: "¿Prefieres visitarnos mañana? Reserva tu lugar ahora"
        }
      },
      incentive: {
        mobile: {
          business: "🎁 ¡Usuarios de fila virtual obtienen atención prioritaria!",
          afterHours: "✨ ¡Reserva ahora y obtén descuento especial!"
        },
        desktop: {
          business: "💡 Tip: Los usuarios de fila virtual son atendidos más rápido",
          afterHours: "🎯 Reserva tu lugar y obtén beneficios exclusivos"
        }
      }
    };

    const deviceType = isMobile ? 'mobile' : 'desktop';
    const timeContext = isBusinessHours ? 'business' : 'afterHours';
    
    return messages[context][deviceType][timeContext];
  }, [deviceInfo]);

  // Aplicar optimización automática
  const applyOptimization = useCallback(async (suggestion: OptimizationSuggestion) => {
    try {
      await analyticsService.applyOptimization(queueId, suggestion);
      message.success(`Optimización aplicada: ${suggestion.description}`);
      
      // Refetch métricas
      refetchMetrics();
      
      // Track optimización aplicada
      trackEvent('optimization_applied', {
        type: suggestion.type,
        priority: suggestion.priority,
        expectedImpact: suggestion.expectedImpact,
      });
    } catch (error) {
      message.error('Error al aplicar optimización');
    }
  }, [queueId, refetchMetrics, trackEvent]);

  // Inicializar sesión al montar el hook
  useEffect(() => {
    if (queueId && !currentSession) {
      initializeSession();
    }
  }, [queueId, currentSession, initializeSession]);

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      if (currentSession) {
        trackEvent('session_end', {
          sessionDuration: sessionMetrics?.sessionDuration,
          completedSteps: sessionMetrics?.completedSteps,
        });
      }
    };
  }, []);

  return {
    // Datos
    conversionMetrics,
    abandonmentPrediction: abandonmentPrediction || abandonmentRisk,
    optimizationSuggestions,
    currentSession,
    sessionMetrics,
    conversionEvents,
    
    // Estados de carga
    isLoadingMetrics,
    isLoadingPrediction,
    isLoadingSuggestions,
    
    // Funciones
    trackEvent,
    initializeSession,
    getOptimizedMessage,
    applyOptimization,
    refetchMetrics,
    
    // Utilidades
    deviceInfo,
    abandonmentRisk,
  };
};

// Hook específico para tracking de eventos QR
export const useQRConversionTracking = (queueId: string) => {
  const { trackEvent, getOptimizedMessage, abandonmentRisk } = useConversionOptimization(queueId);

  const trackQRScan = useCallback(() => {
    trackEvent('qr_scan', {
      scanTime: new Date().toISOString(),
      referrer: document.referrer,
    });
  }, [trackEvent]);

  const trackPageView = useCallback((page: string) => {
    trackEvent('page_view', {
      page,
      loadTime: performance.now(),
    });
  }, [trackEvent]);

  const trackFormStart = useCallback((formType: string) => {
    trackEvent('form_start', {
      formType,
      timestamp: new Date().toISOString(),
    });
  }, [trackEvent]);

  const trackFormComplete = useCallback((formType: string, formData?: any) => {
    trackEvent('form_complete', {
      formType,
      formData,
      completionTime: new Date().toISOString(),
    });
  }, [trackEvent]);

  const trackWhatsAppRedirect = useCallback(() => {
    trackEvent('whatsapp_redirect', {
      redirectTime: new Date().toISOString(),
      userAgent: navigator.userAgent,
    });
  }, [trackEvent]);

  return {
    trackQRScan,
    trackPageView,
    trackFormStart,
    trackFormComplete,
    trackWhatsAppRedirect,
    getOptimizedMessage,
    abandonmentRisk,
  };
};

export default useConversionOptimization;