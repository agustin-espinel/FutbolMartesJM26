
import React from 'react';
import { Standing, ScorerEntry } from '../types';
import { Trophy, Target, Star, TrendingUp } from 'lucide-react';

interface Props {
  standings: Standing[];
  scorers: ScorerEntry[];
}

const Dashboard: React.FC<Props> = ({ standings, scorers }) => {
  const topPlayer = standings[0];
  const topScorer = scorers[0];
  const mostPotm = [...standings].sort((a, b) => b.potmCount - a.potmCount)[0];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="glass p-6 rounded-2xl flex items-center space-x-4">
        <div className="bg-yellow-500/20 p-3 rounded-xl">
          <Trophy className="text-yellow-500 w-6 h-6" />
        </div>
        <div>
          <p className="text-slate-400 text-sm font-medium">Líder de la Liga</p>
          <h3 className="text-xl font-bold">{topPlayer?.name || 'N/A'}</h3>
        </div>
      </div>

      <div className="glass p-6 rounded-2xl flex items-center space-x-4">
        <div className="bg-emerald-500/20 p-3 rounded-xl">
          <Target className="text-emerald-500 w-6 h-6" />
        </div>
        <div>
          <p className="text-slate-400 text-sm font-medium">Pichichi</p>
          <h3 className="text-xl font-bold">{topScorer?.name || 'N/A'} ({topScorer?.goals || 0})</h3>
        </div>
      </div>

      <div className="glass p-6 rounded-2xl flex items-center space-x-4">
        <div className="bg-purple-500/20 p-3 rounded-xl">
          <Star className="text-purple-500 w-6 h-6" />
        </div>
        <div>
          <p className="text-slate-400 text-sm font-medium">Rey del MVP</p>
          <h3 className="text-xl font-bold">{mostPotm?.name || 'N/A'} ({mostPotm?.potmCount || 0})</h3>
        </div>
      </div>

      <div className="glass p-6 rounded-2xl flex items-center space-x-4">
        <div className="bg-blue-500/20 p-3 rounded-xl">
          <TrendingUp className="text-blue-500 w-6 h-6" />
        </div>
        <div>
          <p className="text-slate-400 text-sm font-medium">Partidos Totales</p>
          <h3 className="text-xl font-bold">{standings[0]?.played || 0}</h3>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
