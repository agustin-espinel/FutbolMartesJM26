
import { Player, Match, Goal } from '../types';

/**
 * Limpia y normaliza strings para comparaciones seguras
 */
const normalize = (str: string) => str ? str.trim().toLowerCase() : '';

/**
 * Parsea un CSV básico manejando comas dentro de comillas y eliminando espacios
 */
const parseCSV = (text: string) => {
  if (!text || text.includes('<!DOCTYPE html>')) {
    throw new Error("El archivo no es un CSV. Asegúrate de que el Sheet sea público (Cualquier persona con el enlace puede leer).");
  }

  const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length < 1) return [];

  // Limpiamos cabeceras (quitamos comillas y espacios)
  const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim().toLowerCase());
  
  console.log("Cabeceras detectadas:", headers);

  return lines.slice(1).map((line, lineIdx) => {
    // Regex para separar por comas respetando las que están dentro de comillas
    const values = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.replace(/^"|"$/g, '').trim());
    return headers.reduce((obj: any, header, i) => {
      obj[header] = values[i] || '';
      return obj;
    }, {});
  });
};

export const fetchFromSheets = async (sheetId: string) => {
  const playersUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=Players`;
  const matchesUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=Matches`;

  try {
    console.log("Iniciando descarga desde ID:", sheetId);
    
    const [playersRes, matchesRes] = await Promise.all([
      fetch(playersUrl).then(r => r.text()),
      fetch(matchesUrl).then(r => r.text())
    ]);

    const rawPlayers = parseCSV(playersRes);
    const rawMatches = parseCSV(matchesRes);

    console.log("Filas de Players:", rawPlayers.length);
    console.log("Filas de Matches:", rawMatches.length);

    if (rawPlayers.length === 0) {
      throw new Error("No se encontraron jugadores en la pestaña 'Players'. Revisa que la columna se llame 'name'.");
    }

    // 1. Crear lista de jugadores
    const players: Player[] = rawPlayers.map((p, idx) => {
      const name = p.name || p.nombre || '';
      return {
        id: p.id || `p-${normalize(name).replace(/\s+/g, '-')}`, // Generar ID basado en nombre si no hay
        name: name.trim()
      };
    }).filter(p => p.name !== '');

    console.log("Jugadores procesados:", players);

    // 2. Procesar partidos
    const matches: Match[] = rawMatches.map((m, idx) => {
      const homeNames = (m.hometeam || m.homeTeam || m.local || '').split(',').map(n => normalize(n)).filter(Boolean);
      const awayNames = (m.awayteam || m.awayTeam || m.visitante || '').split(',').map(n => normalize(n)).filter(Boolean);

      // Buscamos los IDs de los jugadores por su nombre normalizado
      const findIdByName = (name: string) => players.find(p => normalize(p.name) === name)?.id;

      const homeTeam = homeNames.map(findIdByName).filter((id): id is string => !!id);
      const awayTeam = awayNames.map(findIdByName).filter((id): id is string => !!id);

      if (homeTeam.length === 0 || awayTeam.length === 0) {
        console.warn(`Partido fila ${idx + 2} saltado: No se encontraron jugadores válidos.`, {
          originalHome: m.hometeam,
          matchedHome: homeTeam
        });
      }

      // Goleadores: "Alex:2, Ben:1"
      const scorers: Goal[] = (m.scorers || m.goleadores || '').split(',')
        .filter(Boolean)
        .map((s: string) => {
          const [namePart, countPart] = s.split(':');
          const pId = findIdByName(normalize(namePart));
          return pId ? { playerId: pId, count: parseInt(countPart || '1') } : null;
        })
        .filter((g): g is Goal => g !== null);

      const potmId = findIdByName(normalize(m.potm || m.mvp || ''));

      return {
        id: `sheet-${idx}-${Date.now()}`,
        date: m.date || m.fecha || new Date().toISOString().split('T')[0],
        homeTeam,
        awayTeam,
        homeScore: parseInt(m.homescore || m.homeScore || m.goleslocal || '0'),
        awayScore: parseInt(m.awayscore || m.awayScore || m.golesvisitante || '0'),
        scorers,
        potmId: potmId || ''
      };
    }).filter(m => m.homeTeam.length > 0 && m.awayTeam.length > 0);

    console.log("Partidos finales procesados:", matches.length);

    return { players, matches };
  } catch (error: any) {
    console.error("Error en sincronización:", error);
    throw new Error(error.message || "Error al conectar con Google Sheets.");
  }
};
