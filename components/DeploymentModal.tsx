
import React from 'react';
import { X, Rocket, Github, Globe, Key, AlertTriangle, MoveRight, Download, CheckCircle2 } from 'lucide-react';

interface Props {
  onClose: () => void;
}

const DeploymentModal: React.FC<Props> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md" onClick={onClose} />
      
      <div className="glass w-full max-w-2xl rounded-3xl overflow-hidden relative animate-in fade-in zoom-in duration-300 border-white/20 shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-gradient-to-r from-slate-900 to-blue-900/20">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Rocket className="text-white w-5 h-5" />
            </div>
            <h2 className="text-xl font-black uppercase tracking-tighter italic">Guía: Cómo publicar tu Liga</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 md:p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          
          <div className="flex items-start space-x-4">
            <div className="bg-blue-600/20 text-blue-400 p-3 rounded-2xl font-black shrink-0">1</div>
            <div className="flex-1">
              <h4 className="font-bold text-slate-100 uppercase text-xs tracking-widest mb-1 flex items-center">
                <Download className="w-4 h-4 mr-2" /> Descargar Código
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Hacé clic en el botón <strong>Download</strong> (ícono de ZIP o flecha) que ves en la barra de herramientas de este editor. Guardalo y descomprimilo en tu PC.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="bg-blue-600/20 text-blue-400 p-3 rounded-2xl font-black shrink-0">2</div>
            <div className="flex-1">
              <h4 className="font-bold text-slate-100 uppercase text-xs tracking-widest mb-1 flex items-center">
                <Github className="w-4 h-4 mr-2" /> Subir a GitHub
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Creá un nuevo repositorio en <a href="https://github.com/new" target="_blank" className="text-blue-400 underline">GitHub</a>. Elegí la opción <strong>"uploading an existing file"</strong> y arrastrá todos los archivos que descargaste. No olvides darle a "Commit changes".
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="bg-blue-600/20 text-blue-400 p-3 rounded-2xl font-black shrink-0">3</div>
            <div className="flex-1">
              <h4 className="font-bold text-slate-100 uppercase text-xs tracking-widest mb-1 flex items-center">
                <Globe className="w-4 h-4 mr-2" /> Conectar Vercel
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Entrá a <a href="https://vercel.com" target="_blank" className="text-blue-400 underline">Vercel</a>, vinculá tu GitHub e importa el proyecto.
              </p>
              <div className="mt-3 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                <p className="text-[10px] text-emerald-400 font-bold mb-2 flex items-center">
                  <Key className="w-3 h-3 mr-1" /> PASO VITAL: Variables de Entorno
                </p>
                <p className="text-[10px] text-slate-300">
                  En la configuración de Vercel, buscá <strong>Environment Variables</strong> y agregá:<br/>
                  <code className="text-white">API_KEY</code> = <span className="text-slate-500 italic">(Tu clave de Google Gemini)</span>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/30 p-5 rounded-2xl">
            <h4 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-2 flex items-center">
              <CheckCircle2 className="w-4 h-4 mr-2" /> ¿Por qué hacer esto?
            </h4>
            <ul className="text-[10px] text-slate-400 space-y-2 list-disc ml-4">
              <li>Tus amigos podrán entrar desde el celular sin errores.</li>
              <li>La app será 100% tuya y gratuita para siempre.</li>
              <li>El link de WhatsApp funcionará correctamente.</li>
            </ul>
          </div>
        </div>

        <div className="p-6 bg-slate-900/80 border-t border-slate-800">
          <button 
            onClick={onClose}
            className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-black text-sm transition-all shadow-xl shadow-blue-900/40 uppercase tracking-widest"
          >
            ¡Entendido, manos a la obra!
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeploymentModal;
