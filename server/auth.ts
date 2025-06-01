import bcrypt from 'bcryptjs';
import session from 'express-session';
import ConnectPgSimple from 'connect-pg-simple';
import { Express } from 'express';
import { storage } from './storage';
import { pool } from './db';

const PgSession = ConnectPgSimple(session);

// Configure session middleware
export function configureSession(app: Express) {
  const sessionStore = new PgSession({
    pool: pool,
    tableName: 'sessions',
    createTableIfMissing: false,
  });

  app.use(session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));
}

// Helper function to hash passwords
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

// Helper function to verify passwords
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Middleware to check if user is authenticated
export function requireAuth(req: any, res: any, next: any) {
  if (req.session && req.session.userId) {
    return next();
  } else {
    return res.status(401).json({ error: 'Authentication required' });
  }
}

// Get current user from session
export async function getCurrentUser(req: any, res: any, next: any) {
  if (req.session && req.session.userId) {
    try {
      const user = await storage.getUser(req.session.userId);
      req.user = user;
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  }
  next();
}