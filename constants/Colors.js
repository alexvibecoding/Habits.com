// Habits.com Color Themes
// Supports: Dark (AMOLED), Light, System, Custom

export const ThemeColors = {
  // ============== DARK THEME (AMOLED) ==============
  dark: {
    name: 'dark',
    label: 'Dark',
    icon: '🌙',
    
    // Base colors
    background: '#000000',
    surface: '#0A0A0A',
    surfaceLight: '#141414',
    surfaceLighter: '#1E1E1E',
    
    // Text colors
    textPrimary: '#FFFFFF',
    textSecondary: '#A0A0A0',
    textMuted: '#666666',
    
    // Accent colors
    primary: '#6366F1',
    primaryLight: '#818CF8',
    primaryDark: '#4F46E5',
    secondary: '#22D3EE',
    
    // Status colors
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    
    // Streak fire color
    streak: '#F97316',
    
    // Border
    border: '#2A2A2A',
    borderLight: '#3A3A3A',
    
    // Specific UI elements
    tabBar: '#0A0A0A',
    statusBar: 'light',
  },

  // ============== LIGHT THEME ==============
  light: {
    name: 'light',
    label: 'Light',
    icon: '☀️',
    
    // Base colors
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceLight: '#F1F5F9',
    surfaceLighter: '#E2E8F0',
    
    // Text colors
    textPrimary: '#0F172A',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    
    // Accent colors
    primary: '#6366F1',
    primaryLight: '#818CF8',
    primaryDark: '#4F46E5',
    secondary: '#0891B2',
    
    // Status colors
    success: '#16A34A',
    warning: '#D97706',
    error: '#DC2626',
    
    // Streak fire color
    streak: '#EA580C',
    
    // Border
    border: '#E2E8F0',
    borderLight: '#CBD5E1',
    
    // Specific UI elements
    tabBar: '#FFFFFF',
    statusBar: 'dark',
  },

  // ============== MIDNIGHT THEME ==============
  midnight: {
    name: 'midnight',
    label: 'Midnight',
    icon: '🌌',
    
    // Base colors
    background: '#0F0F1A',
    surface: '#1A1A2E',
    surfaceLight: '#252540',
    surfaceLighter: '#2E2E4A',
    
    // Text colors
    textPrimary: '#EEEEF0',
    textSecondary: '#9999AA',
    textMuted: '#666677',
    
    // Accent colors
    primary: '#7C3AED',
    primaryLight: '#A78BFA',
    primaryDark: '#5B21B6',
    secondary: '#06B6D4',
    
    // Status colors
    success: '#10B981',
    warning: '#FBBF24',
    error: '#F43F5E',
    
    // Streak fire color
    streak: '#FB923C',
    
    // Border
    border: '#2E2E4A',
    borderLight: '#3D3D5C',
    
    // Specific UI elements
    tabBar: '#1A1A2E',
    statusBar: 'light',
  },

  // ============== OCEAN THEME ==============
  ocean: {
    name: 'ocean',
    label: 'Ocean',
    icon: '🌊',
    
    // Base colors
    background: '#0A1628',
    surface: '#0F2137',
    surfaceLight: '#162D4A',
    surfaceLighter: '#1E3A5F',
    
    // Text colors
    textPrimary: '#F0F9FF',
    textSecondary: '#7DD3FC',
    textMuted: '#38BDF8',
    
    // Accent colors
    primary: '#0EA5E9',
    primaryLight: '#38BDF8',
    primaryDark: '#0284C7',
    secondary: '#2DD4BF',
    
    // Status colors
    success: '#34D399',
    warning: '#FCD34D',
    error: '#FB7185',
    
    // Streak fire color
    streak: '#FB923C',
    
    // Border
    border: '#1E3A5F',
    borderLight: '#2563EB',
    
    // Specific UI elements
    tabBar: '#0F2137',
    statusBar: 'light',
  },

  // ============== FOREST THEME ==============
  forest: {
    name: 'forest',
    label: 'Forest',
    icon: '🌲',
    
    // Base colors
    background: '#0A1410',
    surface: '#0F1F18',
    surfaceLight: '#162D23',
    surfaceLighter: '#1E3D2E',
    
    // Text colors
    textPrimary: '#ECFDF5',
    textSecondary: '#6EE7B7',
    textMuted: '#34D399',
    
    // Accent colors
    primary: '#10B981',
    primaryLight: '#34D399',
    primaryDark: '#059669',
    secondary: '#2DD4BF',
    
    // Status colors
    success: '#4ADE80',
    warning: '#FCD34D',
    error: '#FB7185',
    
    // Streak fire color
    streak: '#FB923C',
    
    // Border
    border: '#1E3D2E',
    borderLight: '#2D5A43',
    
    // Specific UI elements
    tabBar: '#0F1F18',
    statusBar: 'light',
  },

  // ============== SUNSET THEME ==============
  sunset: {
    name: 'sunset',
    label: 'Sunset',
    icon: '🌅',
    
    // Base colors
    background: '#1A0F0F',
    surface: '#2D1A1A',
    surfaceLight: '#3D2525',
    surfaceLighter: '#4D3030',
    
    // Text colors
    textPrimary: '#FFF7ED',
    textSecondary: '#FDBA74',
    textMuted: '#FB923C',
    
    // Accent colors
    primary: '#F97316',
    primaryLight: '#FB923C',
    primaryDark: '#EA580C',
    secondary: '#FBBF24',
    
    // Status colors
    success: '#4ADE80',
    warning: '#FCD34D',
    error: '#F43F5E',
    
    // Streak fire color
    streak: '#EF4444',
    
    // Border
    border: '#4D3030',
    borderLight: '#5D3A3A',
    
    // Specific UI elements
    tabBar: '#2D1A1A',
    statusBar: 'light',
  },
};

// Habit colors (shared across all themes)
export const habitColors = [
  '#6366F1', // Indigo
  '#22D3EE', // Cyan
  '#22C55E', // Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#EC4899', // Pink
  '#8B5CF6', // Violet
  '#14B8A6', // Teal
];

// Theme options for settings - ALL UNLOCKED
export const themeOptions = [
  { id: 'system', label: 'System', icon: '📱', description: 'Follow device setting' },
  { id: 'dark', label: 'Dark', icon: '🌙', description: 'AMOLED black' },
  { id: 'light', label: 'Light', icon: '☀️', description: 'Clean white' },
  { id: 'midnight', label: 'Midnight', icon: '🌌', description: 'Deep purple' },
  { id: 'ocean', label: 'Ocean', icon: '🌊', description: 'Blue depths' },
  { id: 'forest', label: 'Forest', icon: '🌲', description: 'Nature green' },
  { id: 'sunset', label: 'Sunset', icon: '🌅', description: 'Warm orange' },
];

// Default export for backwards compatibility
export const Colors = ThemeColors.dark;

export default ThemeColors;