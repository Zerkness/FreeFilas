import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient, User } from '@prisma/client';
import { logger } from '../utils/logger';
import { EventEmitter } from 'events';

interface RegisterData {
  email: string;
  password: string;
  businessName: string;
  phoneNumber?: string;
  whatsappNumber?: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface TokenPayload {
  userId: string;
  email: string;
  businessId: string;
  role: string;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

interface UserProfile {
  id: string;
  email: string;
  businessName: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  emailVerified: boolean;
  whatsappVerified: boolean;
  createdAt: Date;
  plan: string;
}

class AuthService extends EventEmitter {
  private prisma: PrismaClient;
  private jwtSecret: string;
  private jwtRefreshSecret: string;
  private jwtExpiresIn: string;
  private jwtRefreshExpiresIn: string;

  constructor() {
    super();
    this.prisma = new PrismaClient();
    this.jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
    this.jwtRefreshSecret =
      process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';
    this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '24h';
    this.jwtRefreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
  }

  /**
   * Registrar nuevo usuario
   */
  async register(data: RegisterData): Promise<{
    user: UserProfile;
    tokens: AuthTokens;
  }> {
    try {
      // Verificar si el email ya existe
      const existingUser = await this.prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        throw new Error('El email ya está registrado');
      }

      // Verificar si el nombre del negocio ya existe
      const existingBusiness = await this.prisma.user.findFirst({
        where: { businessName: data.businessName },
      });

      if (existingBusiness) {
        throw new Error('El nombre del negocio ya está en uso');
      }

      // Hash de la contraseña
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(data.password, saltRounds);

      // Crear usuario con configuraciones por defecto
      const user = await this.prisma.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          businessName: data.businessName,
          phoneNumber: data.phoneNumber || '',
          whatsappNumber: data.whatsappNumber || data.email, // Usar email como fallback único
          settings: {
            notifications: {
              email: true,
              whatsapp: true,
              push: true,
            },
            business: {
              timezone: 'America/Mexico_City',
              currency: 'MXN',
              language: 'es',
            },
            queue: {
              defaultMaxSize: 50,
              defaultServiceTime: 15,
              autoAdvance: false,
              allowCustomerLeave: true,
            },
          },
        },
      });

      // Crear suscripción gratuita por defecto
      await this.prisma.subscription.create({
        data: {
          userId: user.id,
          plan: 'FREE',
          status: 'ACTIVE',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
          amount: 0,
          currency: 'CLP',
        },
      });

      // Generar tokens
      const tokens = await this.generateTokens(user);

      // Crear perfil de usuario
      const userProfile = this.createUserProfile(user);

      logger.info('User registered successfully', {
        userId: user.id,
        email: data.email,
        businessName: data.businessName,
      });

      // Emit event
      this.emit('userRegistered', {
        user: userProfile,
        tokens,
      });

