// Onboarding Screen with Theme Support
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { habitColors } from '../constants/Colors';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import { clearAllData } from '../utils/storage';

const QUESTIONS = [
  {
    id: 'name',
    title: "What should we call you?",
    type: 'text',
    placeholder: 'Enter your name',
  },
  {
    id: 'goal',
    title: "What's your primary focus?",
    type: 'single',
    options: [
      { id: 'health', label: 'Health & Fitness', icon: '🏋️' },
      { id: 'learning', label: 'Learning & Growth', icon: '📚' },
      { id: 'productivity', label: 'Productivity', icon: '💼' },
      { id: 'mindfulness', label: 'Mindfulness & Wellness', icon: '🧘' },
      { id: 'financial', label: 'Financial Goals', icon: '💰' },
      { id: 'creative', label: 'Creative Skills', icon: '🎨' },
      { id: 'all', label: 'All-rounder', icon: '⚡' },
    ],
  },
  {
    id: 'experience',
    title: "Have you tracked habits before?",
    type: 'single',
    options: [
      { id: 'new', label: "Nope, I'm new to this", icon: '🌱' },
      { id: 'tried', label: 'Tried a few times', icon: '🌿' },
      { id: 'pro', label: "I'm a habit pro", icon: '🌳' },
    ],
  },
  {
    id: 'time',
    title: "How much time can you dedicate daily?",
    type: 'single',
    options: [
      { id: '15-30', label: '15-30 minutes', icon: '⏱️' },
      { id: '30-60', label: '30-60 minutes', icon: '⏱️' },
      { id: '1-2h', label: '1-2 hours', icon: '⏱️' },
      { id: '2+', label: '2+ hours', icon: '⏱️' },
    ],
  },
  {
    id: 'reminder',
    title: "When do you want daily reminders?",
    type: 'single',
    options: [
      { id: 'morning', label: 'Morning (6am - 9am)', icon: '🌅' },
      { id: 'midday', label: 'Midday (12pm - 2pm)', icon: '☀️' },
      { id: 'evening', label: 'Evening (5pm - 8pm)', icon: '🌆' },
      { id: 'night', label: 'Night (8pm - 11pm)', icon: '🌙' },
      { id: 'none', label: 'No reminders for now', icon: '📕' },
    ],
  },
  {
    id: 'habits',
    title: "Want to start with suggested habits?",
    type: 'multi',
    subtitle: 'Select as many as you want',
    options: [
      { id: 'workout', label: 'Workout', icon: '🏋️', unit: 'hour', goal: 1 },
      { id: 'read', label: 'Read', icon: '📖', unit: 'min', goal: 30 },
      { id: 'meditate', label: 'Meditate', icon: '🧘', unit: 'min', goal: 10 },
      { id: 'water', label: 'Drink Water', icon: '💧', unit: 'L', goal: 2 },
      { id: 'sleep', label: 'Sleep 8h', icon: '😴', unit: 'hour', goal: 8 },
      { id: 'study', label: 'Study', icon: '📚', unit: 'hour', goal: 2 },
      { id: 'walk', label: 'Walk', icon: '🚶', unit: 'steps', goal: 10000 },
      { id: 'journal', label: 'Journal', icon: '✍️', unit: 'min', goal: 10 },
    ],
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { completeOnboarding, addHabit } = useApp();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({
    name: '',
    goal: null,
    experience: null,
    time: null,
    reminder: null,
    habits: [],
  });

  const currentQuestion = QUESTIONS[currentStep];
  const isLastStep = currentStep === QUESTIONS.length - 1;

  const handleTextChange = (text) => {
    setAnswers({ ...answers, [currentQuestion.id]: text });
  };

  const handleSingleSelect = (optionId) => {
    setAnswers({ ...answers, [currentQuestion.id]: optionId });
  };

  const handleMultiSelect = (optionId) => {
    const current = answers.habits || [];
    if (current.includes(optionId)) {
      setAnswers({ ...answers, habits: current.filter(id => id !== optionId) });
    } else {
      setAnswers({ ...answers, habits: [...current, optionId] });
    }
  };

  const canProceed = () => {
    const answer = answers[currentQuestion.id];
    if (currentQuestion.type === 'text') return answer.trim().length > 0;
    if (currentQuestion.type === 'single') return answer !== null;
    if (currentQuestion.type === 'multi') return true;
    return true;
  };

  const handleNext = async () => {
    if (isLastStep) {
      try {
        const newUser = await completeOnboarding({
          name: answers.name,
          goal: answers.goal,
          experience: answers.experience,
          dailyTime: answers.time,
          reminderTime: answers.reminder,
        });

        const selectedHabits = QUESTIONS[5].options.filter(opt => 
          answers.habits.includes(opt.id)
        );
        
        for (const habit of selectedHabits) {
          await addHabit({
            name: habit.label,
            icon: habit.icon,
            unit: habit.unit,
            goal: habit.goal,
            color: habitColors[Math.floor(Math.random() * habitColors.length)],
          }, newUser.id);
        }

        router.replace('/(tabs)');
      } catch (error) {
        console.error('Onboarding error:', error);
        Alert.alert('Error', 'Failed to save. Please try again.');
      }
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    if (currentQuestion.type === 'multi') {
      handleNext();
    }
  };

  const handleResetApp = () => {
    Alert.alert(
      'Reset App Data',
      'This will clear local data and sign you out. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await supabase.auth.signOut();
              await clearAllData();
              router.replace('/signin');
            } catch (error) {
              console.error('Reset app error:', error);
              Alert.alert('Error', 'Failed to reset app data');
            }
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Ionicons name="checkmark" size={24} color={colors.background} />
          </View>
          <Text style={[styles.appName, { color: colors.textPrimary }]}>HABITS.COM</Text>
        </View>
      </View>

      {/* Progress */}
      <View style={styles.progressContainer}>
        <Text style={[styles.stepText, { color: colors.textSecondary }]}>Question {currentStep + 1} of {QUESTIONS.length}</Text>
        <View style={[styles.progressBar, { backgroundColor: colors.surfaceLighter }]}>
          <View style={[styles.progressFill, { width: `${((currentStep + 1) / QUESTIONS.length) * 100}%`, backgroundColor: colors.primary }]} />
        </View>
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        {/* Question */}
        <Text style={[styles.title, { color: colors.textPrimary }]}>{currentQuestion.title}</Text>
        {currentQuestion.subtitle && (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{currentQuestion.subtitle}</Text>
        )}

        {/* Text Input */}
        {currentQuestion.type === 'text' && (
          <View>
            <TextInput
              style={[styles.textInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder={currentQuestion.placeholder}
              placeholderTextColor={colors.textMuted}
              value={answers[currentQuestion.id]}
              onChangeText={handleTextChange}
              autoFocus
            />
            <TouchableOpacity style={styles.resetLink} onPress={handleResetApp}>
              <Text style={[styles.resetLinkText, { color: colors.textMuted }]}>Reset local data</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Single Select */}
        {currentQuestion.type === 'single' && (
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.option,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  answers[currentQuestion.id] === option.id && { borderColor: colors.primary, backgroundColor: colors.surfaceLight },
                ]}
                onPress={() => handleSingleSelect(option.id)}
              >
                <Text style={styles.optionIcon}>{option.icon}</Text>
                <Text style={[
                  styles.optionLabel,
                  { color: colors.textPrimary },
                  answers[currentQuestion.id] === option.id && { color: colors.primary, fontWeight: '500' },
                ]}>
                  {option.label}
                </Text>
                {answers[currentQuestion.id] === option.id && (
                  <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Multi Select */}
        {currentQuestion.type === 'multi' && (
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option) => {
              const isSelected = answers.habits.includes(option.id);
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.option,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    isSelected && { borderColor: colors.primary, backgroundColor: colors.surfaceLight },
                  ]}
                  onPress={() => handleMultiSelect(option.id)}
                >
                  <Text style={styles.optionIcon}>{option.icon}</Text>
                  <Text style={[
                    styles.optionLabel,
                    { color: colors.textPrimary },
                    isSelected && { color: colors.primary, fontWeight: '500' },
                  ]}>
                    {option.label}
                  </Text>
                  <View style={[
                    styles.multiCheckbox, 
                    { borderColor: colors.border },
                    isSelected && { backgroundColor: colors.primary, borderColor: colors.primary }
                  ]}>
                    {isSelected && <Ionicons name="checkmark" size={14} color={colors.background} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {currentStep > 0 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        )}
        
        <View style={styles.footerRight}>
          {currentQuestion.type === 'multi' && (
            <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
              <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={[styles.nextButton, { backgroundColor: colors.primary }, !canProceed() && styles.nextButtonDisabled]}
            onPress={handleNext}
            disabled={!canProceed()}
          >
            <Text style={[styles.nextText, { color: colors.background }]}>{isLastStep ? "Let's Go!" : 'Next'}</Text>
            <Ionicons name="arrow-forward" size={20} color={colors.background} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Made with love */}
      <Text style={[styles.madeWith, { color: colors.textMuted }]}>Made with Love to make u unstoppable</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  appName: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
  progressContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  stepText: {
    fontSize: 13,
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 18,
    marginTop: 16,
  },
  resetLink: {
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  resetLinkText: {
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  optionsContainer: {
    marginTop: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
  },
  optionIcon: {
    fontSize: 22,
    marginRight: 14,
  },
  optionLabel: {
    flex: 1,
    fontSize: 16,
  },
  multiCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backButton: {
    padding: 12,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  skipButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginRight: 12,
  },
  skipText: {
    fontSize: 15,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 25,
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  madeWith: {
    textAlign: 'center',
    fontSize: 12,
    paddingBottom: 20,
    fontStyle: 'italic',
  },
});
