
import React, { useState } from 'react';
import { Player, NextMatch } from '../types';
import { Trophy, Vote, CheckCircle2, Star, Users, Info } from 'lucide-react';

interface Props {
  players: Player[];
  nextMatch: NextMatch;
  onUpdate: (nextMatch: NextMatch) => void;
}

const MVPVoteView: React.FC<Props> = ({ players, nextMatch, onUpdate }) => {
  const [voterId, setVoterId] = useState('');
  const [votedId, setVotedId] = useState('');

  const handleVote = () => {
    if (!voterId || !votedId) return;
    const newVotes = { ...(nextMatch.mvpVotes || {}), [voterId]: votedId };
    onUpdate({ ...nextMatch, mvpVotes: newVotes });
    setVotedId('');
  };

  const votesTally: Record<string, number> = {};
  (Object.values(nextMatch.mvpVotes || {}) as string[]).forEach(pid => {
    votesTally[pid] = (votesTally[pid] || 0) + 1;
  });

  const sortedVotes = Object.entries(votesTally)
    .map(([pid, count]) => ({ player: players.find(p => p.id === pid), count }))
    .filter(item => item.player)
    .sort((a, b) => b.count - a.count);

  const topVoted = sortedVotes[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="text-center space-y-2 mb-4">
        <h2 className="text-3xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 uppercase">
          Elegí a la Figura
        </h2>
        <div className="flex items-center justify-center space-x-2 text-slate-400 text-xs font-medium">
          <Info className="w-3.5 h-3.5 text-blue-400" />
          <p>Solo habrá un MVP oficial por fecha según la votación del grupo.</p>
        </div>
      </div>

      {topVoted && topVoted.count > 0 && (
        <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 p-6 rounded-3xl flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-4">
            <div className="bg-purple-500 p-3 rounded-2xl shadow-lg shadow-purple-900/50">
              <Trophy className="text-white w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Favorito de la Semana</p>
              <h3 className="text-2xl font-black text-white">{topVoted.player?.name}</h3>
            </div>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black text-purple-400">{topVoted.count}</span>
            <p className="text-[10px] font-bold text-slate-500 uppercase">Votos</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Formulario de Voto */}
        <div className="glass rounded-3xl p-6 border-purple-500/30 bg-purple-500/5 shadow-xl flex flex-col min-h-[400px]">
          <div className="flex items-center space-x-3 mb-6">
            <Vote className="text-purple-400 w-6 h-6" />
            <h3 className="text-lg font-bold uppercase tracking-tight italic">Mi Voto</h3>
          </div>

          <div className="space-y-5 flex-1 flex flex-col justify-center">
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 ml-1">¿Quién sos vos?</label>
              <select 
                value={voterId}
                onChange={(e) => setVoterId(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-4 py-3 text-slate-200 outline-none focus:border-purple-500 transition-all appearance-none cursor-pointer text-sm font-bold"
              >
                <option value="">Seleccioná tu nombre...</option>
                {players.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2 ml-1">¿Quién la rompió?</label>
              <select 
                value={votedId}
                onChange={(e) => setVotedId(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-4 py-3 text-slate-200 outline-none focus:border-purple-500 transition-all appearance-none cursor-pointer text-sm font-bold"
              >
                <option value="">Elegí al mejor...</option>
                {players.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <button 
              onClick={handleVote}
              disabled={!voterId || !votedId}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 py-3.5 rounded-2xl font-black text-white transition-all shadow-xl shadow-purple-900/40 flex items-center justify-center group uppercase text-sm tracking-widest mt-2"
            >
              <Trophy className="w-4 h-4 mr-2 group-hover:scale-125 transition-transform" />
              Confirmar Voto
            </button>

            {voterId && nextMatch.mvpVotes && nextMatch.mvpVotes[voterId] && (
              <div className="flex items-center justify-center p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl animate-in fade-in zoom-in mt-4">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 mr-2" />
                <span className="text-[10px] font-black text-emerald-400 uppercase">Voto registrado, crack</span>
              </div>
            )}
          </div>
        </div>

        {/* Ranking Semanal */}
        <div className="glass rounded-3xl p-6 border-yellow-500/30 bg-yellow-500/5 shadow-xl flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold flex items-center uppercase tracking-tight italic">
              <Star className="text-yellow-500 w-5 h-5 mr-3 fill-current" />
              Votos Hoy
            </h3>
            <span className="bg-slate-900 px-3 py-1 rounded-full text-[9px] font-black text-slate-400 uppercase">
              {Object.keys(nextMatch.mvpVotes || {}).length} Total
            </span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
            {sortedVotes.length > 0 ? (
              <div className="space-y-3">
                {sortedVotes.map((item, idx) => (
                  <div key={item.player?.id} className="flex justify-between items-center bg-slate-900/50 p-3.5 rounded-2xl border border-white/5 group hover:border-purple-500/30 transition-colors">
                    <div className="flex items-center space-x-3">
                      <span className={`text-[10px] font-black w-5 h-5 rounded flex items-center justify-center ${idx === 0 ? 'bg-yellow-500 text-slate-950' : 'bg-slate-800 text-slate-500'}`}>
                        {idx + 1}
                      </span>
                      <span className="font-bold text-sm text-slate-100">{item.player?.name}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-sm font-black text-purple-400 mr-1">{item.count}</span>
                      <Vote className="w-3 h-3 text-slate-600" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-500 text-center space-y-4 h-full">
                <div className="bg-slate-800 p-4 rounded-full opacity-20">
                  <Users className="w-10 h-10" />
                </div>
                <p className="italic text-xs">Esperando los primeros votos...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MVPVoteView;
