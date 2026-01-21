// Leagues Screen - Vertical Layout with Straight Connections
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import leaguesData, { getLeagueByPoints, getTotalLevel } from '../constants/Leagues';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';

export default function LeaguesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useApp();
  const scrollRef = useRef(null);

  const points = user?.points || 0;
  const currentLevel = getTotalLevel(points);
  const currentLeague = getLeagueByPoints(points);

  const levels = useMemo(() => {
    const generatedLevels = [];
    for (let i = 0; i < 200; i++) {
      const leagueIndex = Math.floor(i / 10);
      const levelInLeague = (i % 10) + 1;
      const league = leaguesData[leagueIndex];
      const pointsRequired = (i + 1) * 100;
      const isCompleted = pointsRequired <= points;
      const isCurrent = i + 1 === currentLevel;
      const isLocked = !isCompleted && !isCurrent;
      
      generatedLevels.push({
        id: i + 1,
        league,
        levelInLeague,
        pointsRequired,
        isCompleted,
        isCurrent,
        isLocked,
        isLeagueStart: levelInLeague === 1,
      });
    }
    return generatedLevels.reverse();
  }, [points, currentLevel]);

  useEffect(() => {
    // Auto-scroll to current level (vertical)
    setTimeout(() => {
      const currentIndex = levels.findIndex(l => l.isCurrent);
      if (currentIndex !== -1 && scrollRef.current) {
        scrollRef.current.scrollTo({ y: currentIndex * 140, animated: true });
      }
    }, 500);
  }, [levels]);

  const renderConnector = (level, index) => {
    if (index >= levels.length - 1) return null;

    const strokeColor = level.isCompleted ? level.league.color : colors.border;

    return (
      <View style={styles.connector}>
        <View 
          style={[
            styles.straightLine,
            { backgroundColor: strokeColor }
          ]} 
        />
      </View>
    );
  };

  const LevelNode = ({ level, index }) => {
    const nodeScale = useRef(new Animated.Value(1)).current;
    
    useEffect(() => {
      if (level.isCurrent) {
        Animated.loop(
          Animated.sequence([
            Animated.timing(nodeScale, {
              toValue: 1.15,
              duration: 1000,
              useNativeDriver: true,
            }),
            Animated.timing(nodeScale, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: true,
            }),
          ])
        ).start();
      }
    }, [level.isCurrent, nodeScale]);

    return (
      <View style={styles.levelItem}>
        {/* Level Node */}
        <Animated.View 
          style={[
            styles.levelNodeContainer,
            { transform: [{ scale: nodeScale }] }
          ]}
        >
          {/* Glow ring for current level */}
          {level.isCurrent && (
            <View style={[styles.glowRing, { 
              borderColor: colors.primary,
              shadowColor: colors.primary,
            }]} />
          )}

          <View style={[
            styles.node,
            { backgroundColor: colors.surface, borderColor: colors.border },
            level.isCompleted && { 
              backgroundColor: level.league.color, 
              borderColor: level.league.color 
            },
            level.isCurrent && { 
              backgroundColor: colors.primary, 
              borderColor: colors.primaryLight,
              borderWidth: 3,
            },
          ]}>
            {level.isCompleted ? (
              <Ionicons name="checkmark" size={24} color={colors.background} />
            ) : level.isCurrent ? (
              <Text style={styles.levelIcon}>{level.league.icon}</Text>
            ) : (
              <Text style={[styles.levelIcon, { opacity: 0.4 }]}>{level.league.icon}</Text>
            )}
          </View>

          <Text style={[
            styles.pointsLabel,
            { color: colors.textSecondary },
            level.isCompleted && { color: level.league.color, fontWeight: '700' },
          ]}>
            {level.pointsRequired}P
          </Text>

          {level.isCurrent && (
            <View style={[styles.youBadge, { backgroundColor: colors.primary }]}>
              <Text style={[styles.youText, { color: colors.background }]}>YOU</Text>
            </View>
          )}
        </Animated.View>

        {/* League Badge at start of each league */}
        {level.isLeagueStart && (
          <View style={[styles.leagueBadge, { borderColor: level.league.color }]}>
            <View style={[styles.leagueBadgeIcon, { backgroundColor: level.league.color }]}>
              <Text style={styles.leagueBadgeIconText}>{level.league.icon}</Text>
            </View>
            <Text style={[styles.leagueBadgeName, { color: colors.textPrimary }]}>
              {level.league.name}
            </Text>
          </View>
        )}

        {/* Straight connector */}
        {renderConnector(level, index)}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Ionicons name="trophy" size={24} color={colors.primary} />
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Leagues</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      {/* Status Bar */}
      <View style={[styles.statusBar, { backgroundColor: colors.surface }]}>
        <View style={[styles.statusIconContainer, { backgroundColor: currentLeague.color }]}>
          <Text style={styles.statusIcon}>{currentLeague.icon}</Text>
        </View>
        <Text style={[styles.statusText, { color: colors.textPrimary }]}>
          {currentLeague.name} • Level {getTotalLevel(points)} • {points} pts
        </Text>
      </View>

      {/* Vertical Journey Path */}
      <ScrollView 
        ref={scrollRef}
        style={styles.journey}
        contentContainerStyle={styles.journeyContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Start Flag at top */}
        <View style={styles.startBadge}>
          <Ionicons name="flag" size={24} color={colors.primary} />
          <Text style={[styles.startText, { color: colors.textSecondary }]}>
            Start
          </Text>
        </View>
        
        {levels.map((level, index) => (
          <LevelNode key={level.id} level={level} index={index} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', marginLeft: 8 },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  statusIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  statusIcon: { fontSize: 18 },
  statusText: { fontSize: 14, fontWeight: '600' },
  journey: { flex: 1 },
  journeyContent: { 
    paddingHorizontal: 20, 
    paddingVertical: 40,
    alignItems: 'center',
  },
  levelItem: {
    alignItems: 'center',
    marginVertical: 8,
  },
  leagueBadge: {
    position: 'absolute',
    right: -140,
    top: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  leagueBadgeIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  leagueBadgeIconText: { fontSize: 14 },
  leagueBadgeName: { fontSize: 12, fontWeight: '600' },
  levelNodeContainer: { 
    alignItems: 'center',
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 20,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  node: { 
    width: 64, 
    height: 64, 
    borderRadius: 18, 
    borderWidth: 2, 
    alignItems: 'center', 
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 4,
  },
  levelIcon: { fontSize: 28 },
  pointsLabel: { 
    fontSize: 11, 
    fontWeight: '600', 
    marginTop: 8,
  },
  youBadge: { 
    paddingHorizontal: 12, 
    paddingVertical: 4, 
    borderRadius: 12, 
    marginTop: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  youText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  connector: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  straightLine: {
    width: 4,
    height: 40,
    borderRadius: 2,
  },
  startBadge: { 
    alignItems: 'center',
    marginBottom: 40,
  },
  startText: { fontSize: 12, marginTop: 6, fontWeight: '600' },
});
