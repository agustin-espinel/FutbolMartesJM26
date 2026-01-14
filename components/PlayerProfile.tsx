
import React from 'react';
import { Player, Match, Standing, ScorerEntry } from '../types';
import { X, Trophy, Target, Star, Calendar, ArrowLeft } from 'lucide-react';

interface Props {
  player: Player;
  standing: Standing;
  goals: number;
  matches: Match[];
  onClose: () => void;
}

const PlayerProfile: React.FC<Props> = ({ player, standing, goals, matches, onClose }) => {
  const playerMatches = matches.filter(m => 
    m.homeTeam.includes(player.id) || m.awayTeam.includes(player.id)
  ).reverse();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 overflow-hidden">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm" onClick={onClose} />
      
      <div className="glass w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden flex flex-col relative animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="p-6 md:p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center space-x-4">
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-800 rounded-full transition-colors md:hidden"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h2 className="text-3xl font-black tracking-tight">{player.name}</h2>
              <p className="text-slate-400 text-sm font-medium uppercase tracking-widest">Perfil del Jugador</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="hidden md:flex p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 md:p-8 flex-1">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50">
              <div className="flex items-center justify-between mb-2">
                <Target className="text-emerald-500 w-5 h-5" />
                <span className="text-2xl font-black">{goals}</span>
              </div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Goles Totales</p>
            </div>
            <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50">
              <div className="flex items-center justify-between mb-2">
                <Calendar className="text-blue-500 w-5 h-5" />
                <span className="text-2xl font-black">{standing.played}</span>
              </div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Partidos</p>
            </div>
            <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50">
              <div className="flex items-center justify-between mb-2">
                <Star className="text-purple-500 w-5 h-5" />
                <span className="text-2xl font-black">{standing.potmCount}</span>
              </div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">MVPs Ganados</p>
            </div>
            <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/50">
              <div className="flex items-center justify-between mb-2">
                <Trophy className="text-yellow-500 w-5 h-5" />
                <span className="text-2xl font-black">{standing.points}</span>
              </div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Puntos Liga</p>
            </div>
          </div>

          {/* Player Match History */}
          <div>
            <h3 className="text-lg font-bold mb-4 px-1">Participación Reciente</h3>
            <div className="space-y-3">
              {playerMatches.map(m => {
                const isHome = m.homeTeam.includes(player.id);
                const won = (isHome && m.homeScore > m.awayScore) || (!isHome && m.awayScore > m.homeScore);
                const draw = m.homeScore === m.awayScore;
                
                return (
                  <div key={m.id} className="bg-slate-800/30 rounded-xl p-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className={`w-2 h-10 rounded-full ${draw ? 'bg-slate-500' : won ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-bold">{isHome ? 'Local' : 'Visitante'}</span>
                          <span className="text-slate-500 text-xs">•</span>
                          <span className="text-slate-400 text-xs">{new Date(m.date).toLocaleDateString()}</span>
                        </div>
                        <div className="font-bold text-lg">
                          {m.homeScore} - {m.awayScore}
                        </div>
                      </div>
                    </div>
                    {m.potmId === player.id && (
                      <div className="bg-purple-500/10 text-purple-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter flex items-center">
                        <Star className="w-3 h-3 mr-1 fill-current" />
                        MVP Partido
                      </div>
                    )}
                  </div>
                );
              })}
              {playerMatches.length === 0 && (
                <div className="text-center py-12 text-slate-500 italic">
                  Aún no ha disputado partidos.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerProfile;
