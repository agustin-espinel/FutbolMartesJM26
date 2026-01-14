
export interface Player {
  id: string;
  name: string;
}

export interface Goal {
  playerId: string;
  count: number;
}

export interface Match {
  id: string;
  date: string;
  homeTeam: string[];
  awayTeam: string[];
  homeScore: number;
  awayScore: number;
  scorers: Goal[];
  potmId: string; // Player of the Match
}

export type AttendanceStatus = 'yes' | 'maybe' | 'no';

export interface NextMatch {
  date: string;
  time: string;
  location: string;
  attendance: Record<string, AttendanceStatus>;
  attendanceOrder: string[]; // IDs de jugadores en el orden que marcaron 'yes'
  mvpVotes?: Record<string, string>; // ID del votante -> ID del elegido
}

export interface Standing {
  playerId: string;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  potmCount: number;
}

export interface ScorerEntry {
  playerId: string;
  name: string;
  goals: number;
}
