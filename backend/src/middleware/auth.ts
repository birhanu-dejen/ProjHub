import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest } from './rbac'; // Use the extended request interface

// Get JWT Secret from environment
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export const protect = (req: AuthRequest, res: Response, next: NextFunction) => {
  let token: string | undefined;

  // Check for 'Bearer' token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header (format: "Bearer <token>")
      token = req.headers.authorization.split(' ')[1];

      // Decode the token. The type assertion is safe here if models are correct.
      const decoded = jwt.verify(token, JWT_SECRET) as { id: number; role: string; iat: number; exp: number };

      // Attach decoded user info to the request object
      // This user object is minimalist; for full details, you'd query the DB
      req.user = decoded as AuthRequest['user']; 

      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Not authorized, token failed.' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token.' });
  }
};