import QRCode from 'qrcode';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { QRGenerationOptions, QRDownloadOptions } from '../types/qr.types';
import { QR_SIZES, DEFAULT_QR_OPTIONS } from '../types/qr.types';
import { generateWhatsAppUrl, DEFAULT_WHATSAPP_PHONE } from '../data/messageTemplates';

/**
 * Generate QR code data URL
 */
export const generateQRCode = async (
  text: string,
  options: Partial<QRGenerationOptions> = {}
): Promise<string> => {
  const qrOptions = { ...DEFAULT_QR_OPTIONS, ...options };
  
  try {
    const dataUrl = await QRCode.toDataURL(text, {
      width: qrOptions.size,
      margin: qrOptions.margin,
      color: qrOptions.color,
      errorCorrectionLevel: qrOptions.errorCorrectionLevel,
      type: qrOptions.type,
      quality: qrOptions.quality,
    });
    
    return dataUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
};

/**
 * Generate WhatsApp QR code
 */
export const generateWhatsAppQR = async (
  queueToken: string,
  businessName: string,
  customMessage?: string,
  options: Partial<QRGenerationOptions> = {}
): Promise<string> => {
  const message = customMessage || `Hola! Quiero unirme a la fila de ${businessName}. Token: ${queueToken}`;
  const whatsappUrl = generateWhatsAppUrl(DEFAULT_WHATSAPP_PHONE, message);
  
  return generateQRCode(whatsappUrl, options);
};

/**
 * Download QR code as image
 */
export const downloadQRAsImage = async (
  qrDataUrl: string,
  options: QRDownloadOptions
): Promise<void> => {
  const { format, size, filename = 'qr-code' } = options;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Canvas context not available');
  }
  
  const img = new Image();
  const qrSize = QR_SIZES[size];
  
  return new Promise((resolve, reject) => {
    img.onload = () => {
      canvas.width = qrSize;
      canvas.height = qrSize;
      
      // Draw QR code
      ctx.drawImage(img, 0, 0, qrSize, qrSize);
      
      // Convert to blob and download
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to create blob'));
          return;
        }
        
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        resolve();
      }, `image/${format}`);
    };
    
    img.onerror = () => reject(new Error('Failed to load QR image'));
    img.src = qrDataUrl;
  });
};

/**
 * Download QR code as PDF
 */
export const downloadQRAsPDF = async (
  qrDataUrl: string,
  options: QRDownloadOptions,
  businessName: string,
  queueToken: string
): Promise<void> => {
  const { size, filename = 'qr-code', includeText } = options;
  const qrSize = QR_SIZES[size];
  
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  
  // Calculate positioning
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const qrSizeMM = qrSize * 0.264583; // Convert px to mm
  const x = (pageWidth - qrSizeMM) / 2;
  const y = 40;
  
  // Add title
  pdf.setFontSize(20);
  pdf.text('Código QR - Fila Virtual', pageWidth / 2, 20, { align: 'center' });
  
  // Add business name
  pdf.setFontSize(16);
  pdf.text(businessName, pageWidth / 2, 30, { align: 'center' });
  
  // Add QR code
  pdf.addImage(qrDataUrl, 'PNG', x, y, qrSizeMM, qrSizeMM);
  
  if (includeText) {
    // Add instructions
    const instructionsY = y + qrSizeMM + 20;
    pdf.setFontSize(12);
    pdf.text('Instrucciones:', 20, instructionsY);
    pdf.setFontSize(10);
    pdf.text('1. Escanea este código QR con tu teléfono', 20, instructionsY + 10);
    pdf.text('2. Se abrirá WhatsApp automáticamente', 20, instructionsY + 20);
    pdf.text('3. Envía el mensaje para unirte a la fila', 20, instructionsY + 30);
    
    // Add token
    pdf.setFontSize(8);
    pdf.text(`Token: ${queueToken}`, 20, instructionsY + 50);
  }
  
  // Save PDF
  pdf.save(`${filename}.pdf`);
};

/**
 * Download QR code as SVG
 */
export const downloadQRAsSVG = async (
  text: string,
  options: QRDownloadOptions
): Promise<void> => {
  const { size, filename = 'qr-code' } = options;
  const qrSize = QR_SIZES[size];
  
  try {
    const svgString = await QRCode.toString(text, {
      type: 'svg',
      width: qrSize,
      margin: 4,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });
    
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error generating SVG QR code:', error);
    throw new Error('Failed to generate SVG QR code');
  }
};

/**
 * Download QR code in various formats
 */
export const downloadQRCode = async (
  element: HTMLElement,
  filename: string = 'qr-code',
  format: 'png' | 'jpeg' | 'pdf' | 'svg' = 'png'
): Promise<void> => {
  if (format === 'pdf' || format === 'svg') {
    // For PDF and SVG, we need the QR data URL
    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
    });
    const dataUrl = canvas.toDataURL('image/png');
    
    if (format === 'pdf') {
      await downloadQRAsPDF(dataUrl, {
        format: 'pdf',
        size: 'medium',
        includeText: true,
        filename
      }, 'Negocio', 'TOKEN-123456');
    } else {
      // For SVG, we need to extract the QR content and regenerate
      // This is a simplified approach
      await downloadQRAsSVG('https://wa.me/1234567890', {
        format: 'svg',
        size: 'medium',
        includeText: false,
        filename
      });
    }
  } else {
    // For PNG/JPEG, use the existing capture function
    await captureElementAsImage(element, filename, format);
  }
};

/**
 * Capture element as image and download
 */
export const captureElementAsImage = async (
  element: HTMLElement,
  filename: string = 'qr-capture',
  format: 'png' | 'jpeg' = 'png'
): Promise<void> => {
  try {
    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2, // Higher quality
      useCORS: true,
    });
    
    canvas.toBlob((blob) => {
      if (!blob) {
        throw new Error('Failed to create blob from canvas');
      }
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, `image/${format}`);
  } catch (error) {
    console.error('Error capturing element:', error);
    throw new Error('Failed to capture element as image');
  }
};

/**
 * Validate QR code content
 */
export const validateQRContent = (content: string): boolean => {
  try {
    // Check if it's a valid URL
    new URL(content);
    return true;
  } catch {
    // If not a URL, check if it's a valid token format
    const tokenRegex = /^[A-Z0-9]{6}-[A-Z0-9]{6}$/;
    return tokenRegex.test(content);
  }
};

/**
 * Get QR code info from URL
 */
export const extractQRInfo = (qrContent: string): { type: 'whatsapp' | 'token' | 'unknown'; data: any } => {
  try {
    const url = new URL(qrContent);
    
    if (url.hostname === 'wa.me') {
      const phone = url.pathname.slice(1);
      const message = url.searchParams.get('text') || '';
      return {
        type: 'whatsapp',
        data: { phone, message }
      };
    }
    
    return {
      type: 'unknown',
      data: { url: qrContent }
    };
  } catch {
    // Check if it's a token
    const tokenRegex = /^[A-Z0-9]{6}-[A-Z0-9]{6}$/;
    if (tokenRegex.test(qrContent)) {
      return {
        type: 'token',
        data: { token: qrContent }
      };
    }
    
    return {
      type: 'unknown',
      data: { content: qrContent }
    };
  }
};