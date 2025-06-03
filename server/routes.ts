import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { configureSession, requireAuth, getCurrentUser, hashPassword, verifyPassword } from "./auth";
import { insertGratitudeEntrySchema, insertUserProgressSchema } from "@shared/schema";
import { z } from "zod";

const registerSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email().optional(),
  password: z.string().min(6),
  name: z.string().optional(),
});

const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
  });
  
  // Configure authentication
  configureSession(app);

  // Add current user to all requests
  app.use(getCurrentUser);

  // Authentication routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { username, email, password, name } = registerSchema.parse(req.body);

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: 'Username already exists' });
      }

      if (email) {
        const existingEmail = await storage.getUserByEmail(email);
        if (existingEmail) {
          return res.status(400).json({ error: 'Email already exists' });
        }
      }

      // Hash password and create user
      const passwordHash = await hashPassword(password);
      const user = await storage.createUser({
        username,
        email: email || null,
        passwordHash,
        name: name || null,
      });

      // Set session
      (req.session as any).userId = user.id;

      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email, 
          name: user.name 
        } 
      });
    } catch (error) {
      console.error('Registration error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid input data' });
      }
      res.status(500).json({ error: 'Registration failed' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);

      // Find user
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Verify password
      const isValid = await verifyPassword(password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Set session
      (req.session as any).userId = user.id;

      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email, 
          name: user.name 
        } 
      });
    } catch (error) {
      console.error('Login error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid input data' });
      }
      res.status(500).json({ error: 'Login failed' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session?.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }
      res.json({ message: 'Logged out successfully' });
    });
  });

  app.get('/api/auth/user', (req, res) => {
    if ((req as any).user) {
      const user = (req as any).user;
      res.json({ 
        id: user.id, 
        username: user.username, 
        email: user.email, 
        name: user.name 
      });
    } else {
      res.status(401).json({ error: 'Not authenticated' });
    }
  });

  // Protected gratitude entry routes
  app.get('/api/gratitude-entries', requireAuth, async (req, res) => {
    try {
      const userId = (req.session as any).userId;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const entries = await storage.getGratitudeEntries(userId, limit, offset);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching entries:", error);
      res.status(500).json({ error: "Failed to fetch entries" });
    }
  });

  app.post('/api/gratitude-entries', requireAuth, async (req, res) => {
    try {
      const userId = (req.session as any).userId;
      const entryData = insertGratitudeEntrySchema.parse({
        ...req.body,
        userId
      });

      const entry = await storage.createGratitudeEntry(entryData);
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error creating entry:", error);
      res.status(500).json({ error: "Failed to create entry" });
    }
  });

  app.get('/api/user-progress', requireAuth, async (req, res) => {
    try {
      const userId = (req.session as any).userId;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  app.get('/api/categories', async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.get('/api/daily-prompt', async (req, res) => {
    try {
      const prompt = await storage.getRandomPrompt();
      res.json(prompt);
    } catch (error) {
      console.error("Error fetching prompt:", error);
      res.status(500).json({ error: "Failed to fetch prompt" });
    }
  });

  app.get('/api/motivational-quote', async (req, res) => {
    try {
      const quote = await storage.getRandomQuote();
      res.json(quote);
    } catch (error) {
      console.error("Error fetching quote:", error);
      res.status(500).json({ error: "Failed to fetch quote" });
    }
  });

  // Mood analytics endpoints
  app.get('/api/mood-analytics/:userId', requireAuth, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { startDate, endDate } = req.query;
      
      const analytics = await storage.getMoodAnalytics(
        userId, 
        startDate as string, 
        endDate as string
      );
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching mood analytics:", error);
      res.status(500).json({ message: "Failed to fetch mood analytics" });
    }
  });

  // Emotion tags endpoints
  app.get('/api/emotions', async (req, res) => {
    try {
      const emotions = await storage.getEmotionTags();
      res.json(emotions);
    } catch (error) {
      console.error("Error fetching emotions:", error);
      res.status(500).json({ message: "Failed to fetch emotions" });
    }
  });

  // Streak history endpoints
  app.get('/api/streak/:userId', requireAuth, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const limit = parseInt(req.query.limit as string) || 30;
      
      const streaks = await storage.getStreakHistory(userId, limit);
      res.json(streaks);
    } catch (error) {
      console.error("Error fetching streak history:", error);
      res.status(500).json({ message: "Failed to fetch streak history" });
    }
  });

  // Notification settings endpoints
  app.get('/api/notifications/:userId', requireAuth, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const settings = await storage.getUserNotificationSettings(userId);
      
      if (!settings) {
        // Create default settings if none exist
        const defaultSettings = await storage.updateUserNotificationSettings(userId, {});
        return res.json(defaultSettings);
      }
      
      res.json(settings);
    } catch (error) {
      console.error("Error fetching notification settings:", error);
      res.status(500).json({ message: "Failed to fetch notification settings" });
    }
  });

  app.put('/api/notifications/:userId', requireAuth, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const settings = await storage.updateUserNotificationSettings(userId, req.body);
      res.json(settings);
    } catch (error) {
      console.error("Error updating notification settings:", error);
      res.status(500).json({ message: "Failed to update notification settings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}