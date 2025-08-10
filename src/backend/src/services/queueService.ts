import {
  PrismaClient,
  Queue,
  QueueCustomer,
  CustomerStatus,
} from '@prisma/client';
import { logger } from '../utils/logger';
import { EventEmitter } from 'events';
import { SocketIOServer } from '../config/socket';

interface CreateQueueData {
  businessId: string;
  name: string;
  description?: string;
  maxSize?: number;
  estimatedServiceTime?: number;
  settings?: Record<string, unknown>;
}

interface AddCustomerData {
  queueId: string;
  name: string;
  phoneNumber: string;
  notes?: string;
}

interface QueueWithCustomers extends Queue {
  customers: QueueCustomer[];
  _count?: {
    customers: number;
  };
}

class QueueService extends EventEmitter {
  private prisma: PrismaClient;
  private io: SocketIOServer | null = null;

  constructor() {
    super();
    this.prisma = new PrismaClient();
  }

  /**
   * Set Socket.IO server instance for real-time events
   */
  setSocketServer(io: SocketIOServer): void {
    this.io = io;
    logger.info('Socket.IO server attached to QueueService');
  }

  /**
   * Crear una nueva fila
   */
  async createQueue(data: CreateQueueData): Promise<Queue> {
    try {
      const queue = await this.prisma.queue.create({
        data: {
          businessId: data.businessId,
          name: data.name,
          description: data.description ?? null,
          maxSize: data.maxSize || 50,
          estimatedServiceTime: data.estimatedServiceTime || 15,
          settings: data.settings ?? null,
        },
      });

      logger.info('Queue created successfully', {
        queueId: queue.id,
        businessId: data.businessId,
        name: data.name,
      });

      // Emit event for real-time updates
      this.emit('queueCreated', queue);

      // Emit WebSocket event to business room
      if (this.io) {
        this.io.to(`business_${data.businessId}`).emit('queue:updated', queue);
      }

      return queue;
    } catch (error) {
      logger.error('Failed to create queue', {
        error: error instanceof Error ? error.message : String(error),
        businessId: data.businessId,
        name: data.name,
      });
      throw new Error('Error al crear la fila');
    }
  }

