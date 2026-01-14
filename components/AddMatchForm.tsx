
import React, { useState, useEffect } from 'react';
import { Player, Match, Goal, NextMatch } from '../types';
import { Plus, X, Save, Star } from 'lucide-react';

interface Props {
  players: Player[];
  nextMatch: NextMatch;
  onAdd: (match: Match) => void;
  onClose: () => void;
}

const AddMatchForm: React.FC<Props> = ({ players, nextMatch, onAdd, onClose }) => {
  const [homeTeam, setHomeTeam] = useState<string[]>([]);
  const [awayTeam, setAwayTeam] = useState<string[]>([]);
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [potmId, setPotmId] = useState('');
  const [scorers, setScorers] = useState<Goal[]>([]);

  // Efecto para pre-seleccionar al MVP basado en los votos de la convocatoria
  useEffect(() => {
    if (nextMatch.mvpVotes && Object.keys(nextMatch.mvpVotes).length > 0) {
      const votes: Record<string, number> = {};
      // Fix: Cast Object.values to string[] to resolve the 'unknown' index type error in the forEach loop.
      (Object.values(nextMatch.mvpVotes) as string[]).forEach(id => {
        votes[id] = (votes[id] || 0) + 1;
      });
      
      const winner = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
      if (winner && winner[1] > 0) {
        setPotmId(winner[0]);
      }
    }
  }, [nextMatch]);

  const togglePlayer = (id: string, team: 'home' | 'away') => {
    if (team === 'home') {
      if (homeTeam.includes(id)) setHomeTeam(homeTeam.filter(pid => pid !== id));
      else {
        setHomeTeam([...homeTeam, id]);
        setAwayTeam(awayTeam.filter(pid => pid !== id));
      }
    } else {
      if (awayTeam.includes(id)) setAwayTeam(awayTeam.filter(pid => pid !== id));
      else {
        setAwayTeam([...awayTeam, id]);
        setHomeTeam(homeTeam.filter(pid => pid !== id));
      }
    }
  };

  const addGoal = (playerId: string) => {
    const existing = scorers.find(s => s.playerId === playerId);
    if (existing) {
      setScorers(scorers.map(s => s.playerId === playerId ? { ...s, count: s.count + 1 } : s));
    } else {
      setScorers([...scorers, { playerId, count: 1 }]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (homeTeam.length === 0 || awayTeam.length === 0 || !potmId) {
      alert("Por favor, selecciona los equipos y al MVP del partido");
      return;
    }

    const newMatch: Match = {
      id: Math.random().toString(36).substr(2, 9),
      date: nextMatch.date, // Usamos la fecha de la convocatoria
      homeTeam,
      awayTeam,
      homeScore,
      awayScore,
      scorers,
      potmId
    };
    onAdd(newMatch);
  };

  const winnerVotes = nextMatch.mvpVotes ? Object.values(nextMatch.mvpVotes).filter(id => id === potmId).length : 0;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="glass w-full max-w-2xl rounded-3xl p-8 my-8 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X className="w-6 h-6" />
        </button>
        
        <h2 className="text-2xl font-bold mb-6">Registrar Resultado de la Fecha</h2>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-2 gap-8">
            {/* Teams Section */}
            <div>
              <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Selección de Equipos</label>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {players.map(p => (
                  <div key={p.id} className="flex items-center justify-between bg-slate-800 p-2 rounded-lg">
                    <span className="text-sm font-medium">{p.name}</span>
                    <div className="flex space-x-1">
                      <button 
                        type="button"
                        onClick={() => togglePlayer(p.id, 'home')}
                        className={`px-3 py-1 rounded text-xs font-bold transition-colors ${homeTeam.includes(p.id) ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400'}`}
                      >L</button>
                      <button 
                        type="button"
                        onClick={() => togglePlayer(p.id, 'away')}
                        className={`px-3 py-1 rounded text-xs font-bold transition-colors ${awayTeam.includes(p.id) ? 'bg-rose-600 text-white' : 'bg-slate-700 text-slate-400'}`}
                      >V</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Score Section */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Marcador Final</label>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <input 
                      type="number" 
                      value={homeScore} 
                      onChange={e => setHomeScore(parseInt(e.target.value) || 0)}
                      className="w-full bg-slate-800 border-0 rounded-xl p-4 text-center text-2xl font-black text-blue-400 focus:ring-2 ring-blue-500 outline-none"
                    />
                  </div>
                  <span className="text-slate-600 font-black text-xl">VS</span>
                  <div className="flex-1">
                    <input 
                      type="number" 
                      value={awayScore} 
                      onChange={e => setAwayScore(parseInt(e.target.value) || 0)}
                      className="w-full bg-slate-800 border-0 rounded-xl p-4 text-center text-2xl font-black text-rose-400 focus:ring-2 ring-rose-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest mb-2 flex justify-between">
                  <span>MVP del Partido</span>
                  {winnerVotes > 0 && <span className="text-[9px] text-purple-400 animate-pulse flex items-center"><Star className="w-3 h-3 mr-1 fill-current"/> Sugerido por votos</span>}
                </label>
                <select 
                  value={potmId} 
                  onChange={e => setPotmId(e.target.value)}
                  className="w-full bg-slate-800 border-0 rounded-xl p-4 text-sm font-bold focus:ring-2 ring-purple-500 outline-none appearance-none cursor-pointer"
                >
                  <option value="">Selecciona MVP...</option>
                  {players.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Scorers Section */}
          <div>
            <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Goleadores</label>
            <div className="flex flex-wrap gap-2 mb-4 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
               {[...homeTeam, ...awayTeam].length > 0 ? [...homeTeam, ...awayTeam].map(pid => (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => addGoal(pid)}
                    className="bg-slate-800 hover:bg-emerald-600 px-3 py-2 rounded-lg text-xs font-bold transition-colors flex items-center border border-white/5"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    {players.find(p => p.id === pid)?.name}
                  </button>
               )) : <p className="text-xs text-slate-500 italic">Selecciona jugadores para los equipos primero.</p>}
            </div>
            {scorers.length > 0 && (
              <div className="bg-slate-900/50 p-4 rounded-2xl flex flex-wrap gap-3 border border-white/5">
                {scorers.map(s => (
                  <div key={s.playerId} className="flex items-center bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase">
                    {players.find(p => p.id === s.playerId)?.name} <span className="ml-1.5 bg-emerald-500 text-slate-950 px-1.5 rounded">{s.count}</span>
                    <button 
                      type="button" 
                      onClick={() => setScorers(scorers.filter(sc => sc.playerId !== s.playerId))}
                      className="ml-2 text-emerald-400 hover:text-white"
                    ><X className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button 
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 py-4 rounded-2xl font-black text-lg flex items-center justify-center transition-all shadow-xl shadow-blue-900/40"
          >
            <Save className="w-5 h-5 mr-2" />
            GUARDAR RESULTADO OFICIAL
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddMatchForm;
