
import React, { useState, useEffect, useMemo } from 'react';
import { Player, Match, Standing, ScorerEntry, NextMatch } from './types';
import { calculateStandings, calculateScorers } from './utils/statsEngine';
import { getLeagueAnalysis } from './services/geminiService';
import { loadStoredData, saveMatches, savePlayers, saveNextMatch, clearAllData, getNextTuesdayDate } from './services/dataService';
import { fetchFromSheets } from './services/googleSheetsService';
import { SHARED_SHEET_ID } from './constants';
import Dashboard from './components/Dashboard';
import StandingsTable from './components/StandingsTable';
import MatchesList from './components/MatchesList';
import AddMatchForm from './components/AddMatchForm';
import PlayerProfile from './components/PlayerProfile';
import DataSettings from './components/DataSettings';
import NextMatchView from './components/NextMatchView';
import MVPVoteView from './components/MVPVoteView';
import ShareLeagueModal from './components/ShareLeagueModal';
import { Plus, BarChart3, List, Activity, Sparkles, Trophy, Star, Settings, CalendarDays, Vote, Wifi, WifiOff, RefreshCw, Share2 } from 'lucide-react';

const App: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [nextMatch, setNextMatch] = useState<NextMatch | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState<'standings' | 'matches' | 'next' | 'mvp-vote'>('standings');
  const [isLoaded, setIsLoaded] = useState(false);

  const syncWithSheet = async (id: string) => {
    setIsSyncing(true);
    try {
      const { players: sPlayers, matches: sMatches } = await fetchFromSheets(id);
      if (sPlayers.length > 0) {
        setPlayers(sPlayers);
        setMatches(sMatches);
      }
    } catch (e) {
      console.error("Error en sincronización:", e);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const initApp = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const sheetFromUrl = urlParams.get('sheet');
      
      const data = loadStoredData();
      setPlayers(data.players);
      setMatches(data.matches);
      setNextMatch(data.nextMatch);
      setIsLoaded(true);

      if (sheetFromUrl) {
        localStorage.setItem('pitchpulse_sheet_id', sheetFromUrl);
        await syncWithSheet(sheetFromUrl);
        // Limpiar URL manteniendo el path
        window.history.replaceState({}, document.title, window.location.origin + window.location.pathname);
      } else {
        const targetSheetId = SHARED_SHEET_ID || localStorage.getItem('pitchpulse_sheet_id');
        if (targetSheetId) {
          await syncWithSheet(targetSheetId);
        }
      }
    };

    initApp();

    const interval = setInterval(() => {
      const idealDate = getNextTuesdayDate();
      setNextMatch(prev => {
        if (prev && prev.date < idealDate) {
          return {
            date: idealDate,
            time: '20:00',
            location: prev.location,
            attendance: {},
            attendanceOrder: [],
            mvpVotes: {}
          };
        }
        return prev;
      });
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveMatches(matches);
      savePlayers(players);
      if (nextMatch) saveNextMatch(nextMatch);
    }
  }, [matches, players, nextMatch, isLoaded]);

  const standings = useMemo(() => calculateStandings(players, matches), [players, matches]);
  const scorers = useMemo(() => calculateScorers(players, matches), [players, matches]);

  const handleAddMatch = (newMatch: Match) => {
    setMatches([...matches, newMatch]);
    setIsFormOpen(false);
    setAiAnalysis('');
    if (nextMatch) {
      setNextMatch({ ...nextMatch, mvpVotes: {} });
    }
  };

  const handleImportData = (newPlayers: Player[], newMatches: Match[]) => {
    setPlayers(newPlayers);
    setMatches(newMatches);
    setAiAnalysis('');
  };

  const selectedPlayer = players.find(p => p.id === selectedPlayerId);
  const selectedStanding = standings.find(s => s.playerId === selectedPlayerId);
  const selectedGoals = scorers.find(s => s.playerId === selectedPlayerId)?.goals || 0;

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen pb-24 text-slate-100">
      <header className="sticky top-0 z-40 glass border-b border-slate-800 px-6 py-4 flex justify-between items-center mb-8">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-900/50">
            <Activity className="text-white w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl md:text-2xl font-black tracking-tighter uppercase italic leading-none">Fútbol Martes</h1>
            <div className="flex items-center mt-1">
              {SHARED_SHEET_ID || localStorage.getItem('pitchpulse_sheet_id') ? (
                <div className="flex items-center text-[10px] text-emerald-400 font-bold uppercase tracking-widest">
                  <Wifi className="w-3 h-3 mr-1" /> En línea con la Liga
                </div>
              ) : (
                <div className="flex items-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                  <WifiOff className="w-3 h-3 mr-1" /> Modo Local
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {isSyncing && <RefreshCw className="w-4 h-4 text-blue-400 animate-spin mr-2" />}
          
          <button 
            onClick={() => setIsShareModalOpen(true)}
            className="p-3 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white rounded-xl transition-all flex items-center space-x-2"
          >
            <Share2 className="w-5 h-5" />
            <span className="text-xs font-bold uppercase hidden sm:inline">Compartir</span>
          </button>

          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6">
        <Dashboard standings={standings} scorers={scorers} />

        <section className="mb-12">
          <div className="glass p-8 rounded-3xl relative overflow-hidden group border-purple-500/20">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Sparkles className="w-32 h-32 text-purple-500" />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2">
                  <div className="bg-purple-500/20 p-2 rounded-lg">
                    <Sparkles className="text-purple-400 w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold italic tracking-tight uppercase">El Pulso del Relator</h2>
                </div>
                {!aiAnalysis && !isAnalyzing && (
                  <button onClick={async () => {
                    setIsAnalyzing(true);
                    const analysis = await getLeagueAnalysis(standings, matches, scorers);
                    setAiAnalysis(analysis);
                    setIsAnalyzing(false);
                  }} className="text-xs font-black uppercase tracking-widest text-purple-400 hover:text-purple-300">
                    GENERAR ANÁLISIS ARGENTO
                  </button>
                )}
              </div>

              {isAnalyzing ? (
                <div className="flex items-center space-x-4 animate-pulse">
                  <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce"></div>
                  <p className="text-slate-400 italic font-medium">El relator se está preparando un amargo...</p>
                </div>
              ) : aiAnalysis ? (
                <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed whitespace-pre-line font-medium italic">
                  "{aiAnalysis}"
                </div>
              ) : (
                <p className="text-slate-400 italic">Todavía no hay reporte, pibe. ¡Dale al botón!</p>
              )}
            </div>
          </div>
        </section>

        <div className="mb-12">
          <div className="flex flex-wrap gap-2 md:gap-4 mb-8 bg-slate-900/50 p-2 rounded-3xl border border-white/5 inline-flex">
            <button 
              onClick={() => setActiveTab('standings')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-bold transition-all ${activeTab === 'standings' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              <BarChart3 className="w-5 h-5" />
              <span className="hidden sm:inline">Clasificación</span>
            </button>
            <button 
              onClick={() => setActiveTab('matches')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-bold transition-all ${activeTab === 'matches' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              <List className="w-5 h-5" />
              <span className="hidden sm:inline">Partidos</span>
            </button>
            <button 
              onClick={() => setActiveTab('next')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-bold transition-all ${activeTab === 'next' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              <CalendarDays className="w-5 h-5" />
              <span className="hidden sm:inline">Próximo</span>
            </button>
            <button 
              onClick={() => setActiveTab('mvp-vote')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-bold transition-all ${activeTab === 'mvp-vote' ? 'bg-purple-600 text-white shadow-xl shadow-purple-900/30' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              <Vote className="w-5 h-5" />
              <span className="hidden sm:inline">MVP del partido</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {activeTab === 'standings' && <StandingsTable standings={standings} onPlayerClick={setSelectedPlayerId} />}
              {activeTab === 'matches' && <MatchesList matches={matches} players={players} />}
              {activeTab === 'next' && nextMatch && <NextMatchView players={players} nextMatch={nextMatch} onUpdate={setNextMatch} />}
              {activeTab === 'mvp-vote' && nextMatch && <MVPVoteView players={players} nextMatch={nextMatch} onUpdate={setNextMatch} />}
            </div>

            <div className="lg:col-span-1 space-y-6">
              {activeTab === 'mvp-vote' ? (
                <div className="glass rounded-2xl p-6 border-purple-500/20 sticky top-28">
                  <div className="flex items-center space-x-3 mb-6">
                    <Star className="text-purple-500 w-5 h-5 fill-current" />
                    <h3 className="font-bold uppercase tracking-tight italic">Historial MVPs</h3>
                  </div>
                  <div className="space-y-4">
                    {standings
                      .filter(s => s.potmCount > 0)
                      .sort((a, b) => b.potmCount - a.potmCount)
                      .slice(0, 5)
                      .map((s, idx) => (
                        <div key={s.playerId} className="flex items-center justify-between group">
                          <div className="flex items-center space-x-3">
                            <span className={`text-[10px] font-black w-6 h-6 rounded flex items-center justify-center ${idx === 0 ? 'bg-purple-500 text-white shadow-lg shadow-purple-900/40' : 'bg-slate-800 text-slate-500'}`}>
                              {idx + 1}
                            </span>
                            <button onClick={() => setSelectedPlayerId(s.playerId)} className="font-bold text-slate-200 hover:text-purple-400 transition-colors">
                              {s.name}
                            </button>
                          </div>
                          <span className="font-black text-purple-400">{s.potmCount}</span>
                        </div>
                      ))}
                    {standings.filter(s => s.potmCount > 0).length === 0 && (
                      <p className="text-xs text-slate-500 italic py-4">Aún no hay MVPs coronados.</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="glass rounded-2xl p-6 border-yellow-500/20 sticky top-28">
                  <div className="flex items-center space-x-3 mb-6">
                    <Trophy className="text-yellow-500 w-5 h-5" />
                    <h3 className="font-bold uppercase tracking-tight italic">Pichichi</h3>
                  </div>
                  <div className="space-y-4">
                    {scorers.slice(0, 5).map((s, idx) => (
                      <div key={s.playerId} className="flex items-center justify-between group">
                        <div className="flex items-center space-x-3">
                          <span className={`text-[10px] font-black w-6 h-6 rounded flex items-center justify-center ${idx === 0 ? 'bg-yellow-500 text-slate-900' : 'bg-slate-800 text-slate-500'}`}>
                            {idx + 1}
                          </span>
                          <button onClick={() => setSelectedPlayerId(s.playerId)} className="font-bold text-slate-200 hover:text-blue-400 transition-colors">
                            {s.name}
                          </button>
                        </div>
                        <span className="font-black text-emerald-400">{s.goals}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <button 
        onClick={() => setIsFormOpen(true)}
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center shadow-2xl shadow-blue-900/50 z-50"
      >
        <Plus className="w-8 h-8 text-white" />
      </button>

      {isFormOpen && nextMatch && <AddMatchForm players={players} nextMatch={nextMatch} onAdd={handleAddMatch} onClose={() => setIsFormOpen(false)} />}
      {isSettingsOpen && <DataSettings players={players} matches={matches} onImport={handleImportData} onClose={() => setIsSettingsOpen(false)} onClear={clearAllData} />}
      {isShareModalOpen && <ShareLeagueModal onClose={() => setIsShareModalOpen(false)} />}
      {selectedPlayer && selectedStanding && <PlayerProfile player={selectedPlayer} standing={selectedStanding} goals={selectedGoals} matches={matches} onClose={() => setSelectedPlayerId(null)} />}
    </div>
  );
};

export default App;
