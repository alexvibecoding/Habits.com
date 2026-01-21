// Habits.com League System - All Unlocked
// 20 Leagues × 10 Levels × 100 Points = 20,000 Total Points

export const Leagues = [
  // TIER 1 (1-10)
  { id: 1, name: 'Recruit', icon: '🛡️', color: '#22C55E', minPoints: 0 },
  { id: 2, name: 'Fighter', icon: '⚔️', color: '#34D399', minPoints: 1000 },
  { id: 3, name: 'Warrior', icon: '🗡️', color: '#10B981', minPoints: 2000 },
  { id: 4, name: 'Vanguard', icon: '🛡️', color: '#059669', minPoints: 3000 },
  { id: 5, name: 'Guardian', icon: '🪓', color: '#047857', minPoints: 4000 },
  { id: 6, name: 'Knight', icon: '🐎', color: '#78716C', minPoints: 5000 },
  { id: 7, name: 'Champion', icon: '🥇', color: '#A8A29E', minPoints: 6000 },
  { id: 8, name: 'Warlord', icon: '🪖', color: '#EF4444', minPoints: 7000 },
  { id: 9, name: 'Berserker', icon: '🔥', color: '#38BDF8', minPoints: 8000 },
  { id: 10, name: 'Gladiator', icon: '🦁', color: '#FBBF24', minPoints: 9000 },
  
  // TIER 2 (11-20)
  { id: 11, name: 'Sentinel', icon: '🧱', color: '#CBD5E1', minPoints: 10000 },
  { id: 12, name: 'Ranger', icon: '🏹', color: '#FCD34D', minPoints: 11000 },
  { id: 13, name: 'Duelist', icon: '🤺', color: '#C084FC', minPoints: 12000 },
  { id: 14, name: 'Slayer', icon: '💀', color: '#818CF8', minPoints: 13000 },
  { id: 15, name: 'Conqueror', icon: '🏰', color: '#F472B6', minPoints: 14000 },
  { id: 16, name: 'Commander', icon: '🎖️', color: '#2DD4BF', minPoints: 15000 },
  { id: 17, name: 'Warlord', icon: '🗡️', color: '#A78BFA', minPoints: 16000 },
  { id: 18, name: 'Legendary', icon: '🐉', color: '#60A5FA', minPoints: 17000 },
  { id: 19, name: 'Mythic', icon: '👑', color: '#FBBF24', minPoints: 18000 },
  { id: 20, name: 'Immortal', icon: '♾️', color: '#22D3EE', minPoints: 19000 },
];

// Points system
export const PointsConfig = {
  // Earning points
  completeHabit: 10,
  completeAllDaily: 20,
  streak7Days: 50,
  streak30Days: 150,
  streak100Days: 500,
  focusTimer25Min: 5,
  
  // Losing points
  missHabit: -5,
  breakStreak7: -20,
  breakStreak30: -50,
  inactiveDay: -10,
};

// Helper functions
export const getLeagueByPoints = (points) => {
  let currentLeague = Leagues[0];
  for (const league of Leagues) {
    if (points >= league.minPoints) {
      currentLeague = league;
    } else {
      break;
    }
  }
  return currentLeague;
};

export const getLevelInLeague = (points) => {
  const league = getLeagueByPoints(points);
  const pointsInLeague = points - league.minPoints;
  const level = Math.floor(pointsInLeague / 100) + 1;
  return Math.min(level, 10);
};

export const getProgressToNextLevel = (points) => {
  const pointsInLevel = points % 100;
  return pointsInLevel / 100;
};

export const getTotalLevel = (points) => {
  return Math.floor(points / 100) + 1;
};

export default Leagues;
