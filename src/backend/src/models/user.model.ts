import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { User, CreateUserRequest, BusinessSettings } from '@/shared/types';

const prisma = new PrismaClient();

export class UserModel {
  static async create(userData: CreateUserRequest): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    const defaultSettings: BusinessSettings = {
      autoAccept: false,
      maxQueueSize: 50,
      estimatedWaitTime: 15,
      notifications: {
        whatsapp: true,
        email: true,
        sms: false,
      },
    };

    const user = await prisma.user.create({
      data: {
        email: userData.email,
        password: hashedPassword,
        businessName: userData.businessName,
        phoneNumber: userData.phoneNumber,
        whatsappNumber: userData.whatsappNumber,
        plan: 'FREE',
        settings: defaultSettings as any,
      },
    });

    // Remove password from response and map plan to lowercase
    const { password, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      plan: user.plan.toLowerCase() as
        | 'free'
        | 'pro'
        | 'business'
        | 'enterprise',
      settings: user.settings as unknown as BusinessSettings,
    } as User;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) return null;

    const { password, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      plan: user.plan.toLowerCase() as
        | 'free'
        | 'pro'
        | 'business'
        | 'enterprise',
      settings: user.settings as unknown as BusinessSettings,
    } as User;
  }

  static async findById(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) return null;

    const { password, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      plan: user.plan.toLowerCase() as
        | 'free'
        | 'pro'
        | 'business'
        | 'enterprise',
      settings: user.settings as unknown as BusinessSettings,
    } as User;
  }

  static async validatePassword(
    email: string,
    password: string
  ): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { password: true },
    });

    if (!user) return false;

    return bcrypt.compare(password, user.password);
  }

  static async updateSettings(
    id: string,
    settings: Partial<BusinessSettings>
  ): Promise<User | null> {
    const user = await prisma.user.update({
      where: { id },
      data: { settings: settings as any },
    });

    const { password, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      plan: user.plan.toLowerCase() as
        | 'free'
        | 'pro'
        | 'business'
        | 'enterprise',
      settings: user.settings as unknown as BusinessSettings,
    } as User;
  }

  static async updatePlan(
    id: string,
    plan: 'free' | 'pro' | 'business' | 'enterprise'
  ): Promise<User | null> {
    const user = await prisma.user.update({
      where: { id },
      data: {
        plan: plan.toUpperCase() as 'FREE' | 'PRO' | 'BUSINESS' | 'ENTERPRISE',
      },
    });

    const { password, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      plan: user.plan.toLowerCase() as
        | 'free'
        | 'pro'
        | 'business'
        | 'enterprise',
      settings: user.settings as unknown as BusinessSettings,
    } as User;
  }
}
