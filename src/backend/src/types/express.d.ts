import { User } from './user';

declare global {
  namespace Express {
    interface Request {
      user?: User;
      businessId?: string;
      rawBody?: string;
    }
  }
}

export {};
