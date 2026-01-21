// Notifications Settings Screen
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';

const STORAGE_KEY = '@habits_notifications';
const DEFAULT_DAILY_TIME = '09:00';
const DEFAULT_STREAK_TIME = '20:00';

const parseTime = (value) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hour = parseInt(match[1], 10);
  const minute = parseInt(match[2], 10);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
};

const ensureTime = (value, fallback) => (parseTime(value) ? value : fallback);

const requestPermissions = async () => {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') return true;
  const result = await Notifications.requestPermissionsAsync();
  return result.status === 'granted';
};

const setupChannel = async () => {
  await Notifications.setNotificationChannelAsync('reminders', {
    name: 'Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
  });
};

const scheduleNotifications = async (settings) => {
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (settings.dailyEnabled) {
    const daily = parseTime(settings.dailyTime);
    if (daily) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Daily Habits',
          body: 'You have habits to complete today.',
          sound: true,
        },
        trigger: { hour: daily.hour, minute: daily.minute, repeats: true },
      });
    }
  }

  if (settings.streakEnabled) {
    const streak = parseTime(settings.streakTime);
    if (streak) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Streak Warning',
          body: "Don’t break your streak today.",
          sound: true,
        },
        trigger: { hour: streak.hour, minute: streak.minute, repeats: true },
      });
    }
  }
};

export default function NotificationsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [dailyEnabled, setDailyEnabled] = useState(true);
  const [streakEnabled, setStreakEnabled] = useState(true);
  const [dailyTime, setDailyTime] = useState(DEFAULT_DAILY_TIME);
  const [streakTime, setStreakTime] = useState(DEFAULT_STREAK_TIME);

  useEffect(() => {
    const load = async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setDailyEnabled(Boolean(parsed.dailyEnabled));
          setStreakEnabled(Boolean(parsed.streakEnabled));
          setDailyTime(ensureTime(parsed.dailyTime || DEFAULT_DAILY_TIME, DEFAULT_DAILY_TIME));
          setStreakTime(ensureTime(parsed.streakTime || DEFAULT_STREAK_TIME, DEFAULT_STREAK_TIME));
        } catch (_error) {
          setDailyTime(DEFAULT_DAILY_TIME);
          setStreakTime(DEFAULT_STREAK_TIME);
        }
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    const daily = ensureTime(dailyTime, DEFAULT_DAILY_TIME);
    const streak = ensureTime(streakTime, DEFAULT_STREAK_TIME);
    setDailyTime(daily);
    setStreakTime(streak);

    const granted = await requestPermissions();
    if (!granted) {
      Alert.alert('Permission required', 'Enable notifications in system settings to continue.');
      return;
    }

    await setupChannel();

    const settings = {
      dailyEnabled,
      streakEnabled,
      dailyTime: daily,
      streakTime: streak,
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    await scheduleNotifications(settings);
    Alert.alert('Saved', 'Notifications updated');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Notifications</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>Daily reminder</Text>
          <Switch
            value={dailyEnabled}
            onValueChange={setDailyEnabled}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.background}
          />
        </View>
        <View style={styles.timeRow}>
          <Text style={[styles.timeLabel, { color: colors.textSecondary }]}>Time (HH:MM)</Text>
          <TextInput
            style={[styles.timeInput, { borderColor: colors.border, color: colors.textPrimary }]}
            value={dailyTime}
            onChangeText={setDailyTime}
            placeholder="09:00"
            placeholderTextColor={colors.textMuted}
            keyboardType="numbers-and-punctuation"
          />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>Streak warning</Text>
          <Switch
            value={streakEnabled}
            onValueChange={setStreakEnabled}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.background}
          />
        </View>
        <View style={styles.timeRow}>
          <Text style={[styles.timeLabel, { color: colors.textSecondary }]}>Time (HH:MM)</Text>
          <TextInput
            style={[styles.timeInput, { borderColor: colors.border, color: colors.textPrimary }]}
            value={streakTime}
            onChangeText={setStreakTime}
            placeholder="20:00"
            placeholderTextColor={colors.textMuted}
            keyboardType="numbers-and-punctuation"
          />
        </View>
      </View>

      <TouchableOpacity style={[styles.saveButton, { backgroundColor: colors.primary }]} onPress={handleSave}>
        <Text style={[styles.saveText, { color: colors.background }]}>Save Notifications</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 50, paddingBottom: 16 },
  title: { fontSize: 18, fontWeight: '600' },
  card: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 15, fontWeight: '600' },
  timeRow: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timeLabel: { fontSize: 13 },
  timeInput: { width: 90, borderWidth: 1, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 10, textAlign: 'center' },
  saveButton: { borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  saveText: { fontSize: 16, fontWeight: '600' },
});
