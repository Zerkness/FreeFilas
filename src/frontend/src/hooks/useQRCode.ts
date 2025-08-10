import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { qrService } from '../services/qrService';
import type { QRResponse, QRCustomizationRequest, QRDisplayProps } from '../types/qr.types';
import { generateQRCode, downloadQRCode } from '../utils/qrUtils';

export const useQRCode = (queueId: string) => {
  const queryClient = useQueryClient();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch QR code data
  const {
    data: qrData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['qr-code', queueId],
    queryFn: () => qrService.getQRCode(queueId),
    enabled: !!queueId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });

  // Generate QR code image
  const generateQRImage = useCallback(async (
    content: string,
    options: QRDisplayProps = {}
  ) => {
    setIsGenerating(true);
    try {
      const dataUrl = await generateQRCode(content, options);
      setQrDataUrl(dataUrl);
      return dataUrl;
    } catch (error) {
      console.error('Error generating QR code:', error);
      message.error('Error al generar el código QR');
      throw error;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Update QR customization
  const updateCustomizationMutation = useMutation({
    mutationFn: (customization: QRCustomizationRequest) =>
      qrService.updateQRCustomization(queueId, customization),
    onSuccess: (data) => {
      queryClient.setQueryData(['qr-code', queueId], data);
      message.success('Personalización actualizada correctamente');
    },
    onError: (error) => {
      console.error('Error updating QR customization:', error);
      message.error('Error al actualizar la personalización');
    },
  });

  // Regenerate QR token
  const regenerateTokenMutation = useMutation({
    mutationFn: () => qrService.regenerateQRToken(queueId),
    onSuccess: (data) => {
      queryClient.setQueryData(['qr-code', queueId], data);
      message.success('Token regenerado correctamente');
    },
    onError: (error) => {
      console.error('Error regenerating QR token:', error);
      message.error('Error al regenerar el token');
    },
  });

  // Download QR code
  const downloadQR = useCallback(async (
    filename: string = 'qr-code',
    format: 'png' | 'pdf' | 'svg' = 'png',
    element?: HTMLElement
  ) => {
    try {
      if (element) {
        await downloadQRCode(element, filename, format);
      } else if (qrDataUrl) {
        // Create a temporary element with the QR code
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = `<img src="${qrDataUrl}" alt="QR Code" />`;
        await downloadQRCode(tempDiv, filename, format);
      } else {
        throw new Error('No QR code available to download');
      }
      message.success('Código QR descargado correctamente');
    } catch (error) {
      console.error('Error downloading QR code:', error);
      message.error('Error al descargar el código QR');
    }
  }, [qrDataUrl]);

  // Track QR scan
  const trackScan = useCallback(async (metadata?: Record<string, any>) => {
    try {
      await qrService.trackQRScan(queueId, metadata);
    } catch (error) {
      console.error('Error tracking QR scan:', error);
    }
  }, [queueId]);

  // Generate QR code when data is available
  useEffect(() => {
    if (qrData?.qrContent) {
      generateQRImage(qrData.qrContent, qrData.customization);
    }
  }, [qrData, generateQRImage]);

  return {
    // Data
    qrData,
    qrDataUrl,
    
    // Loading states
    isLoading,
    isGenerating,
    isUpdating: updateCustomizationMutation.isPending,
    isRegenerating: regenerateTokenMutation.isPending,
    
    // Error states
    error,
    
    // Actions
    generateQRImage,
    updateCustomization: updateCustomizationMutation.mutate,
    regenerateToken: regenerateTokenMutation.mutate,
    downloadQR,
    trackScan,
    refetch,
    
    // Utilities
    getWhatsAppUrl: () => qrData?.whatsappUrl || '',
    getQRToken: () => qrData?.qrToken || '',
    getQueueUrl: () => qrData?.queueUrl || '',
  };
};

export const useQRValidation = () => {
  const [isValidating, setIsValidating] = useState(false);

  const validateToken = useCallback(async (token: string) => {
    setIsValidating(true);
    try {
      const result = await qrService.validateToken(token);
      return result;
    } catch (error) {
      console.error('Error validating token:', error);
      return { valid: false };
    } finally {
      setIsValidating(false);
    }
  }, []);

  return {
    validateToken,
    isValidating,
  };
};

export const useQRJoin = () => {
  const [isJoining, setIsJoining] = useState(false);

  const joinByToken = useCallback(async (
    token: string,
    customerData: {
      name: string;
      phoneNumber: string;
      email?: string;
    }
  ) => {
    setIsJoining(true);
    try {
      const result = await qrService.joinQueueByToken(token, customerData);
      message.success('Te has unido a la fila correctamente');
      return result;
    } catch (error) {
      console.error('Error joining queue:', error);
      message.error('Error al unirse a la fila');
      throw error;
    } finally {
      setIsJoining(false);
    }
  }, []);

  const getQueueInfo = useCallback(async (token: string) => {
    try {
      const result = await qrService.getQueueByToken(token);
      return result;
    } catch (error) {
      console.error('Error fetching queue info:', error);
      throw error;
    }
  }, []);

  return {
    joinByToken,
    getQueueInfo,
    isJoining,
  };
};

export const useQRStats = (queueId: string, period: 'day' | 'week' | 'month' = 'day') => {
  const {
    data: stats,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['qr-stats', queueId, period],
    queryFn: () => qrService.getQRStats(queueId, period),
    enabled: !!queueId,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  return {
    stats,
    isLoading,
    error,
    refetch,
  };
};

export const useQRImage = () => {
  const [isDownloading, setIsDownloading] = useState(false);

  const getQRImage = useCallback(async (
    queueId: string,
    options: {
      size?: number;
      format?: 'png' | 'svg';
      color?: string;
      backgroundColor?: string;
    } = {}
  ) => {
    try {
      const blob = await qrService.getQRImage(queueId, options);
      return blob;
    } catch (error) {
      console.error('Error fetching QR image:', error);
      message.error('Error al obtener la imagen del QR');
      throw error;
    }
  }, []);

  const downloadQRImage = useCallback(async (
    queueId: string,
    filename: string = 'qr-code',
    options: {
      size?: number;
      format?: 'png' | 'svg';
      color?: string;
      backgroundColor?: string;
    } = {}
  ) => {
    setIsDownloading(true);
    try {
      const blob = await getQRImage(queueId, options);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.${options.format || 'png'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      message.success('Imagen descargada correctamente');
    } catch (error) {
      console.error('Error downloading QR image:', error);
      message.error('Error al descargar la imagen');
    } finally {
      setIsDownloading(false);
    }
  }, [getQRImage]);

  return {
    getQRImage,
    downloadQRImage,
    isDownloading,
  };
};

export default useQRCode;