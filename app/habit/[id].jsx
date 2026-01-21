// Habit Detail Screen with Inline Editing
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import ProgressBar from '../../components/ProgressBar';
import { habitColors } from '../../constants/Colors';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { calculateCompletionRate, calculateStreak } from '../../utils/points';

const TIME_RANGES = [
  { id: '7days', label: '7 Days', days: 7 },
  { id: '1month', label: '1 Month', days: 30 },
  { id: '90days', label: '90 Days', days: 90 },
  { id: '1year', label: '1 Year', days: 365 },
  { id: 'lifetime', label: 'Lifetime', days: 9999 },
];

const UNITS = [
  { id: 'min', label: 'Minutes' },
  { id: 'hour', label: 'Hours' },
  { id: 'times', label: 'Times' },
  { id: 'L', label: 'Liters' },
  { id: 'pages', label: 'Pages' },
  { id: 'steps', label: 'Steps' },
];

const ICONS = ['🏋️', '📖', '🧘', '💧', '😴', '📚', '🚶', '✏️', '💻', '🎨', '🎵', '🎮', '💊', '🧹', '📱'];

export default function HabitDetailScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams();
  const { habits, logs, deleteHabit, updateHabit } = useApp();
  const [selectedRange, setSelectedRange] = useState('7days');
  const [isEditing, setIsEditing] = useState(false);
  
  // Edit state
  const [editName, setEditName] = useState('');
  const [editIcon, setEditIcon] = useState('');
  const [editGoal, setEditGoal] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editColor, setEditColor] = useState('');
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showUnitPicker, setShowUnitPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const habit = habits.find(h => h.id === id);

  if (!habit) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFound}>
          <Text style={[styles.notFoundText, { color: colors.textSecondary }]}>Habit not found</Text>
        </View>
      </View>
    );
  }

  const streak = calculateStreak(logs, habit);
  const currentRange = TIME_RANGES.find(r => r.id === selectedRange);
  const completionRate = calculateCompletionRate(logs, habit, currentRange.days);

  const generateCalendarData = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    const days = [];
    
    for (let i = 0; i < startingDay; i++) days.push({ empty: true });
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateString = date.toISOString().split('T')[0];
      const completed = logs[dateString]?.[id]?.completed || false;
      const isToday = dateString === today.toISOString().split('T')[0];
      const isFuture = date > today;
      days.push({ day, completed, isToday, isFuture });
    }
    return days;
  };

  const calendarDays = generateCalendarData();
  const monthName = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const handleDelete = () => {
    Alert.alert('Delete Habit', `Are you sure you want to delete "${habit.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteHabit(id); router.back(); } },
    ]);
  };

  const startEditing = () => {
    setEditName(habit.name);
    setEditIcon(habit.icon);
    setEditGoal(habit.goal.toString());
    setEditUnit(habit.unit);
    setEditColor(habit.color || '#6366F1');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setShowIconPicker(false);
    setShowUnitPicker(false);
    setShowColorPicker(false);
  };

  const saveEditing = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Please enter a habit name');
      return;
    }

    await updateHabit(id, {
      name: editName.trim(),
      icon: editIcon,
      unit: editUnit,
      goal: parseInt(editGoal) || 1,
      color: editColor,
    });

    setIsEditing(false);
    setShowIconPicker(false);
    setShowUnitPicker(false);
    setShowColorPicker(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Text style={styles.habitIcon}>{isEditing ? editIcon : habit.icon}</Text>
          <Text style={[styles.habitName, { color: colors.textPrimary }]}>
            {isEditing ? editName : habit.name}
          </Text>
        </View>
        {!isEditing ? (
          <TouchableOpacity onPress={startEditing}>
            <Ionicons name="pencil" size={22} color={colors.primary} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={handleDelete}>
            <Ionicons name="trash-outline" size={22} color={colors.error} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content}>
        {isEditing ? (
          // EDIT MODE
          <View style={styles.editSection}>
            {/* Icon Selector */}
            <TouchableOpacity 
              style={styles.iconSelector} 
              onPress={() => setShowIconPicker(!showIconPicker)}
            >
              <Text style={styles.selectedIcon}>{editIcon}</Text>
              <Text style={[styles.iconLabel, { color: colors.textSecondary }]}>Tap to change icon</Text>
            </TouchableOpacity>

            {showIconPicker && (
              <View style={[styles.iconPicker, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {ICONS.map((i) => (
                  <TouchableOpacity 
                    key={i} 
                    style={[styles.iconOption, editIcon === i && { backgroundColor: colors.surfaceLighter }]} 
                    onPress={() => { setEditIcon(i); setShowIconPicker(false); }}
                  >
                    <Text style={styles.iconOptionText}>{i}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Color Selector */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Habit Color</Text>
              <TouchableOpacity 
                style={[styles.colorSelector, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => setShowColorPicker(!showColorPicker)}
              >
                <View style={[styles.colorPreview, { backgroundColor: editColor }]} />
                <Text style={[styles.colorText, { color: colors.textPrimary }]}>Selected Color</Text>
                <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {showColorPicker && (
              <View style={[styles.colorPicker, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {habitColors.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.colorOption, editColor === c && { borderColor: colors.primary, borderWidth: 3 }]}
                    onPress={() => { setEditColor(c); setShowColorPicker(false); }}
                  >
                    <View style={[styles.colorOptionInner, { backgroundColor: c }]} />
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Name Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Habit Name</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
                value={editName}
                onChangeText={setEditName}
                placeholder="Enter habit name"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            {/* Goal and Unit */}
            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Goal</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
                  value={editGoal}
                  onChangeText={setEditGoal}
                  keyboardType="numeric"
                  placeholder="30"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Unit</Text>
                <TouchableOpacity 
                  style={[styles.dropdown, { backgroundColor: colors.surface, borderColor: colors.border }]} 
                  onPress={() => setShowUnitPicker(!showUnitPicker)}
                >
                  <Text style={[styles.dropdownText, { color: colors.textPrimary }]}>
                    {UNITS.find(u => u.id === editUnit)?.label}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>

            {showUnitPicker && (
              <View style={[styles.picker, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {UNITS.map((u) => (
                  <TouchableOpacity 
                    key={u.id} 
                    style={[styles.pickerOption, { borderBottomColor: colors.border }]} 
                    onPress={() => { setEditUnit(u.id); setShowUnitPicker(false); }}
                  >
                    <Text style={[
                      styles.pickerOptionText, 
                      { color: colors.textPrimary }, 
                      editUnit === u.id && { color: colors.primary, fontWeight: '600' }
                    ]}>
                      {u.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Save/Cancel Buttons */}
            <View style={styles.editButtons}>
              <TouchableOpacity 
                style={[styles.cancelButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={cancelEditing}
              >
                <Text style={[styles.cancelButtonText, { color: colors.textPrimary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.saveButton, { backgroundColor: colors.primary }]}
                onPress={saveEditing}
              >
                <Text style={[styles.saveButtonText, { color: colors.background }]}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          // VIEW MODE
          <>
            <View style={[styles.streakCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={[styles.streakNumber, { color: colors.streak }]}>{streak}</Text>
              <Text style={[styles.streakLabel, { color: colors.textSecondary }]}>Day Streak</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rangeSelector} contentContainerStyle={styles.rangeSelectorContent}>
              {TIME_RANGES.map((range) => (
                <TouchableOpacity
                  key={range.id}
                  style={[
                    styles.rangeButton, 
                    { backgroundColor: colors.surface, borderColor: colors.border }, 
                    selectedRange === range.id && { backgroundColor: colors.primary, borderColor: colors.primary }
                  ]}
                  onPress={() => setSelectedRange(range.id)}
                >
                  <Text style={[
                    styles.rangeText, 
                    { color: colors.textSecondary }, 
                    selectedRange === range.id && { color: colors.background }
                  ]}>
                    {range.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={[styles.statsCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.statsTitle, { color: colors.textSecondary }]}>Completion Rate</Text>
              <Text style={[styles.statsValue, { color: colors.textPrimary }]}>{Math.round(completionRate)}%</Text>
              <ProgressBar progress={completionRate / 100} height={8} color={habit.color || colors.primary} />
            </View>

            <TouchableOpacity
              style={[styles.calendarCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => router.push(`/habit-history/${habit.id}`)}
              activeOpacity={0.8}
            >
              <Text style={[styles.calendarTitle, { color: colors.textPrimary }]}>{monthName}</Text>
              <View style={styles.weekDays}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                  <Text key={i} style={[styles.weekDay, { color: colors.textMuted }]}>{day}</Text>
                ))}
              </View>
              <View style={styles.calendarGrid}>
                {calendarDays.map((day, index) => (
                  <View key={index} style={styles.calendarCell}>
                    {!day.empty && (
                      <View style={[
                        styles.calendarDay,
                        day.completed && { backgroundColor: habit.color || colors.primary },
                        day.isToday && { borderWidth: 2, borderColor: colors.primary },
                        day.isFuture && { opacity: 0.3 },
                      ]}>
                        <Text style={[
                          styles.calendarDayText, 
                          { color: colors.textPrimary }, 
                          day.completed && { color: colors.background }, 
                          day.isFuture && { color: colors.textMuted }
                        ]}>
                          {day.day}
                        </Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </TouchableOpacity>

            <View style={[styles.goalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.goalTitle, { color: colors.textSecondary }]}>Daily Goal</Text>
              <Text style={[styles.goalValue, { color: colors.textPrimary }]}>{habit.goal} {habit.unit}</Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 16 },
  headerTitle: { flexDirection: 'row', alignItems: 'center' },
  habitIcon: { fontSize: 24, marginRight: 8 },
  habitName: { fontSize: 18, fontWeight: '600' },
  content: { flex: 1, paddingHorizontal: 20 },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundText: { fontSize: 16 },
  
  // Edit Mode Styles
  editSection: { paddingVertical: 20 },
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
  colorSelector: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14 },
  colorPreview: { width: 32, height: 32, borderRadius: 8, marginRight: 12 },
  colorText: { flex: 1, fontSize: 16 },
  colorPicker: { flexDirection: 'row', flexWrap: 'wrap', borderRadius: 16, padding: 12, marginBottom: 24, borderWidth: 1, gap: 12 },
  colorOption: { width: 56, height: 56, borderRadius: 12, padding: 4, borderWidth: 2, borderColor: 'transparent' },
  colorOptionInner: { flex: 1, borderRadius: 8 },
  editButtons: { flexDirection: 'row', gap: 12, marginTop: 10 },
  cancelButton: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', borderWidth: 1 },
  cancelButtonText: { fontSize: 16, fontWeight: '600' },
  saveButton: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  saveButtonText: { fontSize: 16, fontWeight: '600' },
  
  // View Mode Styles
  streakCard: { alignItems: 'center', borderRadius: 20, paddingVertical: 30, marginBottom: 20, borderWidth: 1 },
  streakEmoji: { fontSize: 48, marginBottom: 8 },
  streakNumber: { fontSize: 56, fontWeight: '700' },
  streakLabel: { fontSize: 16, marginTop: 4 },
  rangeSelector: { marginBottom: 20 },
  rangeSelectorContent: { paddingRight: 20 },
  rangeButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, marginRight: 8, borderWidth: 1 },
  rangeText: { fontSize: 13, fontWeight: '500' },
  statsCard: { borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 1 },
  statsTitle: { fontSize: 14, marginBottom: 8 },
  statsValue: { fontSize: 32, fontWeight: '700', marginBottom: 12 },
  calendarCard: { borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 1 },
  calendarTitle: { fontSize: 16, fontWeight: '600', marginBottom: 16, textAlign: 'center' },
  weekDays: { flexDirection: 'row', marginBottom: 8 },
  weekDay: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600' },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calendarCell: { width: '14.28%', aspectRatio: 1, padding: 2 },
  calendarDay: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  calendarDayText: { fontSize: 14 },
  goalCard: { borderRadius: 16, padding: 20, marginBottom: 30, borderWidth: 1, alignItems: 'center' },
  goalTitle: { fontSize: 14, marginBottom: 4 },
  goalValue: { fontSize: 24, fontWeight: '700' },
});