  /**
   * Obtener filas de un negocio
   */
  async getBusinessQueues(businessId: string): Promise<QueueWithCustomers[]> {
    try {
      const queues = await this.prisma.queue.findMany({
        where: {
          businessId,
        },
        include: {
          customers: {
            where: {
              status: {
                in: ['WAITING', 'CALLED'],
              },
            },
            orderBy: {
              position: 'asc',
            },
          },
          _count: {
            select: {
              customers: {
                where: {
                  status: 'WAITING',
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return queues;
    } catch (error) {
      logger.error('Failed to get business queues', {
        error: error instanceof Error ? error.message : String(error),
        businessId,
      });
      throw new Error('Error al obtener las filas');
    }
  }

  /**
   * Obtener una fila específica
   */
  async getQueue(queueId: string): Promise<QueueWithCustomers | null> {
    try {
      const queue = await this.prisma.queue.findUnique({
        where: { id: queueId },
        include: {
          customers: {
            orderBy: {
              position: 'asc',
            },
          },
          business: {
            select: {
              id: true,
              businessName: true,
              whatsappNumber: true,
            },
          },
        },
      });

      return queue;
    } catch (error) {
      logger.error('Failed to get queue', {
        error: error instanceof Error ? error.message : String(error),
        queueId,
      });
      throw new Error('Error al obtener la fila');
    }
  }

  /**
   * Agregar cliente a la fila
   */
  async addCustomer(data: AddCustomerData): Promise<QueueCustomer> {
    try {
      // Verificar que la fila existe y está activa
      const queue = await this.prisma.queue.findUnique({
        where: { id: data.queueId },
        include: {
          _count: {
            select: {
              customers: {
                where: {
                  status: {
                    in: ['WAITING', 'CALLED'],
                  },
                },
              },
            },
          },
        },
      });

      if (!queue) {
        throw new Error('Fila no encontrada');
      }

      if (queue.status !== 'ACTIVE') {
        throw new Error('La fila no está activa');
      }

      if (queue._count.customers >= queue.maxSize) {
        throw new Error('La fila está llena');
      }

      // Verificar si el cliente ya está en la fila
      const existingCustomer = await this.prisma.queueCustomer.findFirst({
        where: {
          queueId: data.queueId,
          phoneNumber: data.phoneNumber,
          status: {
            in: ['WAITING', 'CALLED'],
          },
        },
      });

      if (existingCustomer) {
        throw new Error('El cliente ya está en la fila');
      }

      // Obtener la siguiente posición
      const lastPosition = await this.prisma.queueCustomer.findFirst({
        where: {
          queueId: data.queueId,
          status: {
            in: ['WAITING', 'CALLED'],
          },
        },
        orderBy: {
          position: 'desc',
        },
      });

      const nextPosition = (lastPosition?.position || 0) + 1;
      const estimatedWaitTime = this.calculateEstimatedWaitTime(
        nextPosition,
        queue.estimatedServiceTime
      );

      // Generar token único para el cliente
      const queueToken = this.generateQueueToken();

      // Crear el cliente en la fila
      const customer = await this.prisma.queueCustomer.create({
        data: {
          queueId: data.queueId,
          name: data.name,
          phoneNumber: data.phoneNumber,
          position: nextPosition,
          estimatedWaitTime,
          queueToken,
          notes: data.notes ?? null,
        },
      });

      // Actualizar el tamaño actual de la fila
      await this.prisma.queue.update({
        where: { id: data.queueId },
        data: {
          currentSize: {
            increment: 1,
          },
        },
      });

      logger.info('Customer added to queue', {
        customerId: customer.id,
        queueId: data.queueId,
        position: nextPosition,
        phoneNumber: data.phoneNumber,
      });

      // Emit event for real-time updates
      this.emit('customerAdded', {
        queueId: data.queueId,
        customer,
      });

      // Emit WebSocket events
      if (this.io) {
        // Emit to queue subscribers
        this.io.to(`queue_${data.queueId}`).emit('customer:added', customer);

        // Emit to business room
        this.io
          .to(`business_${queue.businessId}`)
          .emit('customer:added', customer);
      }

      return customer;
    } catch (error) {
      logger.error('Failed to add customer to queue', {
        error: error instanceof Error ? error.message : String(error),
        queueId: data.queueId,
        phoneNumber: data.phoneNumber,
      });
      throw error;
    }
  }

  /**
   * Llamar al siguiente cliente
   */
  async callNextCustomer(queueId: string): Promise<QueueCustomer | null> {
    try {
      // Buscar el siguiente cliente en espera
      const nextCustomer = await this.prisma.queueCustomer.findFirst({
        where: {
          queueId,
          status: 'WAITING',
        },
        orderBy: {
          position: 'asc',
        },
      });

      if (!nextCustomer) {
        return null;
      }

      // Actualizar el estado del cliente
      const calledCustomer = await this.prisma.queueCustomer.update({
        where: { id: nextCustomer.id },
        data: {
          status: 'CALLED',
          calledAt: new Date(),
        },
      });

      logger.info('Customer called', {
        customerId: calledCustomer.id,
        queueId,
        position: calledCustomer.position,
      });

      // Emit event for real-time updates
      this.emit('customerCalled', {
        queueId,
        customer: calledCustomer,
      });

      // Emit WebSocket events
      if (this.io) {
        // Get queue info for business room
        const queue = await this.prisma.queue.findUnique({
          where: { id: queueId },
        });

        if (queue) {
          // Emit to queue subscribers
          this.io
            .to(`queue_${queueId}`)
            .emit('customer:status_changed', calledCustomer);

          // Emit to business room
          this.io
            .to(`business_${queue.businessId}`)
            .emit('customer:status_changed', calledCustomer);
        }
      }

      return calledCustomer;
    } catch (error) {
      logger.error('Failed to call next customer', {
        error: error instanceof Error ? error.message : String(error),
        queueId,
      });
      throw new Error('Error al llamar al siguiente cliente');
    }
  }

  /**
   * Marcar cliente como atendido
   */
  async serveCustomer(customerId: string): Promise<QueueCustomer> {
    try {
      const customer = await this.prisma.queueCustomer.update({
        where: { id: customerId },
        data: {
          status: 'SERVED',
          servedAt: new Date(),
        },
      });

      // Actualizar el tamaño actual de la fila
      await this.prisma.queue.update({
        where: { id: customer.queueId },
        data: {
          currentSize: {
            decrement: 1,
          },
        },
      });

      // Recalcular tiempos de espera para clientes restantes
      await this.recalculateWaitTimes(customer.queueId);

      logger.info('Customer served', {
        customerId,
        queueId: customer.queueId,
      });

      // Emit event for real-time updates
      this.emit('customerServed', {
        queueId: customer.queueId,
        customer,
      });

      // Emit WebSocket events
      if (this.io) {
        // Get queue info for business room
        const queue = await this.prisma.queue.findUnique({
          where: { id: customer.queueId },
        });

        if (queue) {
          // Emit to queue subscribers
          this.io
            .to(`queue_${customer.queueId}`)
            .emit('customer:status_changed', customer);

          // Emit to business room
          this.io
            .to(`business_${queue.businessId}`)
            .emit('customer:status_changed', customer);

          // Emit queue update with new stats
          const updatedQueue = await this.getQueue(customer.queueId);
          if (updatedQueue) {
            this.io
              .to(`queue_${customer.queueId}`)
              .emit('queue:updated', updatedQueue);
            this.io
              .to(`business_${queue.businessId}`)
              .emit('queue:updated', updatedQueue);
          }
        }
      }

      return customer;
    } catch (error) {
      logger.error('Failed to serve customer', {
        error: error instanceof Error ? error.message : String(error),
        customerId,
      });
      throw new Error('Error al marcar cliente como atendido');
    }
  }

  /**
   * Remover cliente de la fila
   */
  async removeCustomer(
    customerId: string,
    reason: 'LEFT' | 'NO_SHOW' = 'LEFT'
  ): Promise<QueueCustomer> {
    try {
      const customer = await this.prisma.queueCustomer.update({
        where: { id: customerId },
        data: {
          status: reason,
          leftAt: new Date(),
        },
      });

      // Actualizar el tamaño actual de la fila
      await this.prisma.queue.update({
        where: { id: customer.queueId },
        data: {
          currentSize: {
            decrement: 1,
          },
        },
      });

      // Recalcular posiciones y tiempos de espera
      await this.recalculatePositions(customer.queueId);
      await this.recalculateWaitTimes(customer.queueId);

      logger.info('Customer removed from queue', {
        customerId,
        queueId: customer.queueId,
        reason,
      });

      // Emit event for real-time updates
      this.emit('customerRemoved', {
        queueId: customer.queueId,
        customer,
        reason,
      });

      // Emit WebSocket events
      if (this.io) {
        // Get queue info for business room
        const queue = await this.prisma.queue.findUnique({
          where: { id: customer.queueId },
        });

        if (queue) {
          // Emit customer removal
          this.io
            .to(`queue_${customer.queueId}`)
            .emit('customer:removed', customer.id);
          this.io
            .to(`business_${queue.businessId}`)
            .emit('customer:removed', customer.id);

          // Emit queue update with recalculated positions
          const updatedQueue = await this.getQueue(customer.queueId);
          if (updatedQueue) {
            this.io
              .to(`queue_${customer.queueId}`)
              .emit('queue:updated', updatedQueue);
            this.io
              .to(`business_${queue.businessId}`)
              .emit('queue:updated', updatedQueue);
          }
        }
      }

      return customer;
    } catch (error) {
      logger.error('Failed to remove customer', {
        error: error instanceof Error ? error.message : String(error),
        customerId,
        reason,
      });
      throw new Error('Error al remover cliente de la fila');
    }
  }

  /**
   * Obtener posición de un cliente en la fila
   */
  async getCustomerPosition(queueToken: string): Promise<{
    customer: QueueCustomer;
    position: number;
    estimatedWaitTime: number;
    queueInfo: {
      name: string;
      businessName: string;
    };
  } | null> {
    try {
      const customer = await this.prisma.queueCustomer.findUnique({
        where: { queueToken },
        include: {
          queue: {
            include: {
              business: {
                select: {
                  businessName: true,
                },
              },
            },
          },
        },
      });

      if (!customer || !['WAITING', 'CALLED'].includes(customer.status)) {
        return null;
      }

      // Contar clientes adelante en la fila
      const customersAhead = await this.prisma.queueCustomer.count({
        where: {
          queueId: customer.queueId,
          position: {
            lt: customer.position,
          },
          status: {
            in: ['WAITING', 'CALLED'],
          },
        },
      });

      const currentPosition = customersAhead + 1;
      const estimatedWaitTime = this.calculateEstimatedWaitTime(
        currentPosition,
        customer.queue.estimatedServiceTime
      );

      return {
        customer,
        position: currentPosition,
        estimatedWaitTime,
        queueInfo: {
          name: customer.queue.name,
          businessName: customer.queue.business.businessName,
        },
      };
    } catch (error) {
      logger.error('Failed to get customer position', {
        error: error instanceof Error ? error.message : String(error),
        queueToken,
      });
      throw new Error('Error al obtener la posición del cliente');
    }
  }

  /**
   * Actualizar estado de un cliente
   */
  async updateCustomerStatus(
    customerId: string,
    status: CustomerStatus
  ): Promise<QueueCustomer> {
    try {
      const customer = await this.prisma.queueCustomer.update({
        where: { id: customerId },
        data: {
          status,
          ...(status === 'SERVED' && { servedAt: new Date() }),
          ...(status === 'LEFT' && { leftAt: new Date() }),
          ...(status === 'NO_SHOW' && { leftAt: new Date() }),
        },
        include: {
          queue: true,
        },
      });

      // Si el cliente fue atendido o se fue, actualizar el tamaño de la fila
      if (['SERVED', 'LEFT', 'NO_SHOW'].includes(status)) {
        await this.prisma.queue.update({
          where: { id: customer.queueId },
          data: {
            currentSize: {
              decrement: 1,
            },
          },
        });

        // Recalcular posiciones y tiempos de espera
        await this.recalculatePositions(customer.queueId);
        await this.recalculateWaitTimes(customer.queueId);
      }

      logger.info('Customer status updated', {
        customerId,
        status,
        queueId: customer.queueId,
      });

      // Emit event for real-time updates
      this.emit('customerStatusUpdated', {
        queueId: customer.queueId,
        customer,
      });

      // Emit WebSocket events
      if (this.io) {
        // Emit to queue subscribers
        this.io
          .to(`queue_${customer.queueId}`)
          .emit('customer:status_changed', customer);

        // Emit to business room
        this.io
          .to(`business_${customer.queue.businessId}`)
          .emit('customer:status_changed', customer);
      }

      return customer;
    } catch (error) {
      logger.error('Failed to update customer status', {
        error: error instanceof Error ? error.message : String(error),
        customerId,
        status,
      });
      throw new Error('Error al actualizar el estado del cliente');
    }
  }

  /**
   * Obtener estadísticas de una fila
   */
  async getQueueStats(queueId: string): Promise<{
    totalCustomers: number;
    waitingCustomers: number;
    calledCustomers: number;
    servedCustomers: number;
    averageWaitTime: number;
    estimatedWaitTime: number;
  }> {
    try {
      const queue = await this.prisma.queue.findUnique({
        where: { id: queueId },
        include: {
          customers: true,
        },
      });

      if (!queue) {
        throw new Error('Fila no encontrada');
      }

      const totalCustomers = queue.customers.length;
      const waitingCustomers = queue.customers.filter(
        c => c.status === 'WAITING'
      ).length;
      const calledCustomers = queue.customers.filter(
        c => c.status === 'CALLED'
      ).length;
      const servedCustomers = queue.customers.filter(
        c => c.status === 'SERVED'
      ).length;

      // Calcular tiempo promedio de espera de clientes atendidos
      const servedCustomersWithTimes = queue.customers.filter(
        c => c.status === 'SERVED' && c.joinedAt && c.servedAt
      );

      const averageWaitTime =
        servedCustomersWithTimes.length > 0
          ? servedCustomersWithTimes.reduce((sum, customer) => {
              const waitTime =
                (customer.servedAt!.getTime() - customer.joinedAt!.getTime()) /
                (1000 * 60);
              return sum + waitTime;
            }, 0) / servedCustomersWithTimes.length
          : 0;

      // Tiempo estimado para el próximo cliente
      const estimatedWaitTime =
        waitingCustomers > 0
          ? this.calculateEstimatedWaitTime(1, queue.estimatedServiceTime)
          : 0;

      return {
        totalCustomers,
        waitingCustomers,
        calledCustomers,
        servedCustomers,
        averageWaitTime: Math.round(averageWaitTime),
        estimatedWaitTime,
      };
    } catch (error) {
      logger.error('Failed to get queue stats', {
        error: error instanceof Error ? error.message : String(error),
        queueId,
      });
      throw new Error('Error al obtener estadísticas de la fila');
    }
  }

  /**
   * Eliminar una fila
   */
  async deleteQueue(queueId: string): Promise<void> {
    try {
      // Verificar que la fila existe
      const queue = await this.prisma.queue.findUnique({
        where: { id: queueId },
      });

      if (!queue) {
        throw new Error('Fila no encontrada');
      }

      // Eliminar todos los clientes de la fila primero
      await this.prisma.queueCustomer.deleteMany({
        where: { queueId },
      });

      // Eliminar la fila
      await this.prisma.queue.delete({
        where: { id: queueId },
      });

      logger.info('Queue deleted successfully', {
        queueId,
        businessId: queue.businessId,
      });

      // Emit event for real-time updates
      this.emit('queueDeleted', {
        queueId,
        businessId: queue.businessId,
      });

      // Emit WebSocket event to business room
      if (this.io) {
        this.io
          .to(`business_${queue.businessId}`)
          .emit('queue:deleted', { queueId });
      }
    } catch (error) {
      logger.error('Failed to delete queue', {
        error: error instanceof Error ? error.message : String(error),
        queueId,
      });
      throw new Error('Error al eliminar la fila');
    }
  }

  /**
   * Pausar/reanudar fila
   */
  async updateQueueStatus(
    queueId: string,
    status: 'ACTIVE' | 'PAUSED' | 'CLOSED'
  ): Promise<Queue> {
    try {
      const queue = await this.prisma.queue.update({
        where: { id: queueId },
        data: { status },
      });

      logger.info('Queue status updated', {
        queueId,
        status,
      });

      // Emit event for real-time updates
      this.emit('queueStatusChanged', {
        queueId,
        status,
      });

      // Emit WebSocket events
      if (this.io) {
        // Emit queue status change
        this.io
          .to(`queue_${queueId}`)
          .emit('queue:status_changed', queueId, status);
        this.io
          .to(`business_${queue.businessId}`)
          .emit('queue:status_changed', queueId, status);

        // Emit updated queue data
        const updatedQueue = await this.getQueue(queueId);
        if (updatedQueue) {
          this.io.to(`queue_${queueId}`).emit('queue:updated', updatedQueue);
          this.io
            .to(`business_${queue.businessId}`)
            .emit('queue:updated', updatedQueue);
        }
      }

      return queue;
    } catch (error) {
      logger.error('Failed to update queue status', {
        error: error instanceof Error ? error.message : String(error),
        queueId,
        status,
      });
      throw new Error('Error al actualizar el estado de la fila');
    }
  }

  /**
   * Calcular tiempo estimado de espera
   */
  private calculateEstimatedWaitTime(
    position: number,
    serviceTime: number
  ): number {
    // Tiempo estimado = (posición - 1) * tiempo de servicio
    return Math.max(0, (position - 1) * serviceTime);
  }

  /**
   * Buscar cliente en fila
   */
  async findCustomerInQueue(
    queueId: string,
    phoneNumber: string
  ): Promise<QueueCustomer | null> {
    try {
      const customer = await this.prisma.queueCustomer.findFirst({
        where: {
          queueId,
          phoneNumber,
          status: {
            in: ['WAITING', 'CALLED'],
          },
        },
        include: {
          queue: {
            select: {
              name: true,
              business: {
                select: {
                  businessName: true,
                },
              },
            },
          },
        },
      });

      return customer;
    } catch (error) {
      logger.error('Failed to find customer in queue', {
        error: error instanceof Error ? error.message : String(error),
        queueId,
        phoneNumber,
      });
      throw error;
    }
  }

  /**
   * Generar token único para cliente
   */
  private generateQueueToken(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `${timestamp}-${random}`.toUpperCase();
  }

  /**
   * Recalcular posiciones después de remover un cliente
   */
  private async recalculatePositions(queueId: string): Promise<void> {
    try {
      const customers = await this.prisma.queueCustomer.findMany({
        where: {
          queueId,
          status: {
            in: ['WAITING', 'CALLED'],
          },
        },
        orderBy: {
          position: 'asc',
        },
      });

      // Actualizar posiciones secuencialmente
      for (let i = 0; i < customers.length; i++) {
        const customer = customers[i];
        if (customer) {
          await this.prisma.queueCustomer.update({
            where: { id: customer.id },
            data: { position: i + 1 },
          });
        }
      }
    } catch (error) {
      logger.error('Failed to recalculate positions', {
        error: error instanceof Error ? error.message : String(error),
        queueId,
      });
    }
  }

  /**
   * Recalcular tiempos de espera
   */
  private async recalculateWaitTimes(queueId: string): Promise<void> {
    try {
      const queue = await this.prisma.queue.findUnique({
        where: { id: queueId },
      });

      if (!queue) return;

      const customers = await this.prisma.queueCustomer.findMany({
        where: {
          queueId,
          status: 'WAITING',
        },
        orderBy: {
          position: 'asc',
        },
      });

      // Actualizar tiempos de espera
      for (let i = 0; i < customers.length; i++) {
        const customer = customers[i];
        if (customer) {
          const estimatedWaitTime = this.calculateEstimatedWaitTime(
            i + 1,
            queue.estimatedServiceTime
          );

          await this.prisma.queueCustomer.update({
            where: { id: customer.id },
            data: { estimatedWaitTime },
          });
        }
      }
    } catch (error) {
      logger.error('Failed to recalculate wait times', {
        error: error instanceof Error ? error.message : String(error),
        queueId,
      });
    }
  }

  /**
   * Cleanup - cerrar conexión de Prisma
   */
  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }
}

export default QueueService;
