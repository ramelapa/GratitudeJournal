import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name"),
  profileImage: text("profile_image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Sessions table for storing user sessions
export const sessions = pgTable("sessions", {
  sid: text("sid").primaryKey(),
  sess: jsonb("sess").notNull(),
  expire: timestamp("expire").notNull(),
});

export const gratitudeEntries = pgTable("gratitude_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  moodBefore: integer("mood_before"), // 1-10 scale
  moodAfter: integer("mood_after"), // 1-10 scale
  emotions: text("emotions"), // JSON array of emotion tags
  energyLevel: integer("energy_level"), // 1-10 scale
  stressLevel: integer("stress_level"), // 1-10 scale
  sleepQuality: integer("sleep_quality"), // 1-10 scale (previous night)
  createdAt: timestamp("created_at").defaultNow().notNull(),
  isFavorite: integer("is_favorite").default(0).notNull(), // 0 for false, 1 for true
});

export const userProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  currentStreak: integer("current_streak").default(0).notNull(),
  longestStreak: integer("longest_streak").default(0).notNull(),
  totalEntries: integer("total_entries").default(0).notNull(),
  lastEntryDate: text("last_entry_date"), // YYYY-MM-DD format
  totalPoints: integer("total_points").default(0).notNull(),
  level: integer("level").default(1).notNull(),
  currentTheme: text("current_theme").default("default").notNull(),
  stats: jsonb("stats"), // For additional statistics
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
});

export const dailyPrompts = pgTable("daily_prompts", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  category: text("category"),
  isActive: integer("is_active").default(1).notNull(),
});

export const motivationalQuotes = pgTable("motivational_quotes", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  author: text("author").notNull(),
  category: text("category").default("general").notNull(),
  isActive: integer("is_active").default(1).notNull(),
});

export const userNotificationSettings = pgTable("user_notification_settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  reminderEnabled: integer("reminder_enabled").default(1).notNull(), // 0 for false, 1 for true
  reminderTime: text("reminder_time").default("20:00").notNull(), // HH:MM format
  reminderDays: text("reminder_days").default("1,2,3,4,5,6,7").notNull(), // comma-separated day numbers (1=Monday)
  streakGoal: integer("streak_goal").default(7).notNull(),
  pushNotifications: integer("push_notifications").default(1).notNull(),
  emailNotifications: integer("email_notifications").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const streakHistory = pgTable("streak_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD format
  entryCount: integer("entry_count").default(0).notNull(),
  streakDay: integer("streak_day").notNull(), // which day in the streak (1, 2, 3, etc.)
  achieved: integer("achieved").default(1).notNull(), // 0 for missed, 1 for achieved
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const moodAnalytics = pgTable("mood_analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD format
  avgMoodBefore: integer("avg_mood_before"), // daily average mood before gratitude
  avgMoodAfter: integer("avg_mood_after"), // daily average mood after gratitude
  avgEnergyLevel: integer("avg_energy_level"), // daily average energy level
  avgStressLevel: integer("avg_stress_level"), // daily average stress level
  avgSleepQuality: integer("avg_sleep_quality"), // daily average sleep quality
  moodImprovement: integer("mood_improvement"), // difference between before and after
  dominantEmotions: text("dominant_emotions"), // JSON array of most common emotions
  entryCount: integer("entry_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const emotionTags = pgTable("emotion_tags", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  category: text("category").notNull(), // positive, negative, neutral
  color: text("color").notNull(),
  icon: text("icon").notNull(),
  isActive: integer("is_active").default(1).notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});
export const insertGratitudeEntrySchema = createInsertSchema(gratitudeEntries).omit({ 
  id: true, 
  createdAt: true 
});
export const insertUserProgressSchema = createInsertSchema(userProgress).omit({ id: true });
export const insertCategorySchema = createInsertSchema(categories).omit({ id: true });
export const insertDailyPromptSchema = createInsertSchema(dailyPrompts).omit({ id: true });
export const insertMotivationalQuoteSchema = createInsertSchema(motivationalQuotes).omit({ id: true });
export const insertUserNotificationSettingsSchema = createInsertSchema(userNotificationSettings).omit({ id: true, createdAt: true, updatedAt: true });
export const insertStreakHistorySchema = createInsertSchema(streakHistory).omit({ id: true, createdAt: true });
export const insertMoodAnalyticsSchema = createInsertSchema(moodAnalytics).omit({ id: true, createdAt: true });
export const insertEmotionTagSchema = createInsertSchema(emotionTags).omit({ id: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type GratitudeEntry = typeof gratitudeEntries.$inferSelect;
export type InsertGratitudeEntry = z.infer<typeof insertGratitudeEntrySchema>;

export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type DailyPrompt = typeof dailyPrompts.$inferSelect;
export type InsertDailyPrompt = z.infer<typeof insertDailyPromptSchema>;

export type MotivationalQuote = typeof motivationalQuotes.$inferSelect;
export type InsertMotivationalQuote = z.infer<typeof insertMotivationalQuoteSchema>;

export type UserNotificationSettings = typeof userNotificationSettings.$inferSelect;
export type InsertUserNotificationSettings = z.infer<typeof insertUserNotificationSettingsSchema>;

export type StreakHistory = typeof streakHistory.$inferSelect;
export type InsertStreakHistory = z.infer<typeof insertStreakHistorySchema>;

export type MoodAnalytics = typeof moodAnalytics.$inferSelect;
export type InsertMoodAnalytics = z.infer<typeof insertMoodAnalyticsSchema>;

export type EmotionTag = typeof emotionTags.$inferSelect;
export type InsertEmotionTag = z.infer<typeof insertEmotionTagSchema>;

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  gratitudeEntries: many(gratitudeEntries),
  progress: one(userProgress, {
    fields: [users.id],
    references: [userProgress.userId],
  }),
}));

export const gratitudeEntriesRelations = relations(gratitudeEntries, ({ one }) => ({
  user: one(users, {
    fields: [gratitudeEntries.userId],
    references: [users.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
}));
