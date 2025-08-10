export interface Queue {
  id: string;
  businessId: string;
  name: string;
  status: 'active' | 'paused' | 'closed';
  customers: Customer[];
  currentPosition: number;
  estimatedWaitTime: number;
  maxSize: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  queueId: string;
  name: string;
  phoneNumber: string;
  position: number;
  status: 'waiting' | 'called' | 'served' | 'left';
  estimatedWaitTime: number;
  joinedAt: Date;
  calledAt?: Date;
  servedAt?: Date;
  leftAt?: Date;
}

export interface CreateQueueRequest {
  name: string;
  maxSize: number;
  estimatedWaitTime: number;
}

export interface UpdateQueueStatusRequest {
  status: 'active' | 'paused' | 'closed';
}

export interface AddCustomerRequest {
  name: string;
  phoneNumber: string;
}

export interface UpdateCustomerStatusRequest {
  status: 'waiting' | 'called' | 'served' | 'left';
}

export interface QueueStats {
  totalCustomers: number;
  waitingCustomers: number;
  servedCustomers: number;
  averageWaitTime: number;
  currentWaitTime: number;
}