      return {
        user: userProfile,
        tokens,
      };
    } catch (error) {
      logger.error('Failed to register user', {
        error: error instanceof Error ? error.message : String(error),
        email: data.email,
        businessName: data.businessName,
      });
      throw error;
    }
  }

  /**
   * Iniciar sesión
   */
  async login(data: LoginData): Promise<{
    user: UserProfile;
    tokens: AuthTokens;
  }> {
    try {
      // Buscar usuario por email
      const user = await this.prisma.user.findUnique({
        where: { email: data.email },
        include: {
          subscriptions: {
            select: {
              plan: true,
              status: true,
              currentPeriodEnd: true,
            },
          },
        },
      });

      if (!user) {
        throw new Error('Credenciales inválidas');
      }

      // Verificar contraseña
      const isPasswordValid = await bcrypt.compare(
        data.password,
        user.password
      );
      if (!isPasswordValid) {
        throw new Error('Credenciales inválidas');
      }

      // Verificar si la cuenta está activa
      if (!user.isActive) {
        throw new Error('Cuenta desactivada. Contacta al soporte');
      }

      // Actualizar último login
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          lastLoginAt: new Date(),
        },
      });

      // Generar tokens
      const tokens = await this.generateTokens(user);

      // Crear perfil de usuario
      const userProfile = this.createUserProfile(user);

      logger.info('User logged in successfully', {
        userId: user.id,
        email: data.email,
      });

      // Emit event
      this.emit('userLoggedIn', {
        user: userProfile,
        tokens,
      });

      return {
        user: userProfile,
        tokens,
      };
    } catch (error) {
      logger.error('Failed to login user', {
        error: error instanceof Error ? error.message : String(error),
        email: data.email,
      });
      throw error;
    }
  }

  /**
   * Refrescar token de acceso
   */
  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      // Verificar refresh token
      const decoded = jwt.verify(
        refreshToken,
        this.jwtRefreshSecret
      ) as TokenPayload;

      // Buscar usuario
      const user = await this.prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user || !user.isActive) {
        throw new Error('Usuario no válido');
      }

      // Generar nuevos tokens
      const tokens = await this.generateTokens(user);

      logger.info('Token refreshed successfully', {
        userId: user.id,
      });

      return tokens;
    } catch (error) {
      logger.error('Failed to refresh token', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw new Error('Token de refresco inválido');
    }
  }

  /**
   * Verificar token de acceso
   */
  async verifyToken(token: string): Promise<TokenPayload> {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as TokenPayload;

      // Verificar que el usuario aún existe y está activo
      const user = await this.prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user || !user.isActive) {
        throw new Error('Usuario no válido');
      }

      return decoded;
    } catch (error) {
      logger.error('Failed to verify token', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw new Error('Token inválido');
    }
  }

  /**
   * Obtener perfil de usuario
   */
  async getUserProfile(userId: string): Promise<UserProfile> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: {
          subscriptions: {
            select: {
              plan: true,
              status: true,
              currentPeriodEnd: true,
            },
          },
        },
      });

      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      return this.createUserProfile(user);
    } catch (error) {
      logger.error('Failed to get user profile', {
        error: error instanceof Error ? error.message : String(error),
        userId,
      });
      throw error;
    }
  }

  /**
   * Actualizar perfil de usuario
   */
  async updateProfile(
    userId: string,
    data: Partial<{
      businessName: string;
      ownerName: string;
      phoneNumber: string;
      whatsappNumber: string;
    }>
  ): Promise<UserProfile> {
    try {
      // Si se actualiza el nombre del negocio, verificar que no exista
      if (data.businessName) {
        const existingBusiness = await this.prisma.user.findFirst({
          where: {
            businessName: data.businessName,
            id: {
              not: userId,
            },
          },
        });

        if (existingBusiness) {
          throw new Error('El nombre del negocio ya está en uso');
        }
      }

      const user = await this.prisma.user.update({
        where: { id: userId },
        data,
        include: {
          subscriptions: {
            select: {
              plan: true,
              status: true,
              currentPeriodEnd: true,
            },
          },
        },
      });

      const userProfile = this.createUserProfile(user);

      logger.info('User profile updated', {
        userId,
        updatedFields: Object.keys(data),
      });

      // Emit event
      this.emit('profileUpdated', {
        userId,
        user: userProfile,
        updatedFields: Object.keys(data),
      });

      return userProfile;
    } catch (error) {
      logger.error('Failed to update user profile', {
        error: error instanceof Error ? error.message : String(error),
        userId,
      });
      throw error;
    }
  }

  /**
   * Cambiar contraseña
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    try {
      // Buscar usuario
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      // Verificar contraseña actual
      const isCurrentPasswordValid = await bcrypt.compare(
        currentPassword,
        user.password
      );
      if (!isCurrentPasswordValid) {
        throw new Error('Contraseña actual incorrecta');
      }

      // Hash de la nueva contraseña
      const saltRounds = 12;
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // Actualizar contraseña
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          password: hashedNewPassword,
        },
      });

      logger.info('Password changed successfully', {
        userId,
      });

      // Emit event
      this.emit('passwordChanged', {
        userId,
      });
    } catch (error) {
      logger.error('Failed to change password', {
        error: error instanceof Error ? error.message : String(error),
        userId,
      });
      throw error;
    }
  }

  /**
   * Solicitar restablecimiento de contraseña
   */
  async requestPasswordReset(email: string): Promise<void> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        // Por seguridad, no revelar si el email existe
        logger.info('Password reset requested for non-existent email', {
          email,
        });
        return;
      }

      // Generar token de restablecimiento
      const resetToken = this.generateResetToken();

      // TODO: Implementar almacenamiento de tokens de reset (Redis o tabla separada)
      logger.info('Password reset token generated', {
        userId: user.id,
        email,
        resetToken, // En producción, no loguear el token
      });

      // Emit event para enviar email
      this.emit('passwordResetRequested', {
        user: {
          id: user.id,
          email: user.email,
          businessName: user.businessName,
        },
        resetToken,
      });
    } catch (error) {
      logger.error('Failed to request password reset', {
        error: error instanceof Error ? error.message : String(error),
        email,
      });
      throw new Error('Error al solicitar restablecimiento de contraseña');
    }
  }

  /**
   * Restablecer contraseña
   */
  async resetPassword(resetToken: string, newPassword: string): Promise<void> {
    try {
      // TODO: Implementar validación de token desde almacenamiento externo (Redis)
      // Por ahora, simplemente rechazamos todos los tokens
      throw new Error(
        'Funcionalidad de reset de contraseña temporalmente deshabilitada'
      );

      // Código comentado hasta implementar almacenamiento de tokens:
      /*
      // Hash de la nueva contraseña
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

      // Actualizar contraseña
      await this.prisma.user.update({
        where: { id: userId }, // Necesitaríamos obtener userId del token
        data: {
          password: hashedPassword
        }
      });

      logger.info('Password reset successfully', {
        userId
      });

      // Emit event
      this.emit('passwordReset', {
        userId
      });
      */
    } catch (error) {
      logger.error('Failed to reset password', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Cerrar sesión (invalidar tokens)
   */
  async logout(userId: string): Promise<void> {
    try {
      logger.info('User logged out', {
        userId,
      });

      // Emit event
      this.emit('userLoggedOut', {
        userId,
      });
    } catch (error) {
      logger.error('Failed to logout user', {
        error: error instanceof Error ? error.message : String(error),
        userId,
      });
      throw error;
    }
  }

  /**
   * Generar tokens JWT
   */
  private async generateTokens(user: User): Promise<AuthTokens> {
    const payload = {
      userId: user.id,
      email: user.email,
      businessId: user.id, // En este caso, el usuario es el negocio
      role: 'BUSINESS_OWNER',
    };

    const accessToken = jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn,
    } as jwt.SignOptions);

    const refreshToken = jwt.sign(payload, this.jwtRefreshSecret, {
      expiresIn: this.jwtRefreshExpiresIn,
    } as jwt.SignOptions);

    // Calcular tiempo de expiración en segundos
    const expiresIn = this.parseExpirationTime(this.jwtExpiresIn);

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  /**
   * Crear perfil de usuario
   */
  private createUserProfile(user: any): UserProfile {
    return {
      id: user.id,
      email: user.email,
      businessName: user.businessName,
      phoneNumber: user.phoneNumber,
      whatsappNumber: user.whatsappNumber,
      emailVerified: user.emailVerified,
      whatsappVerified: user.whatsappVerified,
      createdAt: user.createdAt,
      plan: user.plan,
    };
  }

  /**
   * Generar token de restablecimiento
   */
  private generateResetToken(): string {
    const crypto = require('crypto');
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Parsear tiempo de expiración a segundos
   */
  private parseExpirationTime(expiresIn: string): number {
    const timeUnit = expiresIn.slice(-1);
    const timeValue = parseInt(expiresIn.slice(0, -1));

    switch (timeUnit) {
      case 's':
        return timeValue;
      case 'm':
        return timeValue * 60;
      case 'h':
        return timeValue * 3600;
      case 'd':
        return timeValue * 86400;
      default:
        return 86400; // 24 horas por defecto
    }
  }

  /**
   * Cleanup - cerrar conexión de Prisma
   */
  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }
}

export default AuthService;
