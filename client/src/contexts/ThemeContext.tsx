import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'default' | 'ocean' | 'forest' | 'sunset' | 'lavender' | 'dark';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  themes: Array<{
    id: Theme;
    name: string;
    description: string;
    gradient: string;
    preview: string;
  }>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const themes = [
  {
    id: 'default' as Theme,
    name: 'Default',
    description: 'Clean and minimal',
    gradient: 'from-blue-50 via-white to-purple-50',
    preview: 'bg-gradient-to-r from-blue-100 to-purple-100'
  },
  {
    id: 'ocean' as Theme,
    name: 'Ocean',
    description: 'Calm and peaceful',
    gradient: 'from-blue-50 via-cyan-50 to-blue-100',
    preview: 'bg-gradient-to-r from-blue-200 to-cyan-200'
  },
  {
    id: 'forest' as Theme,
    name: 'Forest',
    description: 'Natural and grounding',
    gradient: 'from-green-50 via-emerald-50 to-green-100',
    preview: 'bg-gradient-to-r from-green-200 to-emerald-200'
  },
  {
    id: 'sunset' as Theme,
    name: 'Sunset',
    description: 'Warm and energizing',
    gradient: 'from-orange-50 via-pink-50 to-orange-100',
    preview: 'bg-gradient-to-r from-orange-200 to-pink-200'
  },
  {
    id: 'lavender' as Theme,
    name: 'Lavender',
    description: 'Soft and soothing',
    gradient: 'from-purple-50 via-pink-50 to-purple-100',
    preview: 'bg-gradient-to-r from-purple-200 to-pink-200'
  },
  {
    id: 'dark' as Theme,
    name: 'Dark',
    description: 'Easy on the eyes',
    gradient: 'from-gray-900 via-gray-800 to-gray-900',
    preview: 'bg-gradient-to-r from-gray-700 to-gray-600'
  }
];

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    // Safe initialization with localStorage check
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('gratitude-theme') as Theme;
      if (savedTheme && themes.find(t => t.id === savedTheme)) {
        return savedTheme;
      }
    }
    return 'default';
  });

  useEffect(() => {
    // Apply theme to document
    const root = document.documentElement;
    
    // Remove all theme classes
    themes.forEach(t => {
      root.classList.remove(t.id);
      root.removeAttribute(`data-theme`);
    });
    
    // Add current theme
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme !== 'default') {
      root.setAttribute('data-theme', theme);
    }
    
    // Save theme to localStorage (only if window is available)
    if (typeof window !== 'undefined') {
      localStorage.setItem('gratitude-theme', theme);
    }
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}