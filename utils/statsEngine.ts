
import { Player, Match, Standing, ScorerEntry } from '../types';

export const calculateStandings = (players: Player[], matches: Match[]): Standing[] => {
  const standingsMap = new Map<string, Standing>();

  players.forEach(p => {
    standingsMap.set(p.id, {
      playerId: p.id,
      name: p.name,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
      potmCount: 0
    });
  });

  matches.forEach(m => {
    const isDraw = m.homeScore === m.awayScore;
    const homeWon = m.homeScore > m.awayScore;
    
    // Update POTM
    const potm = standingsMap.get(m.potmId);
    if (potm) potm.potmCount += 1;

    // Process Home Team
    m.homeTeam.forEach(pid => {
      const s = standingsMap.get(pid);
      if (s) {
        s.played += 1;
        s.goalsFor += m.homeScore;
        s.goalsAgainst += m.awayScore;
        if (isDraw) {
          s.drawn += 1;
          s.points += 1;
        } else if (homeWon) {
          s.won += 1;
          s.points += 3;
        } else {
          s.lost += 1;
        }
      }
    });

    // Process Away Team
    m.awayTeam.forEach(pid => {
      const s = standingsMap.get(pid);
      if (s) {
        s.played += 1;
        s.goalsFor += m.awayScore;
        s.goalsAgainst += m.homeScore;
        if (isDraw) {
          s.drawn += 1;
          s.points += 1;
        } else if (!homeWon) {
          s.won += 1;
          s.points += 3;
        } else {
          s.lost += 1;
        }
      }
    });
  });

  return Array.from(standingsMap.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const aGD = a.goalsFor - a.goalsAgainst;
    const bGD = b.goalsFor - b.goalsAgainst;
    if (bGD !== aGD) return bGD - aGD;
    return b.goalsFor - a.goalsFor;
  });
};

export const calculateScorers = (players: Player[], matches: Match[]): ScorerEntry[] => {
  const scoreMap = new Map<string, number>();

  matches.forEach(m => {
    m.scorers.forEach(g => {
      scoreMap.set(g.playerId, (scoreMap.get(g.playerId) || 0) + g.count);
    });
  });

  return players
    .map(p => ({
      playerId: p.id,
      name: p.name,
      goals: scoreMap.get(p.id) || 0
    }))
    .filter(s => s.goals > 0)
    .sort((a, b) => b.goals - a.goals);
};
