import { Request, Response } from 'express';
import { z } from 'zod';
import QRService from '../services/qrService';
import { logger } from '../utils/logger';
import { ApiResponse } from '../types/api';

// Schemas de validación
const generateQRSchema = z.object({
  businessId: z.string().uuid('ID de negocio inválido'),
  queueId: z.string().uuid('ID de fila inválido').optional(),
  customMessage: z.string().max(500, 'Mensaje muy largo').optional(),
  expiresIn: z.number().min(5).max(1440).optional() // 5 minutos a 24 horas
});

const qrIdSchema = z.object({
  qrId: z.string().uuid('ID de QR inválido')
});

export class QRController {
  /**
   * POST /api/qr/generate
   * Genera un nuevo código QR
   */
  static async generateQR(req: Request, res: Response): Promise<void> {
    try {
      const validatedData = generateQRSchema.parse(req.body);
      
      // Verificar que el usuario tiene acceso al negocio
      if (req.user?.userId !== validatedData.businessId) {
        res.status(403).json({
          success: false,
          message: 'No tienes permisos para generar QR para este negocio'
        } as ApiResponse<null>);
        return;
      }

      const qrData = await QRService.generateQR(validatedData);
      const qrImageUrl = await QRService.generateQRImage(qrData.qrId);

      const response: ApiResponse<{
        qrId: string;
        qrCodeUrl: string;
        deepLinkUrl: string;
        whatsappUrl: string;
        expiresAt: Date;
      }> = {
        success: true,
        message: 'Código QR generado exitosamente',
        data: {
          qrId: qrData.qrId,
          qrCodeUrl: qrImageUrl,
          deepLinkUrl: qrData.deepLinkUrl,
          whatsappUrl: qrData.whatsappUrl,
          expiresAt: qrData.expiresAt
        }
      };

      res.status(201).json(response);
      
      logger.info('QR generated via API', {
        qrId: qrData.qrId,
        businessId: validatedData.businessId,
        userId: req.user?.userId
      });
    } catch (error) {
      logger.error('Error in generateQR controller', { error, body: req.body });
      
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          message: 'Datos de entrada inválidos',
          errors: error.errors
        } as ApiResponse<null>);
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      } as ApiResponse<null>);
    }
  }

  /**
   * GET /api/qr/:qrId/redirect
   * Redirige desde QR a WhatsApp
   */
  static async redirectToWhatsApp(req: Request, res: Response): Promise<void> {
    try {
      const { qrId } = qrIdSchema.parse(req.params);
      
      const whatsappUrl = await QRService.handleQRRedirect(qrId);
      
      // Redirección 302 a WhatsApp
      res.redirect(302, whatsappUrl);
      
      logger.info('QR redirect successful', {
        qrId,
        userAgent: req.get('User-Agent'),
        ip: req.ip
      });
    } catch (error) {
      logger.error('Error in QR redirect', { error, params: req.params });
      
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          message: 'ID de QR inválido'
        } as ApiResponse<null>);
        return;
      }

      // Página de error amigable para usuarios finales
      const errorMessage = error instanceof Error ? error.message : 'QR code no válido';
      
      res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Error - FreeFilas</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .error { color: #e74c3c; }
            .container { max-width: 400px; margin: 0 auto; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🚫 Error</h1>
            <p class="error">${errorMessage}</p>
            <p>El código QR puede haber expirado o ser inválido.</p>
            <p>Por favor, solicita un nuevo código QR al negocio.</p>
          </div>
        </body>
        </html>
      `);
    }
  }

  /**
   * GET /api/qr/:qrId/analytics
   * Obtiene analytics de un código QR
   */
  static async getQRAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { qrId } = qrIdSchema.parse(req.params);
      
      const analytics = await QRService.getQRAnalytics(qrId);
      
      if (!analytics) {
        res.status(404).json({
          success: false,
          message: 'Analytics no encontrados para este QR'
        } as ApiResponse<null>);
        return;
      }

      const response: ApiResponse<{
        qrId: string;
        scans: number;
        conversions: number;
        conversionRate: number;
        lastScanned?: Date;
        createdAt: Date;
      }> = {
        success: true,
        message: 'Analytics obtenidos exitosamente',
        data: {
          qrId: analytics.qrId,
          scans: analytics.scans,
          conversions: analytics.conversions,
          conversionRate: Math.round(analytics.conversionRate * 100) / 100, // 2 decimales
          lastScanned: analytics.lastScanned,
          createdAt: analytics.createdAt
        }
      };

      res.status(200).json(response);
      
      logger.info('QR analytics retrieved', {
        qrId,
        scans: analytics.scans,
        conversions: analytics.conversions,
        userId: req.user?.userId
      });
    } catch (error) {
      logger.error('Error in getQRAnalytics controller', { error, params: req.params });
      
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          message: 'ID de QR inválido'
        } as ApiResponse<null>);
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      } as ApiResponse<null>);
    }
  }

  /**
   * GET /api/qr/:qrId/image
   * Obtiene la imagen del código QR
   */
  static async getQRImage(req: Request, res: Response): Promise<void> {
    try {
      const { qrId } = qrIdSchema.parse(req.params);
      
      const qrImageUrl = await QRService.generateQRImage(qrId);
      
      // Extraer los datos base64 de la Data URL
      const base64Data = qrImageUrl.replace(/^data:image\/png;base64,/, '');
      const imageBuffer = Buffer.from(base64Data, 'base64');
      
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', imageBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=300'); // Cache por 5 minutos
      
      res.send(imageBuffer);
      
      logger.info('QR image served', { qrId });
    } catch (error) {
      logger.error('Error serving QR image', { error, params: req.params });
      
      res.status(404).json({
        success: false,
        message: 'Imagen QR no encontrada o expirada'
      } as ApiResponse<null>);
    }
  }

  /**
   * POST /api/qr/:qrId/conversion
   * Registra una conversión (uso interno)
   */
  static async recordConversion(req: Request, res: Response): Promise<void> {
    try {
      const { qrId } = qrIdSchema.parse(req.params);
      
      await QRService.recordConversion(qrId);
      
      res.status(200).json({
        success: true,
        message: 'Conversión registrada'
      } as ApiResponse<null>);
      
      logger.info('QR conversion recorded via API', { qrId });
    } catch (error) {
      logger.error('Error recording conversion', { error, params: req.params });
      
      res.status(500).json({
        success: false,
        message: 'Error registrando conversión'
      } as ApiResponse<null>);
    }
  }
}