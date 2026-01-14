
import { Player, Match } from './types';

/**
 * CONFIGURACIÓN DE LA LIGA COMPARTIDA
 * Pega aquí el ID de tu Google Sheet para que todos tus amigos vean los mismos datos.
 * Ejemplo: '1A2b3C4d5E6f7G8h9I0j' (lo sacas de la URL de tu Sheet)
 */
export const SHARED_SHEET_ID = '1d7hJvdCQENNhnPb-6MDW6vpW2NdXZ3gZaegrCIBy00k'; // <--- ID de la planilla de Google Sheets

export const INITIAL_PLAYERS: Player[] = [
  { id: '1', name: 'Alex' },
  { id: '2', name: 'Ben' },
  { id: '3', name: 'Chris' },
  { id: '4', name: 'David' },
  { id: '5', name: 'Ethan' },
  { id: '6', name: 'Frank' },
  { id: '7', name: 'George' },
  { id: '8', name: 'Henry' },
  { id: '9', name: 'Ian' },
  { id: '10', name: 'Jack' },
];

export const INITIAL_MATCHES: Match[] = [];
