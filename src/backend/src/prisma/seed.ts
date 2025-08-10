import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

async function main() {
  logger.info('🌱 Starting database seeding...');

  try {
    // Hash password for test users
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create test user with Chidoridrago
    const testUser = await prisma.user.upsert({
      where: { email: 'chidoridrago@test.com' },
      update: {},
      create: {
        email: 'chidoridrago@test.com',
        password: hashedPassword,
        businessName: 'Restaurante Chidoridrago',
        phoneNumber: '+56987654321',
        whatsappNumber: '+56987654321',
        plan: 'PRO',
        isActive: true,
        emailVerified: true,
        whatsappVerified: true,
      },
    });

    // Create another test user for general testing
    const generalTestUser = await prisma.user.upsert({
      where: { email: 'test@restaurant.com' },
      update: {},
      create: {
        email: 'test@restaurant.com',
        password: hashedPassword,
        businessName: 'Test Restaurant',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678',
        plan: 'FREE',
        isActive: true,
        emailVerified: true,
        whatsappVerified: false,
      },
    });

    logger.info('✅ Test users created successfully:', {
      chidoridrago: testUser.email,
      general: generalTestUser.email,
    });

    // Create a sample queue for the Chidoridrago user
    const sampleQueue = await prisma.queue.upsert({
      where: { id: 'sample-queue-chidoridrago' },
      update: {},
      create: {
        id: 'sample-queue-chidoridrago',
        businessId: testUser.id,
        name: 'Fila Principal',
        description: 'Fila principal del restaurante Chidoridrago',
        status: 'ACTIVE',
        maxSize: 50,
        currentSize: 0,
        estimatedServiceTime: 15,
      },
    });

    logger.info('✅ Sample queue created:', {
      queueId: sampleQueue.id,
      queueName: sampleQueue.name,
    });

    // Create development user and queue for development mode
    const devUser = await prisma.user.upsert({
      where: { id: 'dev-user-id' },
      update: {},
      create: {
        id: 'dev-user-id',
        email: 'dev@freefilas.com',
        password: hashedPassword,
        businessName: 'Desarrollo',
        phoneNumber: '+56999999999',
        whatsappNumber: '+56999999999',
        plan: 'PRO',
        isActive: true,
        emailVerified: true,
        whatsappVerified: true,
      },
    });

    // Create a sample queue for the development user
    const devQueue = await prisma.queue.upsert({
      where: { id: 'dev-queue-main' },
      update: {},
      create: {
        id: 'dev-queue-main',
        businessId: devUser.id,
        name: 'Fila de Desarrollo',
        description: 'Fila principal para desarrollo y testing',
        status: 'ACTIVE',
        maxSize: 25,
        currentSize: 3,
        estimatedServiceTime: 10,
      },
    });

    logger.info('✅ Development user and queue created:', {
      userId: devUser.id,
      queueId: devQueue.id,
      queueName: devQueue.name,
    });

    logger.info('🎉 Database seeding completed successfully!');
    logger.info('📧 Test credentials:');
    logger.info('   Email: chidoridrago@test.com');
    logger.info('   Password: password123');
    logger.info('   Email: test@restaurant.com');
    logger.info('   Password: password123');
    logger.info('   Development mode: Automatic login (no credentials needed)');

  } catch (error) {
    logger.error('❌ Error during database seeding:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    logger.error('❌ Seed script failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });