import { Request, Response, NextFunction } from 'express';
import { getOrCreateUser } from '../db/users.ts';

export interface AuthRequest extends Request {
  user?: any;
  dbUser?: any;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  
  if (process.env.NODE_ENV !== 'production' && !authHeader) {
      // Allow bypass for local dev for now, but log it
      console.warn('DEV: Auth bypass');
      // Set dummy user
      req.user = { uid: 'dev_user', email: 'dev@example.com' };
      req.dbUser = await getOrCreateUser('dev_user', 'dev@example.com');
      return next();
  }

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    // Placeholder token decoding
    const decodedToken = { uid: 'placeholder', email: 'placeholder@example.com' };
    req.user = decodedToken;
    
    // Auto-create/sync user to db
    if (decodedToken.uid && decodedToken.email) {
      req.dbUser = await getOrCreateUser(decodedToken.uid, decodedToken.email);
    }
    
    next();
  } catch (error) {
    console.error('Error verifying token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

export const restrictMasyarakat = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const role = req.dbUser?.role || '';
  const cleanRole = role.toLowerCase();
  if (cleanRole.includes('masyarakat') || cleanRole.includes('warga')) {
    return res.status(403).json({
      success: false,
      message: 'Anda tidak memiliki hak akses untuk mengakses fitur ini.'
    });
  }
  next();
};
