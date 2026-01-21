import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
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
import { useTheme } from '../context/ThemeContext';
import { parseFrequency } from '../utils/frequency';

const WEEK_DAYS = [
  { id: 1, label: 'M' },
  { id: 2, label: 'Tu' },
  { id: 3, label: 'W' },
  { id: 4, label: 'Th' },
  { id: 5, label: 'F' },
  { id: 6, label: 'Sa' },
  { id: 0, label: 'Su' },
];

const MONTH_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const clampInterval = (value) => {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

export default function CustomFrequencyScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const today = useMemo(() => new Date(), []);
  const todayString = useMemo(() => today.toISOString().split('T')[0], [today]);

  const initialFrequency = useMemo(() => {
    if (!params?.initial) return null;
    const value = Array.isArray(params.initial) ? params.initial[0] : params.initial;
    return parseFrequency(value);
  }, [params?.initial]);

  const [mode, setMode] = useState(initialFrequency?.mode || 'everyDays');
  const [dayInterval, setDayInterval] = useState(String(initialFrequency?.interval || 1));
  const [weekInterval, setWeekInterval] = useState(String(initialFrequency?.interval || 1));
  const [monthInterval, setMonthInterval] = useState(String(initialFrequency?.interval || 1));
  const [weekDays, setWeekDays] = useState(
    initialFrequency?.days?.length ? initialFrequency.days : [today.getDay()]
  );
  const [monthDays, setMonthDays] = useState(
    initialFrequency?.dates?.length ? initialFrequency.dates : [today.getDate()]
  );

  const monthData = useMemo(() => {
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startOffset = firstDay.getDay();
    const slots = [];

    for (let i = 0; i < startOffset; i++) {
      slots.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      slots.push(day);
    }

    return {
      label: new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      slots,
    };
  }, [today]);

  const toggleWeekDay = (dayId) => {
    setWeekDays((prev) => (
      prev.includes(dayId)
        ? prev.filter((d) => d !== dayId)
        : [...prev, dayId].sort((a, b) => a - b)
    ));
  };

  const toggleMonthDay = (day) => {
    setMonthDays((prev) => (
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => a - b)
    ));
  };

  const handleSave = () => {
    if (mode === 'weekly' && weekDays.length === 0) {
      Alert.alert('Error', 'Please select at least one weekday');
      return;
    }

    if (mode === 'monthly' && monthDays.length === 0) {
      Alert.alert('Error', 'Please select at least one date');
      return;
    }

    const payload = {
      type: 'custom',
      mode,
      interval: clampInterval(mode === 'everyDays' ? dayInterval : mode === 'weekly' ? weekInterval : monthInterval),
      startDate: todayString,
    };

    if (mode === 'weekly') {
      payload.days = weekDays;
    }

    if (mode === 'monthly') {
      payload.dates = monthDays;
    }

    router.replace({
      pathname: '/(tabs)/newhabit',
      params: { customFrequency: JSON.stringify(payload) },
    });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Custom Schedule</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <TouchableOpacity
          style={[
            styles.optionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            mode === 'everyDays' && { borderColor: colors.primary },
          ]}
          onPress={() => setMode('everyDays')}
          activeOpacity={0.8}
        >
          <View style={styles.optionRow}>
            <View style={[styles.radio, { borderColor: colors.border }, mode === 'everyDays' && { backgroundColor: colors.primary, borderColor: colors.primary }]} />
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>Every</Text>
            <TextInput
              style={[styles.inlineInput, { borderColor: colors.border, color: colors.textPrimary }]}
              value={dayInterval}
              onChangeText={setDayInterval}
              keyboardType="number-pad"
              onFocus={() => setMode('everyDays')}
              maxLength={3}
            />
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>day(s)</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.optionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            mode === 'weekly' && { borderColor: colors.primary },
          ]}
          onPress={() => setMode('weekly')}
          activeOpacity={0.8}
        >
          <View style={styles.optionRow}>
            <View style={[styles.radio, { borderColor: colors.border }, mode === 'weekly' && { backgroundColor: colors.primary, borderColor: colors.primary }]} />
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>Every</Text>
            <TextInput
              style={[styles.inlineInput, { borderColor: colors.border, color: colors.textPrimary }]}
              value={weekInterval}
              onChangeText={setWeekInterval}
              keyboardType="number-pad"
              onFocus={() => setMode('weekly')}
              maxLength={3}
            />
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>week(s)</Text>
          </View>
          {mode === 'weekly' && (
            <View style={styles.weekDaysRow}>
              {WEEK_DAYS.map((day) => {
                const selected = weekDays.includes(day.id);
                return (
                  <TouchableOpacity
                    key={day.id}
                    style={[
                      styles.dayChip,
                      { borderColor: colors.border, backgroundColor: colors.surfaceLight },
                      selected && { backgroundColor: colors.primary, borderColor: colors.primary },
                    ]}
                    onPress={() => toggleWeekDay(day.id)}
                  >
                    <Text style={[
                      styles.dayChipText,
                      { color: colors.textSecondary },
                      selected && { color: colors.background, fontWeight: '600' },
                    ]}>
                      {day.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.optionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            mode === 'monthly' && { borderColor: colors.primary },
          ]}
          onPress={() => setMode('monthly')}
          activeOpacity={0.8}
        >
          <View style={styles.optionRow}>
            <View style={[styles.radio, { borderColor: colors.border }, mode === 'monthly' && { backgroundColor: colors.primary, borderColor: colors.primary }]} />
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>Every</Text>
            <TextInput
              style={[styles.inlineInput, { borderColor: colors.border, color: colors.textPrimary }]}
              value={monthInterval}
              onChangeText={setMonthInterval}
              keyboardType="number-pad"
              onFocus={() => setMode('monthly')}
              maxLength={3}
            />
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>month(s)</Text>
          </View>
          {mode === 'monthly' && (
            <View style={styles.monthBlock}>
              <Text style={[styles.monthLabel, { color: colors.textSecondary }]}>{monthData.label}</Text>
              <View style={styles.calendarHeader}>
                {MONTH_HEADERS.map((label) => (
                  <Text key={label} style={[styles.calendarHeaderText, { color: colors.textMuted }]}>{label}</Text>
                ))}
              </View>
              <View style={styles.calendarGrid}>
                {monthData.slots.map((day, index) => {
                  if (!day) {
                    return <View key={`empty-${index}`} style={styles.calendarCell} />;
                  }
                  const selected = monthDays.includes(day);
                  return (
                    <TouchableOpacity
                      key={day}
                      style={[
                        styles.calendarCell,
                        { borderColor: colors.border, backgroundColor: colors.surfaceLight },
                        selected && { backgroundColor: colors.primary, borderColor: colors.primary },
                      ]}
                      onPress={() => toggleMonthDay(day)}
                    >
                      <Text style={[
                        styles.calendarCellText,
                        { color: colors.textSecondary },
                        selected && { color: colors.background, fontWeight: '600' },
                      ]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={[styles.saveButton, { backgroundColor: colors.primary }]} onPress={handleSave} activeOpacity={0.8}>
          <Text style={[styles.saveText, { color: colors.background }]}>Save Schedule</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 16 },
  title: { fontSize: 18, fontWeight: '600' },
  content: { flex: 1 },
  contentContainer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 30 },
  optionCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  optionRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, marginRight: 10 },
  optionLabel: { fontSize: 15, fontWeight: '500' },
  inlineInput: { minWidth: 56, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderRadius: 10, marginHorizontal: 8, textAlign: 'center', fontSize: 15 },
  weekDaysRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  dayChip: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  dayChipText: { fontSize: 13 },
  monthBlock: { marginTop: 16 },
  monthLabel: { fontSize: 13, fontWeight: '600', marginBottom: 10 },
  calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  calendarHeaderText: { width: 32, textAlign: 'center', fontSize: 12 },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calendarCell: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', margin: 2 },
  calendarCellText: { fontSize: 12 },
  footer: { paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 30 },
  saveButton: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  saveText: { fontSize: 16, fontWeight: '600' },
});
