
import { GoogleGenAI } from "@google/genai";
import { Standing, Match, ScorerEntry } from "../types";

export const getLeagueAnalysis = async (
  standings: Standing[],
  matches: Match[],
  scorers: ScorerEntry[]
): Promise<string> => {
  const apiKey = (process.env as any).API_KEY;
  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    Actúa como un relator de fútbol argentino apasionado (estilo Mariano Closs o el Pollo Vignolo). 
    Analizá los datos de nuestra liga de amigos y danos un reporte "picante" del Pulso de la Liga.
    Usa modismos argentinos (pibe, crack, pecho frío, qué locura, una pinturita, terrible quilombo, laburante, etc.).
    
    Analizá:
    - Quién es el puntero y si le da el cuero para salir campeón.
    - El "Pichichi" (máximo goleador) y si tiene el arco entre ceja y ceja.
    - El último partido: ¿Fue un partidazo o un bodrio?
    - Motivá a los que van abajo, tratalos de "pechos fríos" de forma graciosa si hace falta.
    
    Datos:
    Clasificación: ${JSON.stringify(standings.map(s => ({ nombre: s.name, pts: s.points, dg: s.goalsFor - s.goalsAgainst })))}
    Goleadores: ${JSON.stringify(scorers.slice(0, 3))}
    Último Resultado: ${JSON.stringify(matches[matches.length - 1])}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "¡Se me cortó la transmisión, pibe! (Análisis no disponible)";
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return "¡El VAR está revisando la jugada y no hay señal! Volvé en un rato.";
  }
};
