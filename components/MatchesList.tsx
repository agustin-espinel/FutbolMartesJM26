
import React from 'react';
import { Match, Player } from '../types';
import { Calendar, User } from 'lucide-react';

interface Props {
  matches: Match[];
  players: Player[];
}

const MatchesList: React.FC<Props> = ({ matches, players }) => {
  const getPlayerName = (id: string) => players.find(p => p.id === id)?.name || 'Desconocido';

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold px-2 mb-4">Historial de Partidos</h2>
      {matches.slice().reverse().map(match => (
        <div key={match.id} className="glass p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center text-slate-400 text-sm">
              <Calendar className="w-4 h-4 mr-2" />
              {new Date(match.date).toLocaleDateString('es-ES', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
            <div className="bg-purple-500/10 text-purple-400 px-3 py-1 rounded-full text-xs font-bold flex items-center">
              <User className="w-3 h-3 mr-1" />
              MVP: {getPlayerName(match.potmId)}
            </div>
          </div>

          <div className="grid grid-cols-3 items-center mb-6">
            <div className="text-right pr-4">
              <p className="text-xs text-slate-500 mb-1 uppercase tracking-widest font-bold">Local</p>
              <div className="flex flex-wrap justify-end gap-1">
                {match.homeTeam.map(pid => (
                  <span key={pid} className="text-xs bg-slate-800 px-2 py-0.5 rounded">{getPlayerName(pid)}</span>
                ))}
              </div>
            </div>

            <div className="flex justify-center items-center space-x-6">
              <span className="text-4xl font-black">{match.homeScore}</span>
              <span className="text-slate-600 font-bold">VS</span>
              <span className="text-4xl font-black">{match.awayScore}</span>
            </div>

            <div className="text-left pl-4">
              <p className="text-xs text-slate-500 mb-1 uppercase tracking-widest font-bold">Visitante</p>
              <div className="flex flex-wrap gap-1">
                {match.awayTeam.map(pid => (
                  <span key={pid} className="text-xs bg-slate-800 px-2 py-0.5 rounded">{getPlayerName(pid)}</span>
                ))}
              </div>
            </div>
          </div>

          {match.scorers.length > 0 && (
            <div className="border-t border-slate-700 pt-4 mt-2">
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-2">Goleadores</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {match.scorers.map(s => (
                  <div key={s.playerId} className="flex items-center text-sm text-slate-300">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
                    {getPlayerName(s.playerId)} {s.count > 1 ? `x${s.count}` : ''}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default MatchesList;
