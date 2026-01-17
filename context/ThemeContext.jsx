// Theme Context - Manages app-wide theming
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import ThemeColors, { habitColors, themeOptions } from '../constants/Colors';

const THEME_STORAGE_KEY = '@habits_theme';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Theme preference: 'system', 'dark', 'light', 'midnight', 'ocean', 'forest', 'sunset'
  const [themePreference, setThemePreference] = useState('system');
  const [isLoading, setIsLoading] = useState(true);
  
  // Get device color scheme
  const systemColorScheme = useColorScheme(); // 'light' or 'dark'

  // Load saved theme preference
  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (saved) {
        setThemePreference(saved);
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Save theme preference
  const saveThemePreference = async (preference) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, preference);
      setThemePreference(preference);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  // Get the actual theme to use based on preference
  const getActiveTheme = () => {
    if (themePreference === 'system') {
      // Follow system setting
      return systemColorScheme === 'light' ? 'light' : 'dark';
    }
    return themePreference;
  };

  const activeTheme = getActiveTheme();
  
  // Get the colors for the active theme
  const colors = ThemeColors[activeTheme] || ThemeColors.dark;

  // Check if a theme is premium
  const isPremiumTheme = (themeId) => {
    const option = themeOptions.find(t => t.id === themeId);
    return option?.premium || false;
  };

  // Set theme (with premium check handled by caller)
  const setTheme = (themeId) => {
    saveThemePreference(themeId);
  };

  // Toggle between dark and light (quick toggle)
  const toggleDarkMode = () => {
    const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
    saveThemePreference(newTheme);
  };

  // Context value
  const value = {
    // Current state
    themePreference,      // What user selected ('system', 'dark', etc.)
    activeTheme,          // What's actually being used
    colors,               // The color palette for current theme
    habitColors,          // Habit icon colors (shared)
    isDark: activeTheme !== 'light',
    isLoading,
    
    // Theme options
    themeOptions,
    availableThemes: Object.keys(ThemeColors),
    
    // Actions
    setTheme,
    toggleDarkMode,
    isPremiumTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;