import { Request, Response } from 'express';
import { z } from 'zod';
import { queueService } from '../services';
import {
  ApiResponse,
  CreateQueueRequest,
  AddCustomerRequest,
  UpdateQueueStatusRequest,
  UpdateCustomerStatusRequest,
} from '@/shared/types';
import { logger } from '../utils/logger';

// Validation schemas
const createQueueSchema = z.object({
  name: z.string().min(2, 'Queue name must be at least 2 characters'),
  maxSize: z
    .number()
    .min(1, 'Max size must be at least 1')
    .max(1000, 'Max size cannot exceed 1000'),
  estimatedServiceTime: z
    .number()
    .min(1, 'Estimated service time must be at least 1 minute'),
  description: z.string().optional(),
  status: z.string().optional(),
  autoStart: z.boolean().optional(),
  whatsappNotifications: z.boolean().optional(),
});

const updateQueueStatusSchema = z.object({
  status: z.enum(['active', 'paused', 'closed'], {
    errorMap: () => ({ message: 'Status must be active, paused, or closed' }),
  }),
});

const addCustomerSchema = z.object({
  name: z.string().min(2, 'Customer name must be at least 2 characters'),
  phoneNumber: z
    .string()
    .min(10, 'Phone number must be at least 10 characters'),
});

const updateCustomerStatusSchema = z.object({
  status: z.enum(['waiting', 'called', 'served', 'left'], {
    errorMap: () => ({
      message: 'Status must be waiting, called, served, or left',
    }),
  }),
});

