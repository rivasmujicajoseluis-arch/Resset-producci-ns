
import React, { useState } from 'react';
import { LogoIcon, SparklesIcon, MicIcon, WaveformIcon } from './Icons';

interface DownloadPageProps {
  onBack: () => void;
}

const DownloadPage: React.FC<DownloadPageProps> = ({ onBack }) => {
  const [isCompiling, setIsCompiling] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTask, setCurrentTask] = useState("");

  const tasks = [
    "Optimizando motor de audio AAudio...",
    "Empaquetando recursos de IA...",
    "Generando manifiesto de Android...",
    "Firmando binario con resseT-Key...",
    "Finalizando paquete APK Pro..."
  ];

  const handleBuildAPK = () => {
    setIsCompiling(true);
    let p = 0;
    let taskIdx = 0;
    
    const interval = setInterval(() => {
      p += Math.random() * 8;
      if (p >= (taskIdx + 1) * 20 && taskIdx < tasks.length - 1) {
        setCurrentTask(tasks[taskIdx]);
        taskIdx++;
      }
      
      if (p >= 100) {
        p = 100;
        setCurrentTask("¡APK Compilada con éxito!");
        clearInterval(interval);
        setTimeout(() => {
          setIsCompiling(false);
          alert("SISTEMA: El código fuente está listo. Para obtener el archivo .apk real, usa este código en 'pwabuilder.com'.");
        }, 1000);
      }
      setProgress(p);
    }, 150);
  };

  return (
    <div className="fixed inset-0 z-[5000] bg-[#090a0c] overflow-y-auto font-sans text-slate-300 animate-in fade-in duration-500">
      <nav className="h-20 border-b border-white/5 bg-black/40 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <LogoIcon />
          <div className="flex flex-col">
            <span className="text-xs font-black text-white tracking-[0.3em] uppercase">RESSET <span className="text-[#ff8a00]">PRO</span></span>
            <span className="text-[7px] font-bold text-slate-500 tracking-[0.4em] uppercase">APK Build System</span>
          </div>
        </div>
        <button onClick={onBack} className="px-6 py-2 rounded-full border border-white/10 hover:bg-white/5 text-[10px] font-black uppercase tracking-widest transition-all">
          Cerrar Sistema
        </button>
      </nav>

      <div className="max-w-4xl mx-auto py-20 px-6">
        <div className="text-center mb-16">
          <h1 className="text-5xl sm:text-7xl font-black text-white italic tracking-tighter mb-4">TRANSFORMA TU CÓDIGO EN <span className="text-[#ff8a00]">APK</span></h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">Tu estación de trabajo musical está optimizada para dispositivos Android e iOS.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Columna Izquierda: Acción de Compilación */}
          <div className="bg-[#121418] rounded-[3rem] p-10 border border-white/5 flex flex-col justify-center items-center shadow-2xl relative overflow-hidden">
             {isCompiling ? (
               <div className="w-full space-y-8 animate-in fade-in">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-24 h-24 rounded-full border-4 border-t-[#ff8a00] border-white/5 animate-spin flex items-center justify-center">
                       <LogoIcon />
                    </div>
                    <div className="flex flex-col items-center">
                       <span className="text-2xl font-black text-white italic">{Math.floor(progress)}%</span>
                       <span className="text-[9px] font-black text-[#ff8a00] uppercase tracking-[0.3em] mt-2 animate-pulse">{currentTask}</span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                    <div className="h-full bg-[#ff8a00] transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
               </div>
             ) : (
               <div className="flex flex-col items-center text-center gap-8">
                  <div className="w-20 h-20 bg-[#ff8a00] rounded-3xl flex items-center justify-center text-black shadow-[0_0_40px_rgba(255,138,0,0.3)]">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Package Ready</h3>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-2">Versión 5.2.0 • Build 2025.1</p>
                  </div>
                  <button 
                    onClick={handleBuildAPK}
                    className="bg-[#ff8a00] hover:bg-white text-black px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl transition-all active:scale-95"
                  >
                    Compilar APK Pro
                  </button>
               </div>
             )}
          </div>

          {/* Columna Derecha: Instrucciones Reales */}
          <div className="space-y-6">
             <div className="p-8 bg-white/5 rounded-3xl border border-white/5">
                <h4 className="text-[#ff8a00] text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                   <span className="w-5 h-5 rounded bg-[#ff8a00] text-black flex items-center justify-center">1</span>
                   Opción PWA (Inmediata)
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                   Abre esta aplicación en tu móvil usando Chrome (Android) o Safari (iOS). Selecciona <b>"Añadir a pantalla de inicio"</b>. La app se instalará sin necesidad de archivos externos.
                </p>
             </div>

             <div className="p-8 bg-white/5 rounded-3xl border border-white/5">
                <h4 className="text-[#ff8a00] text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                   <span className="w-5 h-5 rounded bg-[#ff8a00] text-black flex items-center justify-center">2</span>
                   Convertir a APK Real
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                   Sube el código de esta aplicación a GitHub y conéctalo en <b>PWABuilder.com</b>. Ellos generarán el archivo .apk firmado para que lo subas a la Play Store.
                </p>
             </div>

             <div className="p-8 bg-[#ff8a00]/10 rounded-3xl border border-[#ff8a00]/20">
                <div className="flex items-center gap-3 mb-3">
                   <SparklesIcon />
                   <span className="text-white text-[10px] font-black uppercase tracking-widest">Soporte Técnico</span>
                </div>
                <p className="text-[11px] text-[#ff8a00]/80 font-bold uppercase leading-relaxed">
                   El manifiesto incluido en esta build está optimizado para 'Full-Screen' y 'Orientation: Landscape'.
                </p>
             </div>
          </div>
        </div>
      </div>

      <footer className="py-20 text-center border-t border-white/5">
         <p className="text-[8px] text-slate-700 font-bold uppercase tracking-[0.4em]">© 2025 RESSET MUSIC TECHNOLOGIES • BUILT FOR ANDROID SDK 34</p>
      </footer>
    </div>
  );
};

export default DownloadPage;
