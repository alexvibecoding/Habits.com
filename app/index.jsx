// app/index.jsx - Welcome Screen
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { isAuthenticated, onboardingComplete, isLoading } = useApp();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated && onboardingComplete) {
        router.replace('/(tabs)');
      } else if (isAuthenticated && !onboardingComplete) {
        router.replace('/onboarding');
      }
    }
  }, [isLoading, isAuthenticated, onboardingComplete, router]);

  const handleGetStarted = () => {
    router.push('/signin');
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.logo, { backgroundColor: colors.primary }]}>
          <Ionicons name="checkmark" size={40} color={colors.background} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }
        ]}
      >
        {/* Quote */}
        <View style={styles.quoteContainer}>
          <Text style={[styles.quote, { color: colors.textPrimary }]}>
            Water cuts through stones
          </Text>
          <Text style={[styles.quoteSecondary, { color: colors.textSecondary }]}>
            Not because of its strength or force
          </Text>
          <Text style={[styles.quoteHighlight, { color: colors.primary }]}>
            It wins by returning every day
          </Text>
        </View>

        {/* Subtitle */}
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          This app is designed to help you do the same
        </Text>

        {/* Logo */}
        <View style={styles.logoSection}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Ionicons name="checkmark" size={40} color={colors.background} />
          </View>
          <Text style={[styles.appName, { color: colors.textPrimary }]}>HABITS.COM</Text>
        </View>
      </Animated.View>

      {/* Button */}
      <Animated.View style={{ opacity: fadeAnim }}>
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={handleGetStarted}
          activeOpacity={0.8}
        >
          <Text style={[styles.buttonText, { color: colors.textPrimary }]}>Welcome</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quoteContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  quote: {
    fontSize: 24,
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: 8,
  },
  quoteSecondary: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  quoteHighlight: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 50,
  },
  logoSection: {
    alignItems: 'center',
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 2,
  },
  button: {
    paddingHorizontal: 60,
    paddingVertical: 16,
    borderRadius: 30,
    borderWidth: 1,
    marginBottom: 50,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
