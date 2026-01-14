
import React from 'react';
import { Standing } from '../types';
import { User } from 'lucide-react';

interface Props {
  standings: Standing[];
  onPlayerClick: (playerId: string) => void;
}

const StandingsTable: React.FC<Props> = ({ standings, onPlayerClick }) => {
  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-slate-700 flex justify-between items-center">
        <h2 className="text-xl font-bold">Clasificación General</h2>
        <span className="text-xs text-slate-500 font-medium italic">Clic en el nombre para ver estadísticas</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-800/50 text-slate-400 text-xs uppercase tracking-wider">
              <th className="px-6 py-4">Pos</th>
              <th className="px-6 py-4">Jugador</th>
              <th className="px-6 py-4 text-center">PJ</th>
              <th className="px-6 py-4 text-center">PG</th>
              <th className="px-6 py-4 text-center">PE</th>
              <th className="px-6 py-4 text-center">PP</th>
              <th className="px-6 py-4 text-center">DG</th>
              <th className="px-6 py-4 text-center font-bold text-slate-100">Pts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {standings.map((s, idx) => (
              <tr key={s.playerId} className="hover:bg-slate-700/30 transition-colors group">
                <td className="px-6 py-4 font-medium text-slate-400">
                  {idx + 1}
                </td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => onPlayerClick(s.playerId)}
                    className="flex items-center font-bold text-slate-100 group-hover:text-blue-400 transition-colors text-left"
                  >
                    <User className="w-4 h-4 mr-2 text-slate-500 group-hover:text-blue-400" />
                    {s.name}
                  </button>
                </td>
                <td className="px-6 py-4 text-center">{s.played}</td>
                <td className="px-6 py-4 text-center text-emerald-400">{s.won}</td>
                <td className="px-6 py-4 text-center">{s.drawn}</td>
                <td className="px-6 py-4 text-center text-rose-400">{s.lost}</td>
                <td className="px-6 py-4 text-center">
                  {s.goalsFor - s.goalsAgainst > 0 ? `+${s.goalsFor - s.goalsAgainst}` : s.goalsFor - s.goalsAgainst}
                </td>
                <td className="px-6 py-4 text-center font-black text-blue-400">{s.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StandingsTable;