const joinQueueSchema = z.object({
  queueId: z.string().min(1, 'Queue ID is required'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phoneNumber: z.string().min(10, 'Phone number must be at least 10 characters'),
  queueToken: z.string().optional(),
});

export class QueueController {
  static async callNextCustomer(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const businessId = req.user?.id;

      if (!businessId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Bad Request',
          message: 'Queue ID is required',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Check if queue exists and belongs to user
      const existingQueue = await queueService.getQueue(id);
      if (!existingQueue) {
        res.status(404).json({
          success: false,
          error: 'Queue not found',
          message: 'The requested queue does not exist',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (existingQueue.businessId !== businessId) {
        res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to access this queue',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const customer = await queueService.callNextCustomer(id);

      if (!customer) {
        res.status(404).json({
          success: false,
          error: 'No customers waiting',
          message: 'There are no customers waiting in the queue',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      logger.info('Next customer called', {
        customerId: customer.id,
        queueId: id,
        businessId,
      });

      res.status(200).json({
        success: true,
        data: customer,
        message: 'Next customer called successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      logger.error('Call next customer error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while calling the next customer',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async serveCustomer(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const businessId = req.user?.id;

      if (!businessId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (!customerId) {
        res.status(400).json({
          success: false,
          error: 'Bad Request',
          message: 'Customer ID is required',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const customer = await queueService.serveCustomer(customerId);

      logger.info('Customer served', { customerId, businessId });

      res.status(200).json({
        success: true,
        data: customer,
        message: 'Customer served successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      logger.error('Serve customer error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while serving the customer',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }
  static async getQueues(req: Request, res: Response): Promise<void> {
    try {
      const businessId = req.user?.id;
      if (!businessId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const queues = await queueService.getBusinessQueues(businessId);

      res.status(200).json({
        success: true,
        data: queues,
        message: 'Queues retrieved successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      logger.error('Get queues error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while retrieving queues',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async getQueue(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const businessId = req.user?.id;

      if (!businessId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Bad Request',
          message: 'Queue ID is required',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const queue = await queueService.getQueue(id);
      if (!queue) {
        res.status(404).json({
          success: false,
          error: 'Queue not found',
          message: 'The requested queue does not exist',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Check if queue belongs to the authenticated user
      if (queue.businessId !== businessId) {
        res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to access this queue',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        data: queue,
        message: 'Queue retrieved successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      logger.error('Get queue error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while retrieving the queue',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async createQueue(req: Request, res: Response): Promise<void> {
    try {
      const businessId = req.user?.id;
      if (!businessId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const validatedData = createQueueSchema.parse(
        req.body
      ) as CreateQueueRequest;

      const queue = await queueService.createQueue({
        businessId,
        name: validatedData.name,
        maxSize: validatedData.maxSize,
        estimatedServiceTime: validatedData.estimatedServiceTime,
        description: validatedData.description,
      });

      logger.info('Queue created successfully', {
        queueId: queue.id,
        businessId,
      });

      res.status(201).json({
        success: true,
        data: queue,
        message: 'Queue created successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          message: error.errors[0].message,
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      logger.error('Create queue error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while creating the queue',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async updateQueueStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const businessId = req.user?.id;

      if (!businessId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Bad Request',
          message: 'Queue ID is required',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const validatedData = updateQueueStatusSchema.parse(
        req.body
      ) as UpdateQueueStatusRequest;

      // Check if queue exists and belongs to user
      const existingQueue = await queueService.getQueue(id);
      if (!existingQueue) {
        res.status(404).json({
          success: false,
          error: 'Queue not found',
          message: 'The requested queue does not exist',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (existingQueue.businessId !== businessId) {
        res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to modify this queue',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const queue = await queueService.updateQueueStatus(
        id,
        validatedData.status.toUpperCase() as any
      );

      logger.info('Queue status updated', {
        queueId: id,
        status: validatedData.status,
        businessId,
      });

      res.status(200).json({
        success: true,
        data: queue,
        message: 'Queue status updated successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          message: error.errors[0].message,
          timestamp: new Date().toISOString(),
          details: error.errors,
        } as ApiResponse);
        return;
      }

      logger.error('Update queue status error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while updating the queue status',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async addCustomer(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const businessId = req.user?.id;

      if (!businessId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Bad Request',
          message: 'Queue ID is required',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const validatedData = addCustomerSchema.parse(
        req.body
      ) as AddCustomerRequest;

      const customer = await queueService.addCustomer({
        queueId: id,
        name: validatedData.name,
        phoneNumber: validatedData.phoneNumber,
      });

      logger.info('Customer added to queue', {
        customerId: customer.id,
        queueId: id,
        businessId,
      });

      res.status(201).json({
        success: true,
        data: customer,
        message: 'Customer added to queue successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          message: error.errors[0].message,
          timestamp: new Date().toISOString(),
          details: error.errors,
        } as ApiResponse);
        return;
      }

      logger.error('Add customer error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while adding the customer',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async updateCustomerStatus(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { customerId } = req.params;
      const businessId = req.user?.id;

      if (!businessId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (!customerId) {
        res.status(400).json({
          success: false,
          error: 'Bad Request',
          message: 'Customer ID is required',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const validatedData = updateCustomerStatusSchema.parse(
        req.body
      ) as UpdateCustomerStatusRequest;

      const customer = await queueService.updateCustomerStatus(
        customerId,
        validatedData.status.toUpperCase() as any
      );

      logger.info('Customer status updated', {
        customerId,
        status: validatedData.status,
        businessId,
      });

      res.status(200).json({
        success: true,
        data: customer,
        message: 'Customer status updated successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          message: error.errors[0].message,
          timestamp: new Date().toISOString(),
          details: error.errors,
        } as ApiResponse);
        return;
      }

      logger.error('Update customer status error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while updating the customer status',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async getQueueStats(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const businessId = req.user?.id;

      if (!businessId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Bad Request',
          message: 'Queue ID is required',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Check if queue exists and belongs to user
      const queue = await queueService.getQueue(id);
      if (!queue) {
        res.status(404).json({
          success: false,
          error: 'Queue not found',
          message: 'The requested queue does not exist',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (queue.businessId !== businessId) {
        res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to access this queue',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const stats = await queueService.getQueueStats(id);

      res.status(200).json({
        success: true,
        data: stats,
        message: 'Queue statistics retrieved successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      logger.error('Get queue stats error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while retrieving queue statistics',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async deleteQueue(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const businessId = req.user?.id;

      if (!businessId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Bad Request',
          message: 'Queue ID is required',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Check if queue exists and belongs to user
      const queue = await queueService.getQueue(id);
      if (!queue) {
        res.status(404).json({
          success: false,
          error: 'Queue not found',
          message: 'The requested queue does not exist',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (queue.businessId !== businessId) {
        res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have permission to delete this queue',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      await queueService.deleteQueue(id);

      logger.info('Queue deleted', { queueId: id, businessId });

      res.status(200).json({
        success: true,
        message: 'Queue deleted successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      logger.error('Delete queue error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while deleting the queue',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  /**
   * Join queue by token (public endpoint)
   */
  static async joinQueueByToken(req: Request, res: Response): Promise<void> {
    try {
      const validatedData = joinQueueSchema.parse(req.body);
      const { queueId, name, phoneNumber, queueToken } = validatedData;

      // Verificar que la fila existe y está activa
      const queue = await queueService.getQueue(queueId);
      if (!queue) {
        res.status(404).json({
          success: false,
          error: 'Queue not found',
          message: 'The requested queue does not exist',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (queue.status !== 'ACTIVE') {
        res.status(400).json({
          success: false,
          error: 'Queue not active',
          message: 'This queue is not currently accepting new customers',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Verificar si el cliente ya está en la fila
      const existingCustomer = await queueService.findCustomerInQueue(
        queueId,
        phoneNumber
      );

      if (existingCustomer) {
        res.status(409).json({
          success: false,
          error: 'Already in queue',
          message: 'You are already in this queue',
          data: existingCustomer,
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Verificar capacidad de la fila
      if (queue.maxSize && queue.currentSize >= queue.maxSize) {
        res.status(400).json({
          success: false,
          error: 'Queue full',
          message: 'This queue has reached its maximum capacity',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Agregar cliente a la fila
      const customer = await queueService.addCustomer({
        queueId,
        name,
        phoneNumber,
      });

      logger.info('Customer joined queue via public endpoint', {
        customerId: customer.id,
        queueId,
        phoneNumber,
      });

      res.status(201).json({
        success: true,
        data: {
          customer,
          queue: {
            id: queue.id,
            name: queue.name,
            estimatedWaitTime: queue.estimatedServiceTime,
          },
        },
        message: 'Successfully joined the queue',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          message: error.errors[0].message,
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      logger.error('Join queue by token error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while joining the queue',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  /**
   * Get public queue information
   */
  static async getQueueInfo(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Bad Request',
          message: 'Queue ID is required',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const queue = await queueService.getQueue(id);
      if (!queue) {
        res.status(404).json({
          success: false,
          error: 'Queue not found',
          message: 'The requested queue does not exist',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Retornar solo información pública
      const publicQueueInfo = {
        id: queue.id,
        name: queue.name,
        description: queue.description,
        status: queue.status,
        currentSize: queue.currentSize,
        maxSize: queue.maxSize,
        estimatedServiceTime: queue.estimatedServiceTime,
        business: {
          name: queue.business?.businessName || 'Unknown Business',
        },
        isActive: queue.status === 'ACTIVE',
        isFull: queue.maxSize ? queue.currentSize >= queue.maxSize : false,
      };

      res.status(200).json({
        success: true,
        data: publicQueueInfo,
        message: 'Queue information retrieved successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      logger.error('Get queue info error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while retrieving queue information',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }
}
