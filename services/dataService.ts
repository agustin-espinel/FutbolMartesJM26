
import { Player, Match, NextMatch } from '../types';
import { INITIAL_PLAYERS, INITIAL_MATCHES } from '../constants';

const STORAGE_KEY_MATCHES = 'pitchpulse_matches';
const STORAGE_KEY_PLAYERS = 'pitchpulse_players';
const STORAGE_KEY_NEXT_MATCH = 'pitchpulse_next_match';

/**
 * Calcula la fecha del martes de la convocatoria actual.
 * El ciclo cambia los JUEVES para dar tiempo a votar y cargar resultados el miércoles.
 */
export const getNextTuesdayDate = (): string => {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0: Dom, 1: Lun, 2: Mar, 3: Mie, 4: Jue...
  
  let daysToTuesday;
  
  // Si es Jueves, Viernes o Sábado, la convocatoria es para el PRÓXIMO martes
  if (dayOfWeek >= 4) {
    daysToTuesday = (2 - dayOfWeek + 7) % 7;
  } else {
    // Si es Domingo, Lunes, Martes o Miércoles, la convocatoria es para ESTE martes (o el que acaba de pasar)
    daysToTuesday = (2 - dayOfWeek);
  }

  const targetTuesday = new Date();
  targetTuesday.setDate(now.getDate() + daysToTuesday);
  
  const year = targetTuesday.getFullYear();
  const month = String(targetTuesday.getMonth() + 1).padStart(2, '0');
  const day = String(targetTuesday.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};

const getDefaultNextMatch = (): NextMatch => ({
  date: getNextTuesdayDate(),
  time: '20:00',
  location: 'Altos de Bella Vista',
  attendance: {},
  attendanceOrder: [],
  mvpVotes: {}
});

export const saveMatches = (matches: Match[]) => {
  localStorage.setItem(STORAGE_KEY_MATCHES, JSON.stringify(matches));
};

export const savePlayers = (players: Player[]) => {
  localStorage.setItem(STORAGE_KEY_PLAYERS, JSON.stringify(players));
};

export const saveNextMatch = (nextMatch: NextMatch) => {
  localStorage.setItem(STORAGE_KEY_NEXT_MATCH, JSON.stringify(nextMatch));
};

export const loadStoredData = () => {
  const storedMatches = localStorage.getItem(STORAGE_KEY_MATCHES);
  const storedPlayers = localStorage.getItem(STORAGE_KEY_PLAYERS);
  const storedNext = localStorage.getItem(STORAGE_KEY_NEXT_MATCH);

  let nextMatch: NextMatch = storedNext ? JSON.parse(storedNext) : getDefaultNextMatch();
  
  if (!nextMatch.attendanceOrder) nextMatch.attendanceOrder = [];
  if (!nextMatch.mvpVotes) nextMatch.mvpVotes = {};

  const idealDate = getNextTuesdayDate();
  if (nextMatch.date < idealDate) {
    nextMatch = {
      ...getDefaultNextMatch(),
      date: idealDate,
      attendance: {},
      attendanceOrder: [],
      mvpVotes: {}
    };
    saveNextMatch(nextMatch);
  }

  return {
    matches: storedMatches ? JSON.parse(storedMatches) : INITIAL_MATCHES,
    players: storedPlayers ? JSON.parse(storedPlayers) : INITIAL_PLAYERS,
    nextMatch
  };
};

export const clearAllData = () => {
  localStorage.removeItem(STORAGE_KEY_MATCHES);
  localStorage.removeItem(STORAGE_KEY_PLAYERS);
  localStorage.removeItem(STORAGE_KEY_NEXT_MATCH);
  window.location.reload();
};
