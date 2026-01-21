// Compact Timer Component with Editable Time
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Vibration,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const Timer = ({ 
  initialMinutes = 25, 
  onComplete,
  onStop,
  habitName = 'Focus Session',
  allowEdit = true,
  isRestMode = false,
  compact = false,
  onLockChange,
}) => {
  const { colors } = useTheme();
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(initialMinutes * 60);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editMinutes, setEditMinutes] = useState('');
  const [editSeconds, setEditSeconds] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const intervalRef = useRef(null);
  const suppressLockPressRef = useRef(false);
  const unlockAnim = useRef(new Animated.Value(0)).current;
  const lockModeAnim = useRef(new Animated.Value(0)).current;
  
  // Animation value for smooth continuous progress (0 to 1)
  const progressAnim = useRef(new Animated.Value(1)).current;
  
  // Circle properties - smaller for compact mode
  const size = compact ? 220 : 250;
  const strokeWidth = compact ? 7 : 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const lockButtonSizeBase = compact ? 52 : 60;
  const lockButtonSizeLocked = compact ? 70 : 80;
  const lockButtonSizeCurrent = isLocked ? lockButtonSizeLocked : lockButtonSizeBase;
  const lockStrokeWidth = 3;
  const lockRadius = (lockButtonSizeCurrent - lockStrokeWidth) / 2;
  const lockCircumference = lockRadius * 2 * Math.PI;

  const stopTimer = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    progressAnim.stopAnimation();
  }, [progressAnim]);

  // Update when initialMinutes changes
  useEffect(() => {
    const newTotal = initialMinutes * 60;
    setTimeLeft(newTotal);
    setTotalSeconds(newTotal);
    progressAnim.setValue(1);
    stopTimer();
  }, [initialMinutes, progressAnim, stopTimer]);

  useEffect(() => {
    Animated.timing(lockModeAnim, {
      toValue: isLocked ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [isLocked, lockModeAnim]);

  useEffect(() => {
    if (onLockChange) {
      onLockChange(isLocked);
    }
  }, [isLocked, onLockChange]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const startSmoothAnimation = (fromProgress, toProgress, duration) => {
    progressAnim.setValue(fromProgress);
    Animated.timing(progressAnim, {
      toValue: toProgress,
      duration: duration,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  };

  const startTimer = () => {
    Vibration.vibrate(20);
    setIsRunning(true);
    const currentProgress = timeLeft / totalSeconds;
    startSmoothAnimation(currentProgress, 0, timeLeft * 1000);
    
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setIsRunning(false);
          onComplete && onComplete(totalSeconds / 60);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pauseTimer = () => {
    Vibration.vibrate(20);
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    progressAnim.stopAnimation((value) => {
      progressAnim.setValue(value);
    });
  };

  const resetTimer = () => {
    Vibration.vibrate(20);
    const elapsedSeconds = totalSeconds - timeLeft;
    if (elapsedSeconds > 0 && timeLeft > 0 && onStop) {
      onStop(elapsedSeconds / 60);
    }
    stopTimer();
    setTimeLeft(totalSeconds);
    progressAnim.setValue(1);
  };

  const handleEditTime = () => {
    if (!allowEdit || isLocked) return;
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    setEditMinutes(mins.toString());
    setEditSeconds(secs.toString().padStart(2, '0'));
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    const mins = parseInt(editMinutes) || 0;
    const secs = parseInt(editSeconds) || 0;
    
    if (mins < 0 || mins > 180 || secs < 0 || secs >= 60) {
      Alert.alert('Invalid Time', 'Please enter valid minutes (0-180) and seconds (0-59)');
      return;
    }

    const newTotal = (mins * 60) + secs;
    if (newTotal === 0) {
      Alert.alert('Invalid Time', 'Timer must be at least 1 second');
      return;
    }

    setTotalSeconds(newTotal);
    setTimeLeft(newTotal);
    progressAnim.setValue(1);
    setShowEditModal(false);
    
    if (isRunning) {
      stopTimer();
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  const timerColor = isRestMode ? colors.success : colors.primary;
  const isPristine = timeLeft === totalSeconds;
  const showReset = !isLocked && !isRunning && !isPristine;
  const showLock = isRunning || isLocked;
  const lockProgressOffset = unlockAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [lockCircumference, 0],
  });
  const controlsOpacity = lockModeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const handleLockPress = () => {
    if (suppressLockPressRef.current) {
      suppressLockPressRef.current = false;
      return;
    }
    if (!isLocked) {
      Vibration.vibrate(20);
      setIsLocked(true);
    }
  };

  const handleUnlockPressIn = () => {
    if (!isLocked) return;
    Vibration.vibrate(20);
    setIsUnlocking(true);
    unlockAnim.setValue(0);
    Animated.timing(unlockAnim, {
      toValue: 1,
      duration: 1200,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setIsLocked(false);
        suppressLockPressRef.current = true;
      }
      unlockAnim.setValue(0);
      setIsUnlocking(false);
    });
  };

  const handleUnlockPressOut = () => {
    if (!isLocked) return;
    unlockAnim.stopAnimation();
    unlockAnim.setValue(0);
    setIsUnlocking(false);
  };

  return (
    <View style={styles.container}>
      {/* Habit name - smaller */}
      <Text style={[styles.habitName, { 
        color: colors.textPrimary,
        backgroundColor: colors.surface,
        fontSize: compact ? 15 : 18,
        paddingHorizontal: compact ? 16 : 20,
        paddingVertical: compact ? 8 : 10,
      }]}>
        {habitName}
      </Text>
      
      <View style={styles.timerContainer}>
        <View style={[styles.progressRing, { width: size + 10, height: size + 10 }]}>
          <Svg width={size} height={size} style={styles.svg}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={colors.surfaceLighter}
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            <AnimatedCircle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={timerColor}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              rotation="-90"
              origin={`${size / 2}, ${size / 2}`}
            />
          </Svg>
          
          <TouchableOpacity 
            style={styles.timeContainer}
            onPress={handleEditTime}
            disabled={!allowEdit || isRunning || isLocked}
            activeOpacity={0.7}
          >
            <Text style={[styles.timeText, { 
              color: colors.textPrimary,
              fontSize: compact ? 48 : 56,
            }]}>
              {formatTime(timeLeft)}
            </Text>
            {allowEdit && !isRunning && !isLocked && (
              <Ionicons 
                name="pencil" 
                size={compact ? 14 : 16} 
                color={colors.textMuted} 
                style={styles.editIcon}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Controls - smaller */}
      <View style={styles.controls}>
        {isLocked ? (
          <View style={styles.lockOnly}>
            <View style={styles.lockWrapper}>
              <Svg width={lockButtonSizeCurrent} height={lockButtonSizeCurrent} style={styles.lockRing}>
                <Circle
                  cx={lockButtonSizeCurrent / 2}
                  cy={lockButtonSizeCurrent / 2}
                  r={lockRadius}
                  stroke={colors.border}
                  strokeWidth={lockStrokeWidth}
                  fill="transparent"
                />
                <AnimatedCircle
                  cx={lockButtonSizeCurrent / 2}
                  cy={lockButtonSizeCurrent / 2}
                  r={lockRadius}
                  stroke={colors.primary}
                  strokeWidth={lockStrokeWidth}
                  fill="transparent"
                  strokeDasharray={lockCircumference}
                  strokeDashoffset={lockProgressOffset}
                  strokeLinecap="round"
                  rotation="-90"
                  origin={`${lockButtonSizeCurrent / 2}, ${lockButtonSizeCurrent / 2}`}
                />
              </Svg>
              <TouchableOpacity 
                style={[styles.controlButton, { 
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  width: lockButtonSizeCurrent,
                  height: lockButtonSizeCurrent,
                  borderRadius: lockButtonSizeCurrent / 2,
                }]}
                onPressIn={handleUnlockPressIn}
                onPressOut={handleUnlockPressOut}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="lock-closed"
                  size={compact ? 28 : 32}
                  color={colors.primary}
                />
                {isUnlocking && (
                  <Text style={[styles.unlockHint, { color: colors.textMuted }]}>Hold</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            {showReset && (
              <Animated.View
                style={[styles.controlGroup, { opacity: controlsOpacity, transform: [{ scale: controlsOpacity }] }]}
              >
                <TouchableOpacity 
                  style={[styles.controlButton, { 
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    width: lockButtonSizeBase,
                    height: lockButtonSizeBase,
                    borderRadius: lockButtonSizeBase / 2,
                  }]} 
                  onPress={resetTimer}
                >
                  <Ionicons name="refresh" size={compact ? 24 : 28} color={colors.textSecondary} />
                </TouchableOpacity>
              </Animated.View>
            )}

            <Animated.View
              style={[styles.mainGroup, { opacity: controlsOpacity, transform: [{ scale: controlsOpacity }] }]}
            >
              <TouchableOpacity 
                style={[styles.mainButton, { 
                  backgroundColor: timerColor,
                  width: compact ? 70 : 80,
                  height: compact ? 70 : 80,
                  borderRadius: compact ? 35 : 40,
                }]} 
                onPress={isRunning ? pauseTimer : startTimer}
              >
                <Ionicons 
                  name={isRunning ? 'pause' : 'play'} 
                  size={compact ? 32 : 36} 
                  color={colors.background} 
                />
              </TouchableOpacity>
            </Animated.View>

            {showLock && (
              <View style={styles.lockWrapper}>
                <TouchableOpacity 
                  style={[styles.controlButton, { 
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    width: lockButtonSizeBase,
                    height: lockButtonSizeBase,
                    borderRadius: lockButtonSizeBase / 2,
                  }]}
                  onPress={handleLockPress}
                  onPressIn={handleUnlockPressIn}
                  onPressOut={handleUnlockPressOut}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="lock-open"
                    size={compact ? 24 : 28}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </View>

      {/* Edit Time Modal */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.editModal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.editTitle, { color: colors.textPrimary }]}>
              Edit Time
            </Text>
            
            <View style={styles.timeInputContainer}>
              <View style={styles.timeInputGroup}>
                <TextInput
                  style={[styles.timeInput, { 
                    backgroundColor: colors.background, 
                    borderColor: colors.border, 
                    color: colors.textPrimary 
                  }]}
                  value={editMinutes}
                  onChangeText={setEditMinutes}
                  keyboardType="number-pad"
                  maxLength={3}
                  placeholder="00"
                  placeholderTextColor={colors.textMuted}
                />
                <Text style={[styles.timeLabel, { color: colors.textSecondary }]}>
                  min
                </Text>
              </View>

              <Text style={[styles.timeSeparator, { color: colors.textPrimary }]}>:</Text>

              <View style={styles.timeInputGroup}>
                <TextInput
                  style={[styles.timeInput, { 
                    backgroundColor: colors.background, 
                    borderColor: colors.border, 
                    color: colors.textPrimary 
                  }]}
                  value={editSeconds}
                  onChangeText={setEditSeconds}
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="00"
                  placeholderTextColor={colors.textMuted}
                />
                <Text style={[styles.timeLabel, { color: colors.textSecondary }]}>
                  sec
                </Text>
              </View>
            </View>

            <View style={styles.editButtons}>
              <TouchableOpacity
                style={[styles.editButton, { backgroundColor: colors.surfaceLight }]}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={[styles.editButtonText, { color: colors.textSecondary }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.editButton, { backgroundColor: timerColor }]}
                onPress={handleSaveEdit}
              >
                <Text style={[styles.editButtonText, { color: colors.background }]}>
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  habitName: {
    fontWeight: '600',
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  timerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  progressRing: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  svg: {
    position: 'absolute',
  },
  timeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontWeight: '300',
    fontVariant: ['tabular-nums'],
  },
  editIcon: {
    marginTop: 6,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  lockOnly: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlGroup: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainGroup: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockRing: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  controlButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  unlockHint: {
    position: 'absolute',
    bottom: 4,
    fontSize: 10,
    fontWeight: '600',
  },
  mainButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editModal: {
    marginHorizontal: 40,
    borderRadius: 16,
    padding: 24,
    width: '80%',
    maxWidth: 400,
  },
  editTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 24,
    textAlign: 'center',
  },
  timeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  timeInputGroup: {
    alignItems: 'center',
  },
  timeInput: {
    width: 80,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 16,
    fontSize: 32,
    fontWeight: '600',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  timeLabel: {
    fontSize: 13,
    marginTop: 6,
  },
  timeSeparator: {
    fontSize: 32,
    fontWeight: '300',
    marginHorizontal: 12,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Timer;
