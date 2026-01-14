
import React, { useState } from 'react';
import { Player, Match } from '../types';
import { X, Download, Upload, Trash2, Sparkles, Database, FileSpreadsheet, RefreshCw, ExternalLink, AlertCircle, CheckCircle2, Wifi } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { fetchFromSheets } from '../services/googleSheetsService';
import { SHARED_SHEET_ID } from '../constants';

interface Props {
  players: Player[];
  matches: Match[];
  onImport: (players: Player[], matches: Match[]) => void;
  onClose: () => void;
  onClear: () => void;
}

const DataSettings: React.FC<Props> = ({ players, matches, onImport, onClose, onClear }) => {
  const [jsonInput, setJsonInput] = useState('');
  const [aiInput, setAiInput] = useState('');
  const [sheetId, setSheetId] = useState(SHARED_SHEET_ID || localStorage.getItem('pitchpulse_sheet_id') || '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSyncSheets = async () => {
    const idToUse = SHARED_SHEET_ID || sheetId;
    if (!idToUse) return alert('Por favor, introduce el ID de tu Google Sheet.');
    
    setIsSyncing(true);
    try {
      const { players: sPlayers, matches: sMatches } = await fetchFromSheets(idToUse);
      
      if (sPlayers.length === 0) {
        throw new Error("Se leyó el Excel pero no se encontró ningún jugador.");
      }

      if (!SHARED_SHEET_ID) {
        localStorage.setItem('pitchpulse_sheet_id', idToUse);
      }
      
      onImport(sPlayers, sMatches);
      alert(`¡Éxito! Cargados ${sPlayers.length} jugadores y ${sMatches.length} partidos.`);
      onClose();
    } catch (error: any) {
      alert(`ERROR: ${error.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAiImport = async () => {
    if (!aiInput.trim()) return;
    setIsProcessing(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      Convert text into JSON. Players: ${JSON.stringify(players.map(p => ({ id: p.id, name: p.name })))}.
      Output ONLY JSON: { "matches": [{ "id": "string", "date": "YYYY-MM-DD", "homeTeam": ["id"], "awayTeam": ["id"], "homeScore": number, "awayScore": number, "scorers": [{"playerId": "id", "count": number}], "potmId": "id" }] }
      Text: "${aiInput}"
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      const result = JSON.parse(response.text || '{}');
      if (result.matches) {
        onImport(players, [...matches, ...result.matches]);
        onClose();
      }
    } catch (error) {
      alert('Error procesando texto.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="glass w-full max-w-2xl rounded-3xl overflow-hidden relative flex flex-col max-h-[90vh] shadow-2xl border-white/20">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center space-x-2">
            <Database className="text-blue-500 w-5 h-5" />
            <h2 className="text-xl font-bold">Gestión de la Liga</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8">
          {SHARED_SHEET_ID && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl flex items-start space-x-4">
              <div className="bg-emerald-500/20 p-2 rounded-lg">
                <Wifi className="text-emerald-400 w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-tight">Conexión Central Activa</h3>
                <p className="text-xs text-slate-400 mt-1 italic">
                  Esta aplicación está configurada para usar la base de datos oficial de la liga. Los datos se sincronizan automáticamente al abrir el sitio.
                </p>
                <button 
                  onClick={handleSyncSheets}
                  disabled={isSyncing}
                  className="mt-3 text-[10px] font-black uppercase tracking-widest bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-lg flex items-center hover:bg-emerald-400 transition-colors"
                >
                  {isSyncing ? <RefreshCw className="w-3 h-3 animate-spin mr-1.5" /> : <RefreshCw className="w-3 h-3 mr-1.5" />}
                  Forzar Sincronización
                </button>
              </div>
            </div>
          )}

          {!SHARED_SHEET_ID && (
            <section className="space-y-4 bg-blue-500/5 p-5 rounded-2xl border border-blue-500/20">
              <div className="flex items-center space-x-2 text-blue-400">
                <FileSpreadsheet className="w-5 h-5" />
                <h3 className="text-sm font-black uppercase tracking-widest">Sincronizar Manualmente</h3>
              </div>
              <div className="flex space-x-2">
                <input 
                  type="text"
                  value={sheetId}
                  onChange={(e) => setSheetId(e.target.value)}
                  className="flex-1 bg-slate-950 rounded-xl px-4 py-3 text-sm border border-slate-800 focus:border-blue-500 outline-none font-mono"
                  placeholder="ID del Google Sheet..."
                />
                <button 
                  onClick={handleSyncSheets}
                  disabled={isSyncing}
                  className="bg-blue-600 hover:bg-blue-500 px-6 rounded-xl font-black text-sm transition-all flex items-center disabled:opacity-50"
                >
                  {isSyncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Sync'}
                </button>
              </div>
            </section>
          )}

          <section className="space-y-4">
            <div className="flex items-center space-x-2 text-purple-400">
              <Sparkles className="w-4 h-4" />
              <h3 className="text-sm font-bold uppercase tracking-widest">Importar desde WhatsApp (IA)</h3>
            </div>
            <textarea 
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              className="w-full bg-slate-900 rounded-xl p-4 text-sm border border-slate-800 h-24 focus:border-purple-500 outline-none"
              placeholder="Pega el resumen del partido aquí..."
            />
            <button 
              onClick={handleAiImport}
              disabled={isProcessing}
              className="w-full bg-purple-600 hover:bg-purple-500 py-3 rounded-xl font-bold text-sm transition-colors"
            >
              {isProcessing ? 'Procesando...' : 'Analizar con Gemini'}
            </button>
          </section>

          <section className="p-4 bg-rose-500/5 rounded-2xl border border-rose-500/20">
            <button 
              onClick={() => { if(confirm('¿Borrar todos los datos locales?')) onClear(); }}
              className="text-xs text-rose-500/70 hover:text-rose-400 font-bold flex items-center uppercase"
            >
              <Trash2 className="w-3 h-3 mr-2" /> Resetear Cache Local
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DataSettings;
