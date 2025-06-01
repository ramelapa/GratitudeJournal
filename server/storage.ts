import { 
  users, 
  gratitudeEntries, 
  userProgress, 
  categories, 
  dailyPrompts,
  motivationalQuotes,
  moodAnalytics,
  emotionTags,
  streakHistory,
  userNotificationSettings,
  type User, 
  type InsertUser,
  type GratitudeEntry,
  type InsertGratitudeEntry,
  type UserProgress,
  type InsertUserProgress,
  type Category,
  type InsertCategory,
  type DailyPrompt,
  type InsertDailyPrompt,
  type MotivationalQuote,
  type InsertMotivationalQuote,
  type MoodAnalytics,
  type InsertMoodAnalytics,
  type EmotionTag,
  type InsertEmotionTag,
  type StreakHistory,
  type InsertStreakHistory,
  type UserNotificationSettings,
  type InsertUserNotificationSettings
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Gratitude entry methods
  getGratitudeEntries(userId: number, limit?: number, offset?: number): Promise<GratitudeEntry[]>;
  getGratitudeEntriesByDate(userId: number, date: string): Promise<GratitudeEntry[]>;
  createGratitudeEntry(entry: InsertGratitudeEntry): Promise<GratitudeEntry>;
  updateGratitudeEntry(id: number, entry: Partial<InsertGratitudeEntry>): Promise<GratitudeEntry | undefined>;
  deleteGratitudeEntry(id: number): Promise<boolean>;
  toggleFavoriteEntry(id: number): Promise<GratitudeEntry | undefined>;

  // User progress methods
  getUserProgress(userId: number): Promise<UserProgress | undefined>;
  updateUserProgress(userId: number, progress: Partial<InsertUserProgress>): Promise<UserProgress>;

  // Category methods
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Daily prompt methods
  getDailyPrompts(): Promise<DailyPrompt[]>;
  getRandomPrompt(): Promise<DailyPrompt | undefined>;
  createDailyPrompt(prompt: InsertDailyPrompt): Promise<DailyPrompt>;

  // Motivational quote methods
  getMotivationalQuotes(): Promise<MotivationalQuote[]>;
  getRandomQuote(): Promise<MotivationalQuote | undefined>;
  createMotivationalQuote(quote: InsertMotivationalQuote): Promise<MotivationalQuote>;

  // Mood tracking methods
  getMoodAnalytics(userId: number, startDate?: string, endDate?: string): Promise<MoodAnalytics[]>;
  createMoodAnalytics(analytics: InsertMoodAnalytics): Promise<MoodAnalytics>;
  updateMoodAnalytics(userId: number, date: string): Promise<void>;

  // Emotion tag methods
  getEmotionTags(): Promise<EmotionTag[]>;
  createEmotionTag(tag: InsertEmotionTag): Promise<EmotionTag>;

  // Streak tracking methods
  getStreakHistory(userId: number, limit?: number): Promise<StreakHistory[]>;
  createStreakHistory(streak: InsertStreakHistory): Promise<StreakHistory>;
  updateStreakHistory(userId: number, date: string): Promise<void>;

  // Notification settings methods
  getUserNotificationSettings(userId: number): Promise<UserNotificationSettings | undefined>;
  updateUserNotificationSettings(userId: number, settings: Partial<InsertUserNotificationSettings>): Promise<UserNotificationSettings>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    
    // Create initial user progress
    await db.insert(userProgress).values({
      userId: user.id,
      currentStreak: 0,
      longestStreak: 0,
      totalEntries: 0,
      totalPoints: 0,
      level: 1,
      currentTheme: "default"
    });

    return user;
  }

  async getGratitudeEntries(userId: number, limit: number = 50, offset: number = 0): Promise<GratitudeEntry[]> {
    const entries = await db
      .select()
      .from(gratitudeEntries)
      .where(eq(gratitudeEntries.userId, userId))
      .orderBy(desc(gratitudeEntries.createdAt))
      .limit(limit)
      .offset(offset);
    return entries;
  }

  async getGratitudeEntriesByDate(userId: number, date: string): Promise<GratitudeEntry[]> {
    const entries = await db
      .select()
      .from(gratitudeEntries)
      .where(
        and(
          eq(gratitudeEntries.userId, userId),
          sql`DATE(${gratitudeEntries.createdAt}) = ${date}`
        )
      );
    return entries;
  }

  async createGratitudeEntry(insertEntry: InsertGratitudeEntry): Promise<GratitudeEntry> {
    const [entry] = await db
      .insert(gratitudeEntries)
      .values(insertEntry)
      .returning();

    // Update user progress
    await this.updateUserProgressAfterEntry(insertEntry.userId);

    return entry;
  }

  async updateGratitudeEntry(id: number, updates: Partial<InsertGratitudeEntry>): Promise<GratitudeEntry | undefined> {
    const [entry] = await db
      .update(gratitudeEntries)
      .set(updates)
      .where(eq(gratitudeEntries.id, id))
      .returning();
    return entry || undefined;
  }

  async deleteGratitudeEntry(id: number): Promise<boolean> {
    const result = await db
      .delete(gratitudeEntries)
      .where(eq(gratitudeEntries.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async toggleFavoriteEntry(id: number): Promise<GratitudeEntry | undefined> {
    const [entry] = await db
      .select()
      .from(gratitudeEntries)
      .where(eq(gratitudeEntries.id, id));
    
    if (!entry) return undefined;

    const [updatedEntry] = await db
      .update(gratitudeEntries)
      .set({ isFavorite: entry.isFavorite === 1 ? 0 : 1 })
      .where(eq(gratitudeEntries.id, id))
      .returning();

    return updatedEntry;
  }

  async getUserProgress(userId: number): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, userId));
    return progress || undefined;
  }

  async updateUserProgress(userId: number, updates: Partial<InsertUserProgress>): Promise<UserProgress> {
    const [progress] = await db
      .update(userProgress)
      .set(updates)
      .where(eq(userProgress.userId, userId))
      .returning();
    return progress;
  }

  private async updateUserProgressAfterEntry(userId: number): Promise<void> {
    const currentProgress = await this.getUserProgress(userId);
    const today = new Date().toISOString().split('T')[0];
    const todayEntries = await this.getGratitudeEntriesByDate(userId, today);
    
    let pointsEarned = 15; // Base points
    let newStreak = currentProgress?.currentStreak || 0;
    
    // First entry of the day bonus
    if (todayEntries.length === 1) {
      pointsEarned += 10;
      
      // Update streak
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      if (currentProgress?.lastEntryDate === yesterdayStr) {
        newStreak += 1;
      } else if (currentProgress?.lastEntryDate !== today) {
        newStreak = 1;
      }
      
      // Streak bonus
      if (newStreak >= 7) pointsEarned += 25;
      else if (newStreak >= 3) pointsEarned += 10;
    }

    const totalEntries = (currentProgress?.totalEntries || 0) + 1;
    const totalPoints = (currentProgress?.totalPoints || 0) + pointsEarned;
    const level = Math.floor(totalPoints / 100) + 1;
    const longestStreak = Math.max(newStreak, currentProgress?.longestStreak || 0);

    await this.updateUserProgress(userId, {
      currentStreak: newStreak,
      longestStreak,
      totalEntries,
      totalPoints,
      level,
      lastEntryDate: today
    });
  }

  async getCategories(): Promise<Category[]> {
    const allCategories = await db.select().from(categories);
    return allCategories;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(insertCategory)
      .returning();
    return category;
  }

  async getDailyPrompts(): Promise<DailyPrompt[]> {
    const prompts = await db
      .select()
      .from(dailyPrompts)
      .where(eq(dailyPrompts.isActive, 1));
    return prompts;
  }

  async getRandomPrompt(): Promise<DailyPrompt | undefined> {
    const prompts = await this.getDailyPrompts();
    if (prompts.length === 0) return undefined;
    return prompts[Math.floor(Math.random() * prompts.length)];
  }

  async createDailyPrompt(insertPrompt: InsertDailyPrompt): Promise<DailyPrompt> {
    const [prompt] = await db
      .insert(dailyPrompts)
      .values(insertPrompt)
      .returning();
    return prompt;
  }

  async getMotivationalQuotes(): Promise<MotivationalQuote[]> {
    const quotes = await db
      .select()
      .from(motivationalQuotes)
      .where(eq(motivationalQuotes.isActive, 1));
    return quotes;
  }

  async getRandomQuote(): Promise<MotivationalQuote | undefined> {
    const quotes = await this.getMotivationalQuotes();
    if (quotes.length === 0) return undefined;
    return quotes[Math.floor(Math.random() * quotes.length)];
  }

  async createMotivationalQuote(insertQuote: InsertMotivationalQuote): Promise<MotivationalQuote> {
    const [quote] = await db
      .insert(motivationalQuotes)
      .values(insertQuote)
      .returning();
    return quote;
  }

  // Mood tracking methods
  async getMoodAnalytics(userId: number, startDate?: string, endDate?: string): Promise<MoodAnalytics[]> {
    let conditions = [eq(moodAnalytics.userId, userId)];
    
    if (startDate) {
      conditions.push(gte(moodAnalytics.date, startDate));
    }
    if (endDate) {
      conditions.push(lte(moodAnalytics.date, endDate));
    }
    
    return await db
      .select()
      .from(moodAnalytics)
      .where(and(...conditions))
      .orderBy(desc(moodAnalytics.date));
  }

  async createMoodAnalytics(insertAnalytics: InsertMoodAnalytics): Promise<MoodAnalytics> {
    const [analytics] = await db
      .insert(moodAnalytics)
      .values(insertAnalytics)
      .returning();
    return analytics;
  }

  async updateMoodAnalytics(userId: number, date: string): Promise<void> {
    // Get all entries for the user on this date
    const entries = await this.getGratitudeEntriesByDate(userId, date);
    
    if (entries.length === 0) return;

    // Calculate averages
    const moodBeforeEntries = entries.filter(e => e.moodBefore !== null);
    const moodAfterEntries = entries.filter(e => e.moodAfter !== null);
    const energyEntries = entries.filter(e => e.energyLevel !== null);
    const stressEntries = entries.filter(e => e.stressLevel !== null);
    const sleepEntries = entries.filter(e => e.sleepQuality !== null);

    const avgMoodBefore = moodBeforeEntries.length > 0 
      ? Math.round(moodBeforeEntries.reduce((sum, e) => sum + (e.moodBefore || 0), 0) / moodBeforeEntries.length)
      : null;
    
    const avgMoodAfter = moodAfterEntries.length > 0
      ? Math.round(moodAfterEntries.reduce((sum, e) => sum + (e.moodAfter || 0), 0) / moodAfterEntries.length)
      : null;

    const avgEnergyLevel = energyEntries.length > 0
      ? Math.round(energyEntries.reduce((sum, e) => sum + (e.energyLevel || 0), 0) / energyEntries.length)
      : null;

    const avgStressLevel = stressEntries.length > 0
      ? Math.round(stressEntries.reduce((sum, e) => sum + (e.stressLevel || 0), 0) / stressEntries.length)
      : null;

    const avgSleepQuality = sleepEntries.length > 0
      ? Math.round(sleepEntries.reduce((sum, e) => sum + (e.sleepQuality || 0), 0) / sleepEntries.length)
      : null;

    const moodImprovement = (avgMoodBefore !== null && avgMoodAfter !== null)
      ? avgMoodAfter - avgMoodBefore
      : null;

    // Collect all emotions and find most common
    const allEmotions: string[] = [];
    entries.forEach(entry => {
      if (entry.emotions) {
        try {
          const emotions = JSON.parse(entry.emotions);
          if (Array.isArray(emotions)) {
            allEmotions.push(...emotions);
          }
        } catch (e) {
          // Skip invalid JSON
        }
      }
    });

    const emotionCounts = allEmotions.reduce((acc, emotion) => {
      acc[emotion] = (acc[emotion] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const dominantEmotions = Object.entries(emotionCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([emotion]) => emotion);

    // Update or create mood analytics entry
    await db
      .insert(moodAnalytics)
      .values({
        userId,
        date,
        avgMoodBefore,
        avgMoodAfter,
        avgEnergyLevel,
        avgStressLevel,
        avgSleepQuality,
        moodImprovement,
        dominantEmotions: JSON.stringify(dominantEmotions),
        entryCount: entries.length,
      })
      .onConflictDoUpdate({
        target: [moodAnalytics.userId, moodAnalytics.date],
        set: {
          avgMoodBefore,
          avgMoodAfter,
          avgEnergyLevel,
          avgStressLevel,
          avgSleepQuality,
          moodImprovement,
          dominantEmotions: JSON.stringify(dominantEmotions),
          entryCount: entries.length,
        },
      });
  }

  // Emotion tag methods
  async getEmotionTags(): Promise<EmotionTag[]> {
    return await db.select().from(emotionTags).where(eq(emotionTags.isActive, 1));
  }

  async createEmotionTag(insertTag: InsertEmotionTag): Promise<EmotionTag> {
    const [tag] = await db
      .insert(emotionTags)
      .values(insertTag)
      .returning();
    return tag;
  }

  // Streak tracking methods
  async getStreakHistory(userId: number, limit: number = 30): Promise<StreakHistory[]> {
    return await db
      .select()
      .from(streakHistory)
      .where(eq(streakHistory.userId, userId))
      .orderBy(desc(streakHistory.date))
      .limit(limit);
  }

  async createStreakHistory(insertStreak: InsertStreakHistory): Promise<StreakHistory> {
    const [streak] = await db
      .insert(streakHistory)
      .values(insertStreak)
      .returning();
    return streak;
  }

  async updateStreakHistory(userId: number, date: string): Promise<void> {
    // Get entries for this date
    const entries = await this.getGratitudeEntriesByDate(userId, date);
    const entryCount = entries.length;
    
    // Get previous day's streak to calculate current streak day
    const yesterday = new Date(date);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const [previousStreak] = await db
      .select()
      .from(streakHistory)
      .where(and(eq(streakHistory.userId, userId), eq(streakHistory.date, yesterdayStr)));
    
    const streakDay = (previousStreak && previousStreak.achieved === 1) 
      ? previousStreak.streakDay + 1 
      : 1;
    
    const achieved = entryCount > 0 ? 1 : 0;

    // Update or create streak entry
    await db
      .insert(streakHistory)
      .values({
        userId,
        date,
        entryCount,
        streakDay,
        achieved,
      })
      .onConflictDoUpdate({
        target: [streakHistory.userId, streakHistory.date],
        set: {
          entryCount,
          streakDay,
          achieved,
        },
      });
  }

  // Notification settings methods
  async getUserNotificationSettings(userId: number): Promise<UserNotificationSettings | undefined> {
    const [settings] = await db
      .select()
      .from(userNotificationSettings)
      .where(eq(userNotificationSettings.userId, userId));
    return settings;
  }

  async updateUserNotificationSettings(userId: number, updates: Partial<InsertUserNotificationSettings>): Promise<UserNotificationSettings> {
    // Try to update existing settings
    const [updated] = await db
      .update(userNotificationSettings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userNotificationSettings.userId, userId))
      .returning();

    if (updated) {
      return updated;
    }

    // If no existing settings, create new ones
    const [newSettings] = await db
      .insert(userNotificationSettings)
      .values({ userId, ...updates })
      .returning();
    
    return newSettings;
  }
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private gratitudeEntries: Map<number, GratitudeEntry>;
  private userProgress: Map<number, UserProgress>;
  private categories: Map<number, Category>;
  private dailyPrompts: Map<number, DailyPrompt>;
  private motivationalQuotes: Map<number, MotivationalQuote>;
  private currentUserId: number;
  private currentEntryId: number;
  private currentProgressId: number;
  private currentCategoryId: number;
  private currentPromptId: number;
  private currentQuoteId: number;

  constructor() {
    this.users = new Map();
    this.gratitudeEntries = new Map();
    this.userProgress = new Map();
    this.categories = new Map();
    this.dailyPrompts = new Map();
    this.motivationalQuotes = new Map();
    this.currentUserId = 1;
    this.currentEntryId = 1;
    this.currentProgressId = 1;
    this.currentCategoryId = 1;
    this.currentPromptId = 1;
    this.currentQuoteId = 1;

    // Initialize default data
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    const defaultCategories = [
      { name: "Family", icon: "fas fa-family", color: "#6B73FF" },
      { name: "Career", icon: "fas fa-briefcase", color: "#4ECDC4" },
      { name: "Health", icon: "fas fa-heart", color: "#FFB347" },
      { name: "Personal", icon: "fas fa-smile", color: "#9C88FF" },
      { name: "Nature", icon: "fas fa-leaf", color: "#50C878" },
      { name: "Learning", icon: "fas fa-book", color: "#FF6B9D" }
    ];

    defaultCategories.forEach(cat => {
      const category: Category = { ...cat, id: this.currentCategoryId++ };
      this.categories.set(category.id, category);
    });

    const defaultPrompts = [
      { text: "Think about a person who made you smile today. What did they do that brought you joy?", category: "Family", isActive: 1 },
      { text: "What's something in nature that you noticed and appreciated today?", category: "Nature", isActive: 1 },
      { text: "Reflect on a skill or ability you have that you're grateful for.", category: "Personal", isActive: 1 },
      { text: "What's a simple pleasure that you enjoyed today?", category: "Personal", isActive: 1 },
      { text: "Think about your health. What aspect are you most grateful for right now?", category: "Health", isActive: 1 },
      { text: "What's something you learned recently that you're thankful for?", category: "Learning", isActive: 1 },
      { text: "Who in your professional life are you grateful for and why?", category: "Career", isActive: 1 },
      { text: "What's a comfort or convenience in your life that you might take for granted?", category: "Personal", isActive: 1 }
    ];

    defaultPrompts.forEach(prompt => {
      const dailyPrompt: DailyPrompt = { 
        ...prompt, 
        id: this.currentPromptId++,
        category: prompt.category || null,
        isActive: prompt.isActive || 1
      };
      this.dailyPrompts.set(dailyPrompt.id, dailyPrompt);
    });

    // Initialize default motivational quotes
    const defaultQuotes = [
      { text: "Gratitude is not only the greatest of virtues but the parent of all others.", author: "Cicero", category: "wisdom" },
      { text: "The unthankful heart discovers no mercies; but the thankful heart will find, in every hour, some heavenly blessings.", author: "Henry Ward Beecher", category: "spirituality" },
      { text: "Gratitude turns what we have into enough.", author: "Anonymous", category: "contentment" },
      { text: "Be thankful for what you have; you'll end up having more.", author: "Oprah Winfrey", category: "abundance" },
      { text: "Gratitude is the healthiest of all human emotions.", author: "Zig Ziglar", category: "wellness" },
      { text: "As we express our gratitude, we must never forget that the highest appreciation is not to utter words, but to live by them.", author: "John F. Kennedy", category: "action" },
      { text: "Reflect upon your present blessings, of which every man has many - not on your past misfortunes, of which all men have some.", author: "Charles Dickens", category: "mindfulness" },
      { text: "Gratitude is a powerful catalyst for happiness. It's the spark that lights a fire of joy in your soul.", author: "Amy Collette", category: "happiness" },
      { text: "The more grateful I am, the more beauty I see.", author: "Mary Davis", category: "perspective" },
      { text: "Gratitude makes sense of our past, brings peace for today, and creates a vision for tomorrow.", author: "Melody Beattie", category: "peace" }
    ];

    defaultQuotes.forEach(quote => {
      const motivationalQuote: MotivationalQuote = { 
        ...quote, 
        id: this.currentQuoteId++,
        isActive: 1
      };
      this.motivationalQuotes.set(motivationalQuote.id, motivationalQuote);
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);

    // Initialize user progress
    const progress: UserProgress = {
      id: this.currentProgressId++,
      userId: id,
      currentStreak: 0,
      longestStreak: 0,
      totalEntries: 0,
      lastEntryDate: null,
      totalPoints: 0,
      level: 1,
      currentTheme: "default",
      stats: null
    };
    this.userProgress.set(progress.id, progress);

    return user;
  }

  // Gratitude entry methods
  async getGratitudeEntries(userId: number, limit: number = 50, offset: number = 0): Promise<GratitudeEntry[]> {
    const entries = Array.from(this.gratitudeEntries.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(offset, offset + limit);
    return entries;
  }

  async getGratitudeEntriesByDate(userId: number, date: string): Promise<GratitudeEntry[]> {
    return Array.from(this.gratitudeEntries.values())
      .filter(entry => 
        entry.userId === userId && 
        entry.createdAt.toISOString().split('T')[0] === date
      );
  }

  async createGratitudeEntry(insertEntry: InsertGratitudeEntry): Promise<GratitudeEntry> {
    const id = this.currentEntryId++;
    const entry: GratitudeEntry = {
      ...insertEntry,
      id,
      createdAt: new Date(),
      isFavorite: insertEntry.isFavorite || 0
    };
    this.gratitudeEntries.set(id, entry);

    // Update user progress and award points
    await this.updateUserProgressAfterEntry(insertEntry.userId);

    return entry;
  }

  async updateGratitudeEntry(id: number, updates: Partial<InsertGratitudeEntry>): Promise<GratitudeEntry | undefined> {
    const entry = this.gratitudeEntries.get(id);
    if (!entry) return undefined;

    const updatedEntry = { ...entry, ...updates };
    this.gratitudeEntries.set(id, updatedEntry);
    return updatedEntry;
  }

  async deleteGratitudeEntry(id: number): Promise<boolean> {
    return this.gratitudeEntries.delete(id);
  }

  async toggleFavoriteEntry(id: number): Promise<GratitudeEntry | undefined> {
    const entry = this.gratitudeEntries.get(id);
    if (!entry) return undefined;

    entry.isFavorite = entry.isFavorite === 1 ? 0 : 1;
    this.gratitudeEntries.set(id, entry);
    return entry;
  }

  // User progress methods
  async getUserProgress(userId: number): Promise<UserProgress | undefined> {
    return Array.from(this.userProgress.values()).find(progress => progress.userId === userId);
  }

  async updateUserProgress(userId: number, updates: Partial<InsertUserProgress>): Promise<UserProgress> {
    const existingProgress = await this.getUserProgress(userId);
    if (!existingProgress) {
      const newProgress: UserProgress = {
        id: this.currentProgressId++,
        userId,
        currentStreak: 0,
        longestStreak: 0,
        totalEntries: 0,
        lastEntryDate: null,
        totalPoints: 0,
        level: 1,
        currentTheme: "default",
        stats: null,
        ...updates
      };
      this.userProgress.set(newProgress.id, newProgress);
      return newProgress;
    }

    const updatedProgress = { ...existingProgress, ...updates };
    this.userProgress.set(existingProgress.id, updatedProgress);
    return updatedProgress;
  }

  private async updateUserProgressAfterEntry(userId: number): Promise<void> {
    const progress = await this.getUserProgress(userId);
    const today = new Date().toISOString().split('T')[0];
    
    if (!progress) return;

    const newTotalEntries = progress.totalEntries + 1;
    let newCurrentStreak = progress.currentStreak;
    let newLongestStreak = progress.longestStreak;
    let pointsAwarded = 5; // Base points for any entry
    let newTotalPoints = progress.totalPoints + pointsAwarded;
    let newLevel = progress.level;

    // Check if this is the first entry today
    const todayEntries = await this.getGratitudeEntriesByDate(userId, today);
    if (todayEntries.length === 1) { // First entry today
      pointsAwarded += 10; // Bonus for daily entry
      
      if (progress.lastEntryDate) {
        const lastDate = new Date(progress.lastEntryDate);
        const todayDate = new Date(today);
        const daysDiff = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

        if (daysDiff === 1) {
          // Consecutive day
          newCurrentStreak = progress.currentStreak + 1;
          pointsAwarded += newCurrentStreak * 2; // Streak bonus
        } else if (daysDiff > 1) {
          // Streak broken
          newCurrentStreak = 1;
        }
        // If daysDiff === 0, it's the same day, don't change streak
      } else {
        // First entry ever
        newCurrentStreak = 1;
      }

      newLongestStreak = Math.max(newLongestStreak, newCurrentStreak);
    }

    // Calculate new level (every 100 points = 1 level)
    newTotalPoints = progress.totalPoints + pointsAwarded;
    newLevel = Math.floor(newTotalPoints / 100) + 1;

    await this.updateUserProgress(userId, {
      totalEntries: newTotalEntries,
      currentStreak: newCurrentStreak,
      longestStreak: newLongestStreak,
      lastEntryDate: today,
      totalPoints: newTotalPoints,
      level: newLevel
    });
  }

  // Category methods
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = this.currentCategoryId++;
    const category: Category = { ...insertCategory, id };
    this.categories.set(id, category);
    return category;
  }

  // Daily prompt methods
  async getDailyPrompts(): Promise<DailyPrompt[]> {
    return Array.from(this.dailyPrompts.values()).filter(prompt => prompt.isActive === 1);
  }

  async getRandomPrompt(): Promise<DailyPrompt | undefined> {
    const activePrompts = await this.getDailyPrompts();
    if (activePrompts.length === 0) return undefined;
    
    const randomIndex = Math.floor(Math.random() * activePrompts.length);
    return activePrompts[randomIndex];
  }

  async createDailyPrompt(insertPrompt: InsertDailyPrompt): Promise<DailyPrompt> {
    const id = this.currentPromptId++;
    const prompt: DailyPrompt = { 
      ...insertPrompt, 
      id,
      category: insertPrompt.category || null,
      isActive: insertPrompt.isActive || 1
    };
    this.dailyPrompts.set(id, prompt);
    return prompt;
  }

  // Motivational quote methods
  async getMotivationalQuotes(): Promise<MotivationalQuote[]> {
    return Array.from(this.motivationalQuotes.values()).filter(quote => quote.isActive === 1);
  }

  async getRandomQuote(): Promise<MotivationalQuote | undefined> {
    const activeQuotes = await this.getMotivationalQuotes();
    if (activeQuotes.length === 0) return undefined;
    
    const randomIndex = Math.floor(Math.random() * activeQuotes.length);
    return activeQuotes[randomIndex];
  }

  async createMotivationalQuote(insertQuote: InsertMotivationalQuote): Promise<MotivationalQuote> {
    const id = this.currentQuoteId++;
    const quote: MotivationalQuote = { 
      ...insertQuote, 
      id,
      category: insertQuote.category || "general",
      isActive: insertQuote.isActive || 1
    };
    this.motivationalQuotes.set(id, quote);
    return quote;
  }
}

export const storage = new DatabaseStorage();
