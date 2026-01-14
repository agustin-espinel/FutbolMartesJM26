
import React, { useState } from 'react';
import { Player, NextMatch, AttendanceStatus } from '../types';
import { Calendar, Clock, MapPin, CheckCircle2, HelpCircle, XCircle, Users, Edit2, Save, X, Info } from 'lucide-react';

interface Props {
  players: Player[];
  nextMatch: NextMatch;
  onUpdate: (nextMatch: NextMatch) => void;
}

const MAX_TITULARES = 16;

const NextMatchView: React.FC<Props> = ({ players, nextMatch, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(nextMatch);

  const handleUpdateStatus = (playerId: string, status: AttendanceStatus) => {
    const newAttendance = { ...nextMatch.attendance, [playerId]: status };
    let newOrder = [...(nextMatch.attendanceOrder || [])];

    if (status === 'yes') {
      if (!newOrder.includes(playerId)) {
        newOrder.push(playerId);
      }
    } else {
      newOrder = newOrder.filter(id => id !== playerId);
    }

    onUpdate({ 
      ...nextMatch, 
      attendance: newAttendance,
      attendanceOrder: newOrder
    });
  };

  const saveChanges = () => {
    onUpdate(editForm);
    setIsEditing(false);
  };

  const confirmedIds = nextMatch.attendanceOrder || [];
  const titularesIds = confirmedIds.slice(0, MAX_TITULARES);
  const suplentesIds = confirmedIds.slice(MAX_TITULARES);

  const titulares = titularesIds.map(id => players.find(p => p.id === id)).filter(Boolean) as Player[];
  const suplentes = suplentesIds.map(id => players.find(p => p.id === id)).filter(Boolean) as Player[];
  
  const maybe = players.filter(p => nextMatch.attendance[p.id] === 'maybe');
  const no = players.filter(p => nextMatch.attendance[p.id] === 'no');

  // Ajustar fecha para visualización (el input date usa YYYY-MM-DD)
  // Añadimos T12:00:00 para evitar que la creación del objeto Date mueva el día por zona horaria
  const displayDate = new Date(nextMatch.date + 'T12:00:00');

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Event Card */}
      <div className="glass rounded-3xl overflow-hidden relative border-blue-500/30 shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-purple-500 to-emerald-500"></div>
        <div className="p-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-black mb-2 italic tracking-tighter uppercase">PRÓXIMA CONVOCATORIA</h2>
              <div className="flex flex-col space-y-2">
                {isEditing ? (
                  <div className="space-y-2 bg-slate-900/50 p-4 rounded-xl">
                    <input 
                      type="date" 
                      value={editForm.date} 
                      onChange={e => setEditForm({...editForm, date: e.target.value})}
                      className="bg-slate-800 border-0 rounded-lg px-3 py-1 text-sm w-full text-white outline-none focus:ring-1 ring-blue-500"
                    />
                    <input 
                      type="time" 
                      value={editForm.time} 
                      onChange={e => setEditForm({...editForm, time: e.target.value})}
                      className="bg-slate-800 border-0 rounded-lg px-3 py-1 text-sm w-full text-white outline-none focus:ring-1 ring-blue-500"
                    />
                    <input 
                      type="text" 
                      value={editForm.location} 
                      onChange={e => setEditForm({...editForm, location: e.target.value})}
                      className="bg-slate-800 border-0 rounded-lg px-3 py-1 text-sm w-full text-white outline-none focus:ring-1 ring-blue-500"
                      placeholder="Lugar..."
                    />
                    <div className="flex space-x-2 pt-2">
                      <button onClick={saveChanges} className="bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center transition-colors">
                        <Save className="w-3 h-3 mr-1" /> Guardar
                      </button>
                      <button onClick={() => setIsEditing(false)} className="bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center transition-colors">
                        <X className="w-3 h-3 mr-1" /> Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center text-slate-100 font-bold italic capitalize">
                      <Calendar className="w-5 h-5 mr-3 text-blue-500" />
                      {displayDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </div>
                    <div className="flex items-center text-slate-300 font-medium italic">
                      <Clock className="w-5 h-5 mr-3 text-blue-500" />
                      {nextMatch.time} hs
                    </div>
                    <div className="flex items-center text-slate-300 font-medium italic">
                      <MapPin className="w-5 h-5 mr-3 text-blue-500" />
                      {nextMatch.location}
                    </div>
                  </>
                )}
              </div>
            </div>
            {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-slate-400 hover:text-white"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5 relative overflow-hidden">
                <div className="text-2xl font-black text-emerald-400">{titulares.length}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Titulares</div>
                {titulares.length >= MAX_TITULARES && (
                  <div className="absolute top-0 right-0 p-1 bg-emerald-500 text-[8px] font-black text-slate-950 uppercase px-2 rounded-bl-lg shadow-lg">LLENO</div>
                )}
             </div>
             <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                <div className="text-2xl font-black text-blue-400">{suplentes.length}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Suplentes</div>
             </div>
             <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                <div className="text-2xl font-black text-yellow-400">{maybe.length}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Dudas</div>
             </div>
             <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                <div className="text-2xl font-black text-rose-400">{no.length}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Bajas</div>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Attendance List */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass rounded-2xl p-6 border-white/5 shadow-xl">
            <div className="flex items-center space-x-2 mb-6">
              <Users className="text-blue-500 w-5 h-5" />
              <h3 className="font-bold uppercase italic tracking-tight">Confirmar asistencia</h3>
            </div>
            
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {players.map(p => {
                const status = nextMatch.attendance[p.id];
                const orderIdx = (nextMatch.attendanceOrder || []).indexOf(p.id);
                const isTitular = orderIdx !== -1 && orderIdx < MAX_TITULARES;
                const isSuplente = orderIdx !== -1 && orderIdx >= MAX_TITULARES;

                return (
                  <div key={p.id} className="flex items-center justify-between bg-slate-800/40 p-3 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{p.name}</span>
                      {isTitular && <span className="text-[9px] text-emerald-500 font-bold uppercase">Titular #{orderIdx + 1}</span>}
                      {isSuplente && <span className="text-[9px] text-blue-400 font-bold uppercase">Suplente #{orderIdx - MAX_TITULARES + 1}</span>}
                    </div>
                    <div className="flex space-x-1">
                      <button 
                        onClick={() => handleUpdateStatus(p.id, 'yes')}
                        className={`p-2 rounded-lg transition-all ${status === 'yes' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/40 scale-105' : 'bg-slate-700/50 text-slate-400 hover:bg-slate-600'}`}
                        title="Voy"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(p.id, 'maybe')}
                        className={`p-2 rounded-lg transition-all ${status === 'maybe' ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-900/40 scale-105' : 'bg-slate-700/50 text-slate-400 hover:bg-slate-600'}`}
                        title="Duda"
                      >
                        <HelpCircle className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(p.id, 'no')}
                        className={`p-2 rounded-lg transition-all ${status === 'no' ? 'bg-rose-500 text-white shadow-lg shadow-rose-900/40 scale-105' : 'bg-slate-700/50 text-slate-400 hover:bg-slate-600'}`}
                        title="No voy"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Real-time Roster View */}
        <div className="lg:col-span-2 space-y-6">
          {/* Titulares Section */}
          <div className="glass rounded-2xl p-6 bg-emerald-500/5 border-emerald-500/20 shadow-xl">
            <h4 className="text-xs font-black text-emerald-500 uppercase tracking-widest flex items-center mb-6">
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Titulares confirmados ({titulares.length}/16)
            </h4>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {titulares.map((p, i) => (
                <div key={p.id} className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl flex items-center justify-between group animate-in slide-in-from-bottom-2 duration-300">
                  <span className="text-xs font-bold text-emerald-400 truncate pr-2">{p.name}</span>
                  <span className="text-[10px] font-black text-emerald-500/30">#{i + 1}</span>
                </div>
              ))}
              {Array.from({ length: Math.max(0, 16 - titulares.length) }).map((_, i) => (
                <div key={`empty-${i}`} className="border border-dashed border-slate-700 px-3 py-2 rounded-xl flex items-center justify-center opacity-30">
                  <span className="text-[10px] font-bold text-slate-600 italic">LIBRE</span>
                </div>
              ))}
            </div>
          </div>

          {/* Suplentes Section */}
          <div className="glass rounded-2xl p-6 bg-blue-500/5 border-blue-500/20 shadow-xl">
            <h4 className="text-xs font-black text-blue-400 uppercase tracking-widest flex items-center mb-6">
              <Info className="w-4 h-4 mr-2" />
              Banco de suplentes ({suplentes.length})
            </h4>
            
            {suplentes.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {suplentes.map((p, i) => (
                  <div key={p.id} className="bg-blue-500/10 border border-blue-500/20 px-4 py-2 rounded-full flex items-center space-x-2 animate-in slide-in-from-right-2 duration-300">
                    <span className="text-[10px] font-black text-blue-400/50">{i + 1}</span>
                    <span className="text-xs font-bold text-blue-400">{p.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-xs italic bg-slate-900/50 p-3 rounded-lg border border-white/5">
                No hay suplentes por ahora. Si se llenan los 16, aparecerán acá.
              </p>
            )}
          </div>

          {/* Bajas y Dudas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass rounded-2xl p-6 bg-rose-500/5 border-rose-500/20 shadow-lg">
              <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-4">Se lo pierden ({no.length})</h4>
              <div className="flex flex-wrap gap-2">
                {no.map(p => (
                  <span key={p.id} className="bg-rose-500/20 text-rose-400 px-3 py-1 rounded-full text-xs font-bold">
                    {p.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="glass rounded-2xl p-6 bg-yellow-500/5 border-yellow-500/20 shadow-lg">
              <h4 className="text-[10px] font-black text-yellow-400 uppercase tracking-widest mb-4">Están con dudas ({maybe.length})</h4>
              <div className="flex flex-wrap gap-2">
                {maybe.map(p => (
                  <span key={p.id} className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold">
                    {p.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NextMatchView;
