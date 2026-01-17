// ProgressBar Component with Theme Support
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const ProgressBar = ({ 
  progress = 0, 
  height = 8,
  showLabel = false,
  label = '',
  color,
  backgroundColor,
}) => {
  const { colors } = useTheme();
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const barColor = color || colors.primary;
  const bgColor = backgroundColor || colors.surfaceLighter;

  return (
    <View style={styles.container}>
      {showLabel && (
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
          <Text style={[styles.percentage, { color: colors.textPrimary }]}>{Math.round(clampedProgress * 100)}%</Text>
        </View>
      )}
      <View style={[styles.track, { height, backgroundColor: bgColor }]}>
        <View 
          style={[
            styles.fill, 
            { 
              width: `${clampedProgress * 100}%`,
              height,
              backgroundColor: barColor,
            }
          ]} 
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
  },
  percentage: {
    fontSize: 14,
    fontWeight: '600',
  },
  track: {
    width: '100%',
    borderRadius: 100,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 100,
  },
});

export default ProgressBar;