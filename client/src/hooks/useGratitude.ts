import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { localStorage } from "@/lib/localStorage";
import type { GratitudeEntry, InsertGratitudeEntry, UserProgress, Category, DailyPrompt } from "@shared/schema";

const MOCK_USER_ID = 1; // Since we don't have auth, use a fixed user ID

export function useGratitude() {
  const queryClient = useQueryClient();
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Gratitude entries query
  const entriesQuery = useQuery({
    queryKey: ['/api/gratitude', MOCK_USER_ID],
    queryFn: async () => {
      if (isOffline) {
        return localStorage.getGratitudeEntries();
      }
      const response = await fetch(`/api/gratitude/${MOCK_USER_ID}`);
      if (!response.ok) throw new Error('Failed to fetch entries');
      const entries = await response.json();
      // Sync with localStorage
      localStorage.saveGratitudeEntries(entries);
      return entries;
    },
  });

  // User progress query
  const progressQuery = useQuery({
    queryKey: ['/api/progress', MOCK_USER_ID],
    queryFn: async () => {
      if (isOffline) {
        return localStorage.getUserProgress() || {
          id: 1,
          userId: MOCK_USER_ID,
          currentStreak: 0,
          longestStreak: 0,
          totalEntries: 0,
          lastEntryDate: null,
          stats: null
        };
      }
      const response = await fetch(`/api/progress/${MOCK_USER_ID}`);
      if (!response.ok) {
        // Return default progress if not found
        return {
          id: 1,
          userId: MOCK_USER_ID,
          currentStreak: 0,
          longestStreak: 0,
          totalEntries: 0,
          lastEntryDate: null,
          stats: null
        };
      }
      const progress = await response.json();
      localStorage.saveUserProgress(progress);
      return progress;
    },
  });

  // Categories query
  const categoriesQuery = useQuery({
    queryKey: ['/api/categories'],
    queryFn: async () => {
      if (isOffline) {
        const cached = localStorage.getCategories();
        if (cached.length > 0) return cached;
        // Return default categories if offline and no cache
        return [
          { id: 1, name: "Family", icon: "fas fa-family", color: "#6B73FF" },
          { id: 2, name: "Career", icon: "fas fa-briefcase", color: "#4ECDC4" },
          { id: 3, name: "Health", icon: "fas fa-heart", color: "#FFB347" },
          { id: 4, name: "Personal", icon: "fas fa-smile", color: "#9C88FF" },
        ];
      }
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      const categories = await response.json();
      localStorage.saveCategories(categories);
      return categories;
    },
  });

  // Daily prompt query
  const promptQuery = useQuery({
    queryKey: ['/api/prompts/random'],
    queryFn: async () => {
      if (isOffline) {
        // Return a default prompt if offline
        return {
          id: 1,
          text: "What's something in your life that you're grateful for today?",
          category: "Personal",
          isActive: 1
        };
      }
      const response = await fetch('/api/prompts/random');
      if (!response.ok) throw new Error('Failed to fetch prompt');
      return response.json();
    },
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });

  // Stats query
  const statsQuery = useQuery({
    queryKey: ['/api/stats', MOCK_USER_ID],
    queryFn: async () => {
      if (isOffline) {
        const entries = localStorage.getGratitudeEntries();
        const progress = localStorage.getUserProgress();
        
        // Calculate basic stats from local data
        const categoryStats = entries.reduce((acc, entry) => {
          acc[entry.category] = (acc[entry.category] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const favoriteCategory = Object.entries(categoryStats)
          .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Personal';

        // Calculate weekly activity
        const now = new Date();
        const weeklyActivity = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          const dayEntries = entries.filter(entry => 
            new Date(entry.createdAt).toISOString().split('T')[0] === dateStr
          );
          weeklyActivity.push({
            date: dateStr,
            count: dayEntries.length,
            day: date.toLocaleDateString('en-US', { weekday: 'short' })
          });
        }

        return {
          progress,
          categoryStats,
          weeklyActivity,
          favoriteCategory,
          totalEntries: entries.length
        };
      }

      const response = await fetch(`/api/stats/${MOCK_USER_ID}`);
      if (!response.ok) throw new Error('Failed to fetch stats');
      return response.json();
    },
  });

  // Create entry mutation
  const createEntryMutation = useMutation({
    mutationFn: async (entry: InsertGratitudeEntry) => {
      if (isOffline) {
        // Create entry locally
        const newEntry: GratitudeEntry = {
          ...entry,
          id: Date.now(), // Use timestamp as ID for offline entries
          createdAt: new Date(),
          isFavorite: entry.isFavorite || 0
        };
        localStorage.addGratitudeEntry(newEntry);
        return { entry: newEntry, pointsAwarded: 15 }; // Base points for offline
      }

      const response = await apiRequest('POST', '/api/gratitude', entry);
      const result = await response.json();
      localStorage.addGratitudeEntry(result.entry || result);
      return result.pointsAwarded ? result : { entry: result, pointsAwarded: 15 };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/gratitude', MOCK_USER_ID] });
      queryClient.invalidateQueries({ queryKey: ['/api/progress', MOCK_USER_ID] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats', MOCK_USER_ID] });
    },
  });

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (entryId: number) => {
      if (isOffline) {
        const entries = localStorage.getGratitudeEntries();
        const entry = entries.find(e => e.id === entryId);
        if (entry) {
          const updatedEntry = { ...entry, isFavorite: entry.isFavorite === 1 ? 0 : 1 };
          localStorage.updateGratitudeEntry(entryId, updatedEntry);
          return updatedEntry;
        }
        throw new Error('Entry not found');
      }

      const response = await apiRequest('PUT', `/api/gratitude/${entryId}/favorite`);
      const updatedEntry = await response.json();
      localStorage.updateGratitudeEntry(entryId, updatedEntry);
      return updatedEntry;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/gratitude', MOCK_USER_ID] });
    },
  });

  return {
    entries: entriesQuery.data || [],
    progress: progressQuery.data,
    categories: categoriesQuery.data || [],
    dailyPrompt: promptQuery.data,
    stats: statsQuery.data,
    isLoading: entriesQuery.isLoading || progressQuery.isLoading,
    isOffline,
    createEntry: createEntryMutation.mutate,
    toggleFavorite: toggleFavoriteMutation.mutate,
    isCreating: createEntryMutation.isPending,
  };
}
