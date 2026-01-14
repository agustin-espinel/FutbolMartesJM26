
import React, { useState } from 'react';
import { X, Share2, Copy, CheckCircle2, MessageSquare, Info, AlertTriangle, Rocket, ExternalLink } from 'lucide-react';
import { SHARED_SHEET_ID } from '../constants';
import DeploymentModal from './DeploymentModal';

interface Props {
  onClose: () => void;
}

const ShareLeagueModal: React.FC<Props> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [showDeploy, setShowDeploy] = useState(false);

  const sheetId = SHARED_SHEET_ID || localStorage.getItem('pitchpulse_sheet_id') || '';
  
  // Construcción robusta de la URL
  const baseUrl = window.location.origin + window.location.pathname;
  const shareUrl = sheetId ? `${baseUrl}?sheet=${sheetId}` : baseUrl;

  // Detectar si es un link de previsualización privada
  const isPreview = window.location.hostname.includes('usercontent.goog') || 
                    window.location.hostname.includes('localhost') ||
                    window.location.hostname.includes('127.0.0.1');

  const whatsappMessage = `⚽ *¡Salió la Liga del Martes!* ⚽\n\nMirá las tablas, anotate para el próximo y votá al MVP acá:\n👉 ${shareUrl}\n\n(Se sincroniza solo, no tenés que cargar nada)`;

  const copyToClipboard = (text: string, setStatus: (s: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setStatus(true);
    setTimeout(() => setStatus(false), 2000);
  };

  if (showDeploy) return <DeploymentModal onClose={() => setShowDeploy(false)} />;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={onClose} />
      
      <div className="glass w-full max-w-lg rounded-3xl overflow-hidden relative animate-in fade-in zoom-in duration-300 border-white/20 shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-gradient-to-r from-blue-900/20 to-slate-900">
          <div className="flex items-center space-x-3">
            <Share2 className="text-blue-400 w-5 h-5" />
            <h2 className="text-xl font-black uppercase tracking-tight italic">Compartir Liga</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 space-y-6">
          {isPreview && (
            <div className="bg-amber-500/10 border border-amber-500/30 p-5 rounded-2xl flex items-start space-x-4">
              <div className="bg-amber-500/20 p-2 rounded-lg shrink-0">
                <AlertTriangle className="text-amber-500 w-5 h-5" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xs font-black text-amber-400 uppercase tracking-widest">¡Ojo, Link Privado!</h4>
                <p className="text-[10px] text-slate-300 leading-relaxed">
                  Estás en el modo de edición. Este link <b>no funcionará</b> para tus amigos (les dará error 404). Primero debés publicar la app en Vercel.
                </p>
                <button 
                  onClick={() => setShowDeploy(true)}
                  className="flex items-center text-[10px] font-black text-amber-500 hover:text-white transition-colors uppercase underline decoration-2 underline-offset-4"
                >
                  <Rocket className="w-3 h-3 mr-1.5" /> Ver cómo publicar gratis
                </button>
              </div>
            </div>
          )}

          {!isPreview && (
            <div className="bg-blue-500/10 border border-blue-500/20 p-5 rounded-2xl flex items-start space-x-4">
              <div className="bg-blue-500/20 p-2 rounded-lg shrink-0">
                <Info className="text-blue-400 w-5 h-5" />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Pasales este link a tus amigos. Cuando lo abran, la app cargará automáticamente tu planilla de Google Sheets.
              </p>
            </div>
          )}

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Link Directo</label>
            <div className="flex space-x-2">
              <div className="flex-1 bg-slate-900 border border-white/5 rounded-xl px-4 py-3 text-xs font-mono text-blue-400 truncate">
                {shareUrl}
              </div>
              <button 
                onClick={() => copyToClipboard(shareUrl, setCopied)}
                className={`px-4 rounded-xl font-bold text-xs transition-all flex items-center space-x-2 ${copied ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
              >
                {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mensaje para WhatsApp</label>
            <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-4 text-xs text-slate-400 italic leading-relaxed relative group">
              "{whatsappMessage}"
              <button 
                onClick={() => copyToClipboard(whatsappMessage, setCopiedMsg)}
                className="absolute top-2 right-2 bg-slate-800 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-emerald-600 hover:text-white"
                title="Copiar mensaje"
              >
                {copiedMsg ? <CheckCircle2 className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 bg-slate-900 border-t border-slate-800">
          <button 
            onClick={onClose}
            className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all"
          >
            ¡Entendido!
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareLeagueModal;
