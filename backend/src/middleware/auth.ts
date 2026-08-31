import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: 'OWNER' | 'ADMIN' | 'STAFF' | 'ACCOUNTANT';
  };
}

export const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access Token Required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey12345!', (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid or Expired Token' });
    }
    req.user = user as AuthenticatedRequest['user'];
    next();
  });
};

export const authorizeRoles = (...roles: ('OWNER' | 'ADMIN' | 'STAFF' | 'ACCOUNTANT')[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Forbidden: You do not have permission to access this resource' 
      });
    }
    next();
  };
};
