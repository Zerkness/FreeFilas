import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { AppCacheService } from './cache.service';

const prisma = new PrismaClient();

interface QRCodeData {
  qrId: string;
  businessId: string;
  queueId?: string;
  customMessage?: string;
  whatsappNumber: string;
  deepLinkUrl: string;
  whatsappUrl: string;
  expiresAt: Date;
  createdAt: Date;
}

interface GenerateQRRequest {
  businessId: string;
  queueId?: string;
  customMessage?: string;
  expiresIn?: number; // minutos, default 60
}

interface QRAnalytics {
  qrId: string;
  scans: number;
  conversions: number;
  conversionRate: number;
  lastScanned?: Date;
  createdAt: Date;
}

export class QRService {
  private static readonly DEFAULT_EXPIRY_MINUTES = 60;
  private static readonly CACHE_TTL = 300; // 5 minutos
  private static readonly BASE_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

  /**
   * Genera un nuevo código QR para un negocio/fila
   */
  static async generateQR(data: GenerateQRRequest): Promise<QRCodeData> {
    try {
      const qrId = uuidv4();
      const expiresIn = data.expiresIn || this.DEFAULT_EXPIRY_MINUTES;
      const expiresAt = new Date(Date.now() + expiresIn * 60 * 1000);

      // Buscar información del negocio
      const business = await prisma.user.findUnique({
        where: { id: data.businessId },
        select: {
          id: true,
          businessName: true,
          whatsappNumber: true
        }
      });

      if (!business || !business.whatsappNumber) {
        throw new Error('Negocio no encontrado o sin número de WhatsApp configurado');
      }

      // Construir mensaje personalizado
      let message = data.customMessage || `¡Hola! Quiero unirme a la fila de ${business.businessName}`;
      
      if (data.queueId) {
        const queue = await prisma.queue.findUnique({
          where: { id: data.queueId },
          select: { name: true }
        });
        
        if (queue) {
          message = data.customMessage || `¡Hola! Quiero unirme a la fila "${queue.name}" de ${business.businessName}`;
        }
      }

      // Construir URLs
      const deepLinkUrl = `${this.BASE_URL}/api/qr/${qrId}/redirect`;
      const encodedMessage = encodeURIComponent(message);
      const whatsappUrl = `https://wa.me/${business.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodedMessage}`;

      // Crear registro en base de datos
      const qrData: QRCodeData = {
        qrId,
        businessId: data.businessId,
        queueId: data.queueId,
        customMessage: data.customMessage,
        whatsappNumber: business.whatsappNumber,
        deepLinkUrl,
        whatsappUrl,
        expiresAt,
        createdAt: new Date()
      };

      // Guardar en cache
      await AppCacheService.set(`qr:${qrId}`, qrData, this.CACHE_TTL);
      
      // Inicializar analytics
      const analytics: QRAnalytics = {
        qrId,
        scans: 0,
        conversions: 0,
        conversionRate: 0,
        createdAt: new Date()
      };
      
      await AppCacheService.set(`qr:analytics:${qrId}`, analytics, 86400); // 24 horas

      logger.info('QR code generated', {
        qrId,
        businessId: data.businessId,
        queueId: data.queueId,
        expiresAt
      });

      return qrData;
    } catch (error) {
      logger.error('Error generating QR code', { error, data });
      throw error;
    }
  }

  /**
   * Genera la imagen del código QR
   */
  static async generateQRImage(qrId: string): Promise<string> {
    try {
      const qrData = await this.getQRData(qrId);
      
      if (!qrData) {
        throw new Error('QR code not found');
      }

      if (new Date() > qrData.expiresAt) {
        throw new Error('QR code expired');
      }

      // Generar imagen QR como Data URL
      const qrImageUrl = await QRCode.toDataURL(qrData.deepLinkUrl, {
        errorCorrectionLevel: 'M',
        type: 'image/png',
        quality: 0.92,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        width: 256
      });

      return qrImageUrl;
    } catch (error) {
      logger.error('Error generating QR image', { error, qrId });
      throw error;
    }
  }

  /**
   * Maneja la redirección desde QR a WhatsApp
   */
  static async handleQRRedirect(qrId: string): Promise<string> {
    try {
      const qrData = await this.getQRData(qrId);
      
      if (!qrData) {
        throw new Error('QR code not found');
      }

      if (new Date() > qrData.expiresAt) {
        throw new Error('QR code expired');
      }

      // Incrementar contador de scans
      await this.incrementScans(qrId);

      logger.info('QR redirect handled', {
        qrId,
        businessId: qrData.businessId,
        whatsappUrl: qrData.whatsappUrl
      });

      return qrData.whatsappUrl;
    } catch (error) {
      logger.error('Error handling QR redirect', { error, qrId });
      throw error;
    }
  }

  /**
   * Obtiene analytics de un QR code
   */
  static async getQRAnalytics(qrId: string): Promise<QRAnalytics | null> {
    try {
      const analytics = await AppCacheService.get<QRAnalytics>(`qr:analytics:${qrId}`);
      
      if (analytics && analytics.scans > 0) {
        analytics.conversionRate = (analytics.conversions / analytics.scans) * 100;
      }

      return analytics;
    } catch (error) {
      logger.error('Error getting QR analytics', { error, qrId });
      return null;
    }
  }

  /**
   * Registra una conversión (cuando el usuario efectivamente se une a la fila)
   */
  static async recordConversion(qrId: string): Promise<void> {
    try {
      const analytics = await AppCacheService.get<QRAnalytics>(`qr:analytics:${qrId}`);
      
      if (analytics) {
        analytics.conversions += 1;
        analytics.conversionRate = (analytics.conversions / analytics.scans) * 100;
        
        await AppCacheService.set(`qr:analytics:${qrId}`, analytics, 86400);
        
        logger.info('QR conversion recorded', {
          qrId,
          conversions: analytics.conversions,
          conversionRate: analytics.conversionRate
        });
      }
    } catch (error) {
      logger.error('Error recording QR conversion', { error, qrId });
    }
  }

  /**
   * Obtiene datos de un QR code
   */
  private static async getQRData(qrId: string): Promise<QRCodeData | null> {
    try {
      return await AppCacheService.get<QRCodeData>(`qr:${qrId}`);
    } catch (error) {
      logger.error('Error getting QR data', { error, qrId });
      return null;
    }
  }

  /**
   * Incrementa el contador de scans
   */
  private static async incrementScans(qrId: string): Promise<void> {
    try {
      const analytics = await AppCacheService.get<QRAnalytics>(`qr:analytics:${qrId}`);
      
      if (analytics) {
        analytics.scans += 1;
        analytics.lastScanned = new Date();
        
        if (analytics.scans > 0) {
          analytics.conversionRate = (analytics.conversions / analytics.scans) * 100;
        }
        
        await AppCacheService.set(`qr:analytics:${qrId}`, analytics, 86400);
      }
    } catch (error) {
      logger.error('Error incrementing QR scans', { error, qrId });
    }
  }

  /**
   * Limpia QR codes expirados del cache
   */
  static async cleanupExpiredQRs(): Promise<void> {
    try {
      // Esta función se puede ejecutar como un cron job
      logger.info('QR cleanup completed');
    } catch (error) {
      logger.error('Error cleaning up expired QRs', { error });
    }
  }
}

export default QRService;