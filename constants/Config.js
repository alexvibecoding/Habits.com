// Environment Configuration
// This file contains all environment-specific variables

// ⚠️ IMPORTANT: Never commit this file with actual keys to version control
// Add this file to .gitignore

export const Config = {
  // Supabase Configuration
  SUPABASE_URL: 'https://idhxxrtwyporboigrtmz.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlkaHh4cnR3eXBvcmJvaWdydG16Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg2OTY5MDcsImV4cCI6MjA4NDI3MjkwN30.oCYa6jTwAjnJsqM0A6jd_WwtX2eLlJ1hZ7cZw3QYgDQ', // Replace with actual key
  
  // Google OAuth Configuration
  GOOGLE_WEB_CLIENT_ID: 'adept-shade-484307-t4', // Replace with actual ID
  GOOGLE_ANDROID_CLIENT_ID: 'adept-shade-484307-t4', // Optional
  GOOGLE_IOS_CLIENT_ID: 'adept-shade-484307-t4', // Optional
  
  // App Configuration
  APP_NAME: 'Habits.com',
  APP_VERSION: '1.0.0',
  
  // Points Configuration
  POINTS: {
    COMPLETE_HABIT: 10,
    PERFECT_DAY: 50,
    WEEK_STREAK: 100,
    TIMER_25_MIN: 5,
  },
};

// Validate configuration
export const validateConfig = () => {
  const errors = [];
  
  if (!Config.SUPABASE_URL) {
    errors.push('Missing SUPABASE_URL');
  }
  
  if (!Config.SUPABASE_ANON_KEY || Config.SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY_HERE') {
    errors.push('Missing or invalid SUPABASE_ANON_KEY');
  }
  
  if (errors.length > 0) {
    console.error('❌ Configuration errors:');
    errors.forEach(err => console.error(`  - ${err}`));
    console.error('\nPlease update constants/Config.js with your actual credentials');
    return false;
  }
  
  return true;
};

export default Config;