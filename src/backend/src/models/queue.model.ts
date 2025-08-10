import { PrismaClient } from '@prisma/client';
import {
  Queue,
  Customer,
  CreateQueueRequest,
  AddCustomerRequest,
  QueueStats,
} from '@/shared/types';

const prisma = new PrismaClient();

export class QueueModel {
  static async create(
    businessId: string,
    queueData: CreateQueueRequest
  ): Promise<Queue> {
    const queue = await prisma.queue.create({
      data: {
        businessId,
        name: queueData.name,
        status: 'ACTIVE',
        estimatedServiceTime: queueData.estimatedWaitTime,
        maxSize: queueData.maxSize,
      },
      include: {
        customers: {
          orderBy: { position: 'asc' },
        },
      },
    });

    return queue as unknown as Queue;
  }

  static async findByBusinessId(businessId: string): Promise<Queue[]> {
    const queues = await prisma.queue.findMany({
      where: { businessId },
      include: {
        customers: {
          orderBy: { position: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return queues as unknown as Queue[];
  }

  static async findById(id: string): Promise<Queue | null> {
    const queue = await prisma.queue.findUnique({
      where: { id },
      include: {
        customers: {
          orderBy: { position: 'asc' },
        },
      },
    });

    return queue as Queue | null;
  }

  static async updateStatus(
    id: string,
    status: 'active' | 'paused' | 'closed'
  ): Promise<Queue | null> {
    const queue = await prisma.queue.update({
      where: { id },
      data: { status: status.toUpperCase() as any },
      include: {
        customers: {
          orderBy: { position: 'asc' },
        },
      },
    });

    return queue as unknown as Queue;
  }

  static async addCustomer(
    queueId: string,
    customerData: AddCustomerRequest
  ): Promise<Customer> {
    // Get the next position in the queue
    const lastCustomer = await prisma.queueCustomer.findFirst({
      where: { queueId },
      orderBy: { position: 'desc' },
    });

    const nextPosition = lastCustomer ? lastCustomer.position + 1 : 1;

    // Get queue info for estimated wait time
    const queue = await prisma.queue.findUnique({
      where: { id: queueId },
      select: { estimatedServiceTime: true },
    });

    const estimatedWaitTime = queue
      ? nextPosition * queue.estimatedServiceTime
      : 0;

    const customer = await prisma.queueCustomer.create({
      data: {
        queueId,
        name: customerData.name,
        phoneNumber: customerData.phoneNumber,
        position: nextPosition,
        status: 'WAITING',
        estimatedWaitTime,
        queueToken: `${queueId}-${nextPosition}-${Date.now()}`,
      },
    });

    return customer as unknown as Customer;
  }

  static async updateCustomerStatus(
    customerId: string,
    status: 'waiting' | 'called' | 'served' | 'left'
  ): Promise<Customer | null> {
    const updateData: any = { status };

    if (status === 'called') {
      updateData.calledAt = new Date();
    } else if (status === 'served') {
      updateData.servedAt = new Date();
    } else if (status === 'left') {
      updateData.leftAt = new Date();
    }

    const customer = await prisma.queueCustomer.update({
      where: { id: customerId },
      data: updateData,
    });

    // Customer status updated successfully

    return customer as unknown as Customer;
  }

  static async getQueueStats(queueId: string): Promise<QueueStats> {
    const customers = await prisma.queueCustomer.findMany({
      where: { queueId },
    });

    const totalCustomers = customers.length;
    const waitingCustomers = customers.filter(
      (c: any) => c.status === 'waiting'
    ).length;
    const servedCustomers = customers.filter(
      (c: any) => c.status === 'served'
    ).length;

    // Calculate average wait time for served customers
    const servedWithTimes = customers.filter(
      (c: any) => c.status === 'served' && c.servedAt && c.joinedAt
    );

    const averageWaitTime =
      servedWithTimes.length > 0
        ? servedWithTimes.reduce((sum: number, c: any) => {
            const waitTime =
              (c.servedAt!.getTime() - c.joinedAt.getTime()) / (1000 * 60); // minutes
            return sum + waitTime;
          }, 0) / servedWithTimes.length
        : 0;

    // Get current wait time from queue
    const queue = await prisma.queue.findUnique({
      where: { id: queueId },
      select: { estimatedServiceTime: true, currentSize: true },
    });

    const currentWaitTime = queue
      ? waitingCustomers * queue.estimatedServiceTime
      : 0;

    return {
      totalCustomers,
      waitingCustomers,
      servedCustomers,
      averageWaitTime: Math.round(averageWaitTime),
      currentWaitTime,
    };
  }

  static async delete(id: string): Promise<void> {
    await prisma.queue.delete({
      where: { id },
    });
  }
}
