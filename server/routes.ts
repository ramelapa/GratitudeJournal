import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { configureSession, configurePassport, requireAuth, getCurrentUser } from "./auth";
import passport from 'passport';
import { insertGratitudeEntrySchema, insertUserProgressSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Configure authentication
  configureSession(app);
  configurePassport();

  // Authentication routes
  app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
  app.get('/auth/google/callback', 
    passport.authenticate('google', { failureRedirect: '/login' }),
    (req, res) => res.redirect('/')
  );

  app.get('/auth/facebook', passport.authenticate('facebook', { scope: ['email'] }));
  app.get('/auth/facebook/callback',
    passport.authenticate('facebook', { failureRedirect: '/login' }),
    (req, res) => res.redirect('/')
  );

  app.get('/auth/twitter', passport.authenticate('twitter'));
  app.get('/auth/twitter/callback',
    passport.authenticate('twitter', { failureRedirect: '/login' }),
    (req, res) => res.redirect('/')
  );

  app.get('/auth/apple', passport.authenticate('apple'));
  app.get('/auth/apple/callback',
    passport.authenticate('apple', { failureRedirect: '/login' }),
    (req, res) => res.redirect('/')
  );

  app.post('/auth/logout', (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ error: 'Logout failed' });
      res.json({ success: true });
    });
  });

  app.get('/auth/user', getCurrentUser, (req: any, res) => {
    if (req.currentUser) {
      res.json(req.currentUser);
    } else {
      res.status(401).json({ error: 'Not authenticated' });
    }
  });

  // Gratitude entry routes
  app.get("/api/gratitude/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const entries = await storage.getGratitudeEntries(userId, limit, offset);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch gratitude entries" });
    }
  });

  app.get("/api/gratitude/:userId/:date", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const date = req.params.date;
      
      const entries = await storage.getGratitudeEntriesByDate(userId, date);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch gratitude entries for date" });
    }
  });

  app.post("/api/gratitude", async (req, res) => {
    try {
      const validatedData = insertGratitudeEntrySchema.parse(req.body);
      const entry = await storage.createGratitudeEntry(validatedData);
      
      // Calculate points awarded
      const progress = await storage.getUserProgress(validatedData.userId);
      const today = new Date().toISOString().split('T')[0];
      const todayEntries = await storage.getGratitudeEntriesByDate(validatedData.userId, today);
      
      let pointsAwarded = 5; // Base points
      if (todayEntries.length === 1) {
        pointsAwarded += 10; // Daily bonus
        if (progress && progress.currentStreak > 1) {
          pointsAwarded += progress.currentStreak * 2; // Streak bonus
        }
      }
      
      res.json({ entry, pointsAwarded });
    } catch (error) {
      res.status(400).json({ message: "Invalid gratitude entry data" });
    }
  });

  app.put("/api/gratitude/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      const updatedEntry = await storage.updateGratitudeEntry(id, updates);
      if (!updatedEntry) {
        return res.status(404).json({ message: "Gratitude entry not found" });
      }
      
      res.json(updatedEntry);
    } catch (error) {
      res.status(500).json({ message: "Failed to update gratitude entry" });
    }
  });

  app.delete("/api/gratitude/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteGratitudeEntry(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Gratitude entry not found" });
      }
      
      res.json({ message: "Gratitude entry deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete gratitude entry" });
    }
  });

  app.put("/api/gratitude/:id/favorite", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updatedEntry = await storage.toggleFavoriteEntry(id);
      
      if (!updatedEntry) {
        return res.status(404).json({ message: "Gratitude entry not found" });
      }
      
      res.json(updatedEntry);
    } catch (error) {
      res.status(500).json({ message: "Failed to toggle favorite status" });
    }
  });

  // User progress routes
  app.get("/api/progress/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const progress = await storage.getUserProgress(userId);
      
      if (!progress) {
        return res.status(404).json({ message: "User progress not found" });
      }
      
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user progress" });
    }
  });

  app.put("/api/progress/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const updates = req.body;
      
      const updatedProgress = await storage.updateUserProgress(userId, updates);
      res.json(updatedProgress);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user progress" });
    }
  });

  // Category routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Daily prompt routes
  app.get("/api/prompts", async (req, res) => {
    try {
      const prompts = await storage.getDailyPrompts();
      res.json(prompts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch daily prompts" });
    }
  });

  app.get("/api/prompts/random", async (req, res) => {
    try {
      const prompt = await storage.getRandomPrompt();
      if (!prompt) {
        return res.status(404).json({ message: "No prompts available" });
      }
      res.json(prompt);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch random prompt" });
    }
  });

  // Motivational quote routes
  app.get("/api/quotes", async (req, res) => {
    try {
      const quotes = await storage.getMotivationalQuotes();
      res.json(quotes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch motivational quotes" });
    }
  });

  app.get("/api/quotes/random", async (req, res) => {
    try {
      const quote = await storage.getRandomQuote();
      if (!quote) {
        return res.status(404).json({ message: "No quotes available" });
      }
      res.json(quote);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch random quote" });
    }
  });

  // Analytics/Stats route
  app.get("/api/stats/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const entries = await storage.getGratitudeEntries(userId, 1000); // Get all entries for stats
      const progress = await storage.getUserProgress(userId);
      
      // Calculate category distribution
      const categoryStats = entries.reduce((acc, entry) => {
        acc[entry.category] = (acc[entry.category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Calculate weekly activity (last 7 days)
      const now = new Date();
      const weeklyActivity = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayEntries = entries.filter(entry => 
          entry.createdAt.toISOString().split('T')[0] === dateStr
        );
        weeklyActivity.push({
          date: dateStr,
          count: dayEntries.length,
          day: date.toLocaleDateString('en-US', { weekday: 'short' })
        });
      }

      // Find most frequent category
      const favoriteCategory = Object.entries(categoryStats)
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Personal';

      res.json({
        progress,
        categoryStats,
        weeklyActivity,
        favoriteCategory,
        totalEntries: entries.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
