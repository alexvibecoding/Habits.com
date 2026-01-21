// Completion History Screen
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { isHabitScheduledOnDate } from '../utils/frequency';

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const getMonthGrid = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const slots = [];

  for (let i = 0; i < startOffset; i++) {
    slots.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    slots.push(day);
  }

  return slots;
};

const getLastMonths = (count = 12) => {
  const months = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.push(date);
  }
  return months;
};

export default function HistoryScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { habits, logs } = useApp();

  const getCompletionRate = (date) => {
    if (!habits.length) return 0;
    const dateString = date.toISOString().split('T')[0];
    const dayLogs = logs[dateString] || {};
    const scheduledHabits = habits.filter((habit) => isHabitScheduledOnDate(habit, date));
    if (!scheduledHabits.length) return 0;
    const completedCount = scheduledHabits.filter((habit) => dayLogs[habit.id]?.completed).length;
    return completedCount / scheduledHabits.length;
  };

  const months = getLastMonths(12);
  const circleSize = 30;
  const strokeWidth = 2.5;
  const radius = (circleSize - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Completion History</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {months.map((monthDate) => {
          const year = monthDate.getFullYear();
          const month = monthDate.getMonth();
          const monthLabel = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
          const grid = getMonthGrid(year, month);

          return (
            <View key={`${year}-${month}`} style={[styles.monthCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.monthTitle, { color: colors.textPrimary }]}>{monthLabel}</Text>
              <View style={styles.weekHeader}>
                {WEEKDAY_LABELS.map((label) => (
                  <Text key={label} style={[styles.weekLabel, { color: colors.textMuted }]}>{label}</Text>
                ))}
              </View>
              <View style={styles.grid}>
                {grid.map((day, index) => {
                  if (!day) {
                    return <View key={`empty-${index}`} style={styles.dayCell} />;
                  }
                  const date = new Date(year, month, day);
                  const completionRate = getCompletionRate(date);
                  const strokeDashoffset = circumference * (1 - completionRate);
                  return (
                    <View key={day} style={styles.dayCell}>
                      <Svg width={circleSize} height={circleSize}>
                        <Circle
                          cx={circleSize / 2}
                          cy={circleSize / 2}
                          r={radius}
                          stroke={colors.border}
                          strokeWidth={strokeWidth}
                          fill="transparent"
                        />
                        {completionRate > 0 && (
                          <Circle
                            cx={circleSize / 2}
                            cy={circleSize / 2}
                            r={radius}
                            stroke={completionRate === 1 ? colors.success : colors.primary}
                            strokeWidth={strokeWidth}
                            fill="transparent"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            rotation="-90"
                            origin={`${circleSize / 2}, ${circleSize / 2}`}
                          />
                        )}
                      </Svg>
                      <View style={styles.dayLabel}>
                        <Text style={[styles.dayText, { color: colors.textSecondary }]}>
                          {day}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 16 },
  title: { fontSize: 18, fontWeight: '600' },
  content: { paddingHorizontal: 20, paddingBottom: 30 },
  monthCard: { borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1 },
  monthTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  weekLabel: { width: 32, textAlign: 'center', fontSize: 11, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', margin: 2 },
  dayLabel: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  dayText: { fontSize: 11, fontWeight: '600' },
});
