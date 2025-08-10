import { Router } from 'express';
import { QueueController } from '../controllers';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/**
 * @route GET /api/queues
 * @desc Get all queues for authenticated user
 * @access Private
 */
router.get('/', authenticateToken, QueueController.getQueues);

/**
 * @route GET /api/queues/:id
 * @desc Get queue by ID
 * @access Private
 */
router.get('/:id', authenticateToken, QueueController.getQueue);

/**
 * @route POST /api/queues
 * @desc Create a new queue
 * @access Private
 */
router.post('/', authenticateToken, QueueController.createQueue);

/**
 * @route PATCH /api/queues/:id/status
 * @desc Update queue status
 * @access Private
 */
router.patch(
  '/:id/status',
  authenticateToken,
  QueueController.updateQueueStatus
);

/**
 * @route POST /api/queues/:id/customers
 * @desc Add customer to queue
 * @access Private
 */
router.post('/:id/customers', authenticateToken, QueueController.addCustomer);

/**
 * @route POST /api/queues/:id/call-next
 * @desc Call next customer in queue
 * @access Private
 */
router.post(
  '/:id/call-next',
  authenticateToken,
  QueueController.callNextCustomer
);

/**
 * @route POST /api/queues/customers/:customerId/serve
 * @desc Mark customer as served
 * @access Private
 */
router.post(
  '/customers/:customerId/serve',
  authenticateToken,
  QueueController.serveCustomer
);

/**
 * @route PATCH /api/queues/customers/:customerId/status
 * @desc Update customer status
 * @access Private
 */
router.patch(
  '/customers/:customerId/status',
  authenticateToken,
  QueueController.updateCustomerStatus
);

/**
 * @route GET /api/queues/:id/stats
 * @desc Get queue statistics
 * @access Private
 */
router.get('/:id/stats', authenticateToken, QueueController.getQueueStats);

/**
 * @route DELETE /api/queues/:id
 * @desc Delete queue
 * @access Private
 */
router.delete('/:id', authenticateToken, QueueController.deleteQueue);

/**
 * @route POST /api/queues/join
 * @desc Join queue by token (public endpoint for QR codes)
 * @access Public
 */
router.post('/join', QueueController.joinQueueByToken);

/**
 * @route GET /api/queues/:id/info
 * @desc Get public queue information
 * @access Public
 */
router.get('/:id/info', QueueController.getQueueInfo);

export default router;
