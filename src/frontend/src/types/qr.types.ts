export interface QRDisplayProps {
  queueId: string;
  businessName: string;
  customMessage?: string;
  size?: 'small' | 'medium' | 'large';
  downloadable?: boolean;
  printable?: boolean;
}

export interface QRCustomizationOptions {
  message: string;
  logoUrl?: string;
  primaryColor: string;
  backgroundColor: string;
  template: 'restaurant' | 'retail' | 'service' | 'custom';
}

export interface MessageTemplate {
  id: string;
  name: string;
  message: string;
  businessType: string;
  variables: string[]; // e.g., ['businessName', 'queueName']
}

export interface QRResponse {
  queueId: string;
  token: string;
  qrUrl: string;
  whatsappUrl: string;
  expiresAt: Date;
}

export interface QRCustomizationRequest {
  message: string;
  logoUrl?: string;
  primaryColor: string;
  backgroundColor: string;
}

export interface QRGenerationOptions {
  size: number;
  margin: number;
  color: {
    dark: string;
    light: string;
  };
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  type: 'image/png' | 'image/jpeg' | 'image/webp';
  quality: number;
}

export interface QRDownloadOptions {
  format: 'png' | 'svg' | 'pdf';
  size: 'small' | 'medium' | 'large';
  includeText: boolean;
  filename?: string;
}

export type QRSize = 'small' | 'medium' | 'large';

export const QR_SIZES = {
  small: 128,
  medium: 256,
  large: 512,
} as const;

export const DEFAULT_QR_OPTIONS: QRGenerationOptions = {
  size: 256,
  margin: 4,
  color: {
    dark: '#000000',
    light: '#FFFFFF',
  },
  errorCorrectionLevel: 'M',
  type: 'image/png',
  quality: 0.92,
};