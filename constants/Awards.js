// Awards configuration
// Note: Icons are emojis for now; replace with assets if needed.

import { Leagues } from './Leagues';

const LEVELS_PER_LEAGUE = 10;

export const awards = Leagues.flatMap((league) => {
  const entries = [];
  for (let level = 1; level <= LEVELS_PER_LEAGUE; level += 1) {
    entries.push({
      id: `league_${league.id}_level_${level}`,
      name: `${league.name} ${level}`,
      icon: league.icon,
      description: `Reach ${league.name} level ${level}.`,
      category: 'league_level',
      criteria: { type: 'league_level', leagueId: league.id, level },
      points: 10 * level,
    });
  }
  return entries;
});

export default awards;
