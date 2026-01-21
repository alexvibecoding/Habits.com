// New Habit Screen with Theme Support
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
import { habitColors } from '../../constants/Colors';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { formatFrequencySummary, parseFrequency, serializeFrequency } from '../../utils/frequency';

const UNITS = [
  { id: 'min', label: 'Minutes' },
  { id: 'hour', label: 'Hours' },
  { id: 'times', label: 'Times' },
  { id: 'L', label: 'Liters' },
  { id: 'pages', label: 'Pages' },
  { id: 'steps', label: 'Steps' },
];

const ICONS = ['🏋️', '📖', '🧘', '💧', '😴', '📚', '🚶', '✍️', '💻', '🎨', '🎵', '🍎', '💊', '🧹', '📱'];

const FREQUENCIES = [
  { id: 'daily', label: 'Everyday' },
  { id: 'custom', label: 'Custom' },
];

export default function NewHabitScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const { addHabit } = useApp();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🎯');
  const [unit, setUnit] = useState('min');
  const [goal, setGoal] = useState('30');
  const [frequency, setFrequency] = useState('daily');
  const [customFrequency, setCustomFrequency] = useState(null);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showUnitPicker, setShowUnitPicker] = useState(false);

  useEffect(() => {
    if (!params?.customFrequency) return;
    const value = Array.isArray(params.customFrequency)
      ? params.customFrequency[0]
      : params.customFrequency;
    const parsed = parseFrequency(value);
    if (parsed.type === 'custom') {
      setCustomFrequency(parsed);
      setFrequency('custom');
    }
  }, [params?.customFrequency]);

  const handleFrequencyPress = (id) => {
    if (id === 'custom') {
      setFrequency('custom');
      router.push({
        pathname: '/custom-frequency',
        params: {
          initial: customFrequency ? JSON.stringify(customFrequency) : '',
        },
      });
      return;
    }

    setFrequency('daily');
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a habit name');
      return;
    }

    if (frequency === 'custom' && !customFrequency) {
      Alert.alert('Error', 'Please set a custom schedule');
      return;
    }

    const normalizedFrequency = frequency === 'custom'
      ? serializeFrequency(customFrequency)
      : 'daily';

    await addHabit({
      name: name.trim(),
      icon,
      unit,
      goal: parseInt(goal) || 1,
      frequency: normalizedFrequency,
      color: habitColors[Math.floor(Math.random() * habitColors.length)],
    });

    router.back();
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
        <Text style={[styles.title, { color: colors.textPrimary }]}>New Habit</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.iconSelector} onPress={() => setShowIconPicker(!showIconPicker)}>
          <Text style={styles.selectedIcon}>{icon}</Text>
          <Text style={[styles.iconLabel, { color: colors.textSecondary }]}>Tap to change</Text>
        </TouchableOpacity>

        {showIconPicker && (
          <View style={[styles.iconPicker, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {ICONS.map((i) => (
              <TouchableOpacity key={i} style={[styles.iconOption, icon === i && { backgroundColor: colors.surfaceLighter }]} onPress={() => { setIcon(i); setShowIconPicker(false); }}>
                <Text style={styles.iconOptionText}>{i}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Habit Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
            placeholder="e.g., Read, Workout, Meditate"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Goal</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="30"
              placeholderTextColor={colors.textMuted}
              value={goal}
              onChangeText={setGoal}
              keyboardType="numeric"
            />
          </View>

          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Unit</Text>
            <TouchableOpacity style={[styles.dropdown, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => setShowUnitPicker(!showUnitPicker)}>
              <Text style={[styles.dropdownText, { color: colors.textPrimary }]}>{UNITS.find(u => u.id === unit)?.label}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {showUnitPicker && (
          <View style={[styles.picker, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {UNITS.map((u) => (
              <TouchableOpacity key={u.id} style={[styles.pickerOption, { borderBottomColor: colors.border }]} onPress={() => { setUnit(u.id); setShowUnitPicker(false); }}>
                <Text style={[styles.pickerOptionText, { color: colors.textPrimary }, unit === u.id && { color: colors.primary, fontWeight: '600' }]}>{u.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Frequency</Text>
          <View style={styles.frequencyContainer}>
            {FREQUENCIES.map((f) => (
              <TouchableOpacity
                key={f.id}
                style={[
                  styles.frequencyOption,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  frequency === f.id && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => handleFrequencyPress(f.id)}
              >
                <Text style={[styles.frequencyText, { color: colors.textSecondary }, frequency === f.id && { color: colors.background, fontWeight: '500' }]}>{f.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {frequency === 'custom' && (
            <View style={styles.customSummary}>
              <Text style={[styles.customSummaryText, { color: colors.textSecondary }]}>
                {customFrequency ? formatFrequencySummary(customFrequency) : 'Set your custom schedule'}
              </Text>
              <TouchableOpacity onPress={() => handleFrequencyPress('custom')}>
                <Text style={[styles.customSummaryAction, { color: colors.primary }]}>
                  {customFrequency ? 'Edit' : 'Set'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={[styles.saveButton, { backgroundColor: colors.primary }]} onPress={handleSave} activeOpacity={0.8}>
          <Text style={[styles.saveText, { color: colors.background }]}>Save Habit</Text>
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
  contentContainer: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },
  iconSelector: { alignItems: 'center', marginBottom: 24 },
  selectedIcon: { fontSize: 60, marginBottom: 8 },
  iconLabel: { fontSize: 13 },
  iconPicker: { flexDirection: 'row', flexWrap: 'wrap', borderRadius: 16, padding: 12, marginBottom: 24, borderWidth: 1 },
  iconOption: { width: '20%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  iconOptionText: { fontSize: 28 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16 },
  row: { flexDirection: 'row' },
  dropdown: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14 },
  dropdownText: { fontSize: 16 },
  picker: { borderRadius: 12, borderWidth: 1, marginBottom: 20, overflow: 'hidden' },
  pickerOption: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  pickerOptionText: { fontSize: 16 },
  frequencyContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  frequencyOption: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  frequencyText: { fontSize: 14 },
  customSummary: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  customSummaryText: { fontSize: 13, flex: 1, paddingRight: 10 },
  customSummaryAction: { fontSize: 13, fontWeight: '600' },
  footer: { paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 30 },
  saveButton: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  saveText: { fontSize: 16, fontWeight: '600' },
});
