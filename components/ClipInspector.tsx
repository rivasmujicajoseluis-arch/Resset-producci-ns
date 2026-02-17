
import React from 'react';
import { Clip, Take } from '../types';
import { LayersIcon, MicIcon } from './Icons';

interface ClipInspectorProps {
  clip: Clip;
  trackId: string;
  onUpdateClip: (trackId: string, clipId: string, updates: Partial<Clip>) => void;
  onClose: () => void;
  bpm?: number;
}

const ClipInspector: React.FC<ClipInspectorProps> = ({ clip, trackId, onUpdateClip, onClose, bpm = 120 }) => {
  const takes = clip.takes || [];

  const handleQuickQuantize = () => {
    const beatDuration = 60 / bpm;
    const division = beatDuration / 4; 
    const quantizedStart = Math.round(clip.startTime / division) * division;
    onUpdateClip(trackId, clip.id, { startTime: quantizedStart });
  };

  return (
    <div className="w-80 bg-[#141414] border-l border-[#222] flex flex-col h-full animate-in slide-in-from-right duration-300 shadow-2xl z-50">
      <div className="p-4 border-b border-[#222] bg-[#1a1a1a] flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em]">Inspector de Clip</span>
          <span className="text-xs font-bold text-[#ff7a00] uppercase truncate">{clip.name}</span>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-white">✕</button>
      </div>

      <div className="p-4 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
        <div className="space-y-2">
          <label className="text-[9px] font-black text-slate-500 uppercase">Acciones Rápidas</label>
          <button 
            onClick={handleQuickQuantize}
            className="w-full bg-[#ff9d00]/10 hover:bg-[#ff9d00] text-[#ff9d00] hover:text-black border border-[#ff9d00]/30 p-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
          >
            Cuantizar a Rejilla 1/16
          </button>
        </div>

        <div className="space-y-4 pt-4 border-t border-[#222]">
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-black text-slate-500 uppercase">Nombre del Clip</label>
            <input 
              type="text" 
              value={clip.name} 
              onChange={(e) => onUpdateClip(trackId, clip.id, { name: e.target.value })}
              className="bg-[#0d0d0d] border border-[#333] rounded p-2 text-xs focus:outline-none focus:border-[#ff7a00] text-slate-200"
            />
          </div>
          <div className="flex items-center justify-between">
             <div className="flex flex-col gap-1">
                <label className="text-[9px] font-black text-slate-500 uppercase">Color</label>
                <input 
                  type="color" 
                  value={clip.color} 
                  onChange={(e) => onUpdateClip(trackId, clip.id, { color: e.target.value })}
                  className="w-10 h-10 bg-transparent border-none cursor-pointer"
                />
             </div>
             <div className="text-right">
                <label className="text-[9px] font-black text-slate-500 uppercase block">Duración</label>
                <span className="text-xs font-mono text-[#ff7a00]">{clip.duration.toFixed(2)}s</span>
             </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#222]">
          <div className="flex items-center gap-2 mb-4">
             <LayersIcon />
             <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Tomas (Comping)</h4>
          </div>

          <div className="space-y-2">
            {takes.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-[#333] rounded-lg">
                <p className="text-[9px] text-slate-600 uppercase font-bold">No hay tomas grabadas</p>
                <p className="text-[8px] text-slate-700 uppercase mt-1">Activa el Bucle y Graba para crear tomas</p>
              </div>
            ) : (
              takes.map((take, idx) => (
                <button
                  key={take.id}
                  onClick={() => onUpdateClip(trackId, clip.id, { activeTakeId: take.id, name: `Toma ${idx + 1}` })}
                  className={`w-full group p-3 rounded-lg border transition-all flex items-center justify-between ${
                    clip.activeTakeId === take.id 
                    ? 'bg-[#ff7a00]/10 border-[#ff7a00] text-[#ff7a00]' 
                    : 'bg-[#1a1a1a] border-[#333] text-slate-400 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${clip.activeTakeId === take.id ? 'bg-[#ff7a00] animate-pulse' : 'bg-slate-700'}`} />
                    <div className="text-left">
                       <div className="text-[10px] font-black uppercase">Toma {idx + 1}</div>
                       <div className="text-[8px] opacity-50 font-mono">
                         {new Date(take.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                       </div>
                    </div>
                  </div>
                  {clip.activeTakeId === take.id && (
                    <span className="text-[8px] font-black bg-[#ff7a00] text-black px-1.5 py-0.5 rounded">ACTIVA</span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="p-4 bg-[#0d0d0d] border-t border-[#222]">
         <p className="text-[8px] text-slate-600 uppercase font-bold leading-tight">
           El comping te permite grabar varias veces sobre la misma sección y seleccionar las mejores partes.
         </p>
      </div>
    </div>
  );
};

export default ClipInspector;
