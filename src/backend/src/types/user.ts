export interface User {
  id: string;
  email: string;
  businessName: string;
  phoneNumber: string;
  whatsappNumber: string;
  plan: 'free' | 'pro' | 'business' | 'enterprise';
  settings: BusinessSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface BusinessSettings {
  autoAccept: boolean;
  maxQueueSize: number;
  estimatedWaitTime: number;
  notifications: NotificationSettings;
}

export interface NotificationSettings {
  whatsapp: boolean;
  email: boolean;
  sms: boolean;
  webhook?: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  businessName: string;
  phoneNumber: string;
  whatsappNumber: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface AuthResponse {
  user: Omit<User, 'password'>;
  accessToken: string;
  refreshToken: string;
}
