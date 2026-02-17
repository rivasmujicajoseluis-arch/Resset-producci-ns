
import React, { useState } from 'react';
import { Effect, Track } from '../types';

interface EffectsRackProps {
  selectedTrack: Track | null;
  onUpdateEffect: (effectId: string, updates: Partial<Effect>) => void;
  onAddEffect: (type: Effect['type'], name: string, category: Effect['category'], params: any) => void;
  onRemoveEffect: (effectId: string) => void;
  onClose: () => void;
}

const EFFECT_LIBRARY: Array<{ type: Effect['type'], name: string, category: Effect['category'], icon: string, description: string, defaultParams: any }> = [
  { 
    type: 'autotune', 
    name: 'Pitch Correct', 
    category: 'Pitch', 
    icon: '🎤', 
    description: 'Corrección de tono profesional.', 
    defaultParams: { retuneSpeed: 20, humanize: 30, key: 'C', scale: 'Major', correctionAmount: 100 } 
  },
  { 
    type: 'autotune', 
    name: 'Auto Clásico', 
    category: 'Pitch', 
    icon: '💎', 
    description: 'Corrección vocal pulida y agresiva.', 
    defaultParams: { retuneSpeed: 10, humanize: 50, correctionAmount: 95, key: 'C' } 
  },
  { type: 'reverb', name: 'Sala Reverb', category: 'Time', icon: '🌌', description: 'Mejora espacial exuberante.', defaultParams: { size: 0.6, decay: 0.5, mix: 0.3 } },
  { type: 'compressor', name: 'Limitador Pro', category: 'Dynamics', icon: '🗜️', description: 'Controla tu dinámica.', defaultParams: { threshold: -12, ratio: 4, attack: 10 } },
  { type: 'saturator', name: 'Clip Suave', category: 'Color', icon: '🔥', description: 'Calidez estilo analógico.', defaultParams: { drive: 0.3, flavor: 0.5 } },
  { type: 'delay', name: 'Eco Delay', category: 'Time', icon: '🔁', description: 'Efecto de eco ping-pong.', defaultParams: { time: 0.2, feedback: 0.4, mix: 0.2 } },
];

const EffectsRack: React.FC<EffectsRackProps> = ({ selectedTrack, onUpdateEffect, onAddEffect, onRemoveEffect, onClose }) => {
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);

  if (!selectedTrack) return <div className="w-full h-full bg-[#1a1c20] border-l border-white/5 flex flex-col items-center justify-center text-slate-600 font-black uppercase text-[10px] tracking-widest">Selecciona una pista para mezclar</div>;

  const activeEffect = selectedSlotIndex !== null ? selectedTrack.effects[selectedSlotIndex] : null;

  const handleQuickAddLimiter = () => {
    const limiter = EFFECT_LIBRARY.find(e => e.name === 'Limitador Pro');
    if (limiter && selectedTrack.effects.length < 10) {
      onAddEffect(limiter.type, limiter.name, limiter.category, { ...limiter.defaultParams });
    }
  };

  const handleQuickAddAutotune = () => {
    const autotune = EFFECT_LIBRARY.find(e => e.name === 'Pitch Correct');
    if (autotune && selectedTrack.effects.length < 10) {
      onAddEffect(autotune.type, autotune.name, autotune.category, { ...autotune.defaultParams });
    }
  };

  return (
    <div className="w-full h-full bg-[#141518] flex flex-col shadow-2xl animate-in slide-in-from-right duration-300 overflow-hidden">
      <div className="h-12 bg-[#1a1c20] border-b border-white/5 flex items-center justify-between px-6 shrink-0">
        <div className="flex flex-col">
          <span className="text-[7px] text-[#ff9d00] font-black uppercase tracking-[0.2em]">Canal de Mezcla</span>
          <span className="text-xs font-black text-white uppercase truncate max-w-[150px]">{selectedTrack.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleQuickAddAutotune}
            className="hidden sm:block bg-[#ff9d00]/10 hover:bg-[#ff9d00] text-[#ff9d00] hover:text-black text-[8px] font-black px-3 py-1.5 rounded border border-[#ff9d00]/20 transition-all uppercase tracking-widest"
          >
            Añadir Autotune
          </button>
          <button 
            onClick={handleQuickAddLimiter}
            className="hidden sm:block bg-white/5 hover:bg-white/10 text-slate-400 text-[8px] font-black px-3 py-1.5 rounded border border-white/5 transition-all uppercase tracking-widest"
          >
            Añadir Limitador
          </button>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors ml-2">✕</button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-y-auto p-3 bg-black/20 space-y-1.5 custom-scrollbar">
           <div className="flex items-center justify-between mb-3 px-2">
             <h4 className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Inserciones (1-10)</h4>
             <div className="flex gap-1 sm:hidden">
               <button 
                 onClick={handleQuickAddAutotune}
                 className="text-[8px] font-black text-[#ff9d00] uppercase tracking-widest border border-[#ff9d00]/20 px-2 py-1 rounded"
               >
                 + Tune
               </button>
               <button 
                 onClick={handleQuickAddLimiter}
                 className="text-[8px] font-black text-slate-500 uppercase tracking-widest border border-white/5 px-2 py-1 rounded"
               >
                 + Limit
               </button>
             </div>
           </div>
           {Array.from({ length: 10 }).map((_, i) => {
             const fx = selectedTrack.effects[i];
             const isSelected = selectedSlotIndex === i;
             return (
               <div 
                 key={i} 
                 onClick={() => setSelectedSlotIndex(i)}
                 className={`h-11 border rounded cursor-pointer transition-all flex items-center justify-between px-4 group ${
                   fx 
                    ? (isSelected ? 'bg-[#ff9d00] border-[#ff9d00] text-black shadow-[0_0_15px_rgba(255,157,0,0.3)] z-10' : 'bg-[#2a2f36] border-white/5 text-slate-300 hover:border-white/20') 
                    : (isSelected ? 'bg-white/10 border-white/20' : 'bg-black/40 border-white/5 text-slate-700 hover:bg-white/5')
                 }`}
               >
                 <div className="flex items-center gap-4 flex-1 min-w-0">
                    <span className={`text-[8px] font-mono transition-opacity ${fx && isSelected ? 'opacity-100' : 'opacity-30'}`}>{i + 1}</span>
                    <span className={`text-[10px] font-black uppercase truncate ${fx && isSelected ? '' : 'tracking-wide'}`}>
                      {fx ? fx.name : '(Ranura Vacía)'}
                    </span>
                 </div>
                 
                 <div className="flex items-center gap-3 shrink-0">
                    {fx ? (
                      <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox" 
                          checked={fx.enabled} 
                          onChange={(e) => onUpdateEffect(fx.id, { enabled: e.target.checked })} 
                          className={`w-3.5 h-3.5 rounded-sm appearance-none border transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-black border-black checked:bg-white' 
                              : 'bg-black border-white/10 checked:bg-[#ff9d00]'
                          }`} 
                        />
                        <button 
                          onClick={() => { onRemoveEffect(fx.id); setSelectedSlotIndex(null); }} 
                          className={`text-[10px] transition-all ${isSelected ? 'text-black/60 hover:text-black' : 'text-slate-600 hover:text-red-400'}`}
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <select 
                          onChange={(e) => {
                            const lib = EFFECT_LIBRARY.find(l => l.name === e.target.value);
                            if (lib) onAddEffect(lib.type, lib.name, lib.category, { ...lib.defaultParams });
                            e.target.value = "";
                          }}
                          className="bg-transparent text-[10px] font-black text-[#ff9d00] border-none focus:outline-none cursor-pointer appearance-none hover:text-white"
                        >
                           <option value="" className="bg-[#1a1c20]">+</option>
                           {EFFECT_LIBRARY.map(l => <option key={l.name} value={l.name} className="bg-[#1a1c20] text-slate-300">{l.name}</option>)}
                        </select>
                      </div>
                    )}
                 </div>
               </div>
             );
           })}
        </div>

        <div className="w-48 bg-[#1a1c20] border-l border-white/5 flex flex-col p-4 overflow-y-auto custom-scrollbar">
           {activeEffect ? (
             <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="flex flex-col">
                  <span className="text-[7px] text-[#ff9d00] font-black uppercase tracking-[0.2em] mb-1">Editando Efecto</span>
                  <span className="text-xs font-black text-white uppercase">{activeEffect.name}</span>
                </div>

                {Object.entries(activeEffect.params).map(([key, val]) => (
                  <div key={key} className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{key === 'threshold' ? 'Umbral' : key === 'ratio' ? 'Relación' : key === 'attack' ? 'Ataque' : key === 'mix' ? 'Mezcla' : key}</label>
                      <span className="text-[9px] font-mono text-[#ff9d00]">{typeof val === 'number' ? val.toFixed(1) : val}</span>
                    </div>
                    {typeof val === 'number' ? (
                      <input 
                        type="range" 
                        min={key === 'threshold' ? -60 : 0} 
                        max={key === 'ratio' ? 20 : (key === 'attack' ? 500 : 100)} 
                        step={0.1}
                        value={val}
                        onChange={(e) => {
                          const newParams = { ...activeEffect.params, [key]: parseFloat(e.target.value) };
                          onUpdateEffect(activeEffect.id, { params: newParams });
                        }}
                        className="w-full h-1 bg-black appearance-none accent-[#ff9d00] rounded-full"
                      />
                    ) : (
                      <input 
                        type="text"
                        value={val as string}
                        onChange={(e) => {
                          const newParams = { ...activeEffect.params, [key]: e.target.value };
                          onUpdateEffect(activeEffect.id, { params: newParams });
                        }}
                        className="w-full bg-black/40 border border-white/5 rounded p-1.5 text-[10px] font-mono text-white focus:outline-none focus:border-[#ff9d00]"
                      />
                    )}
                  </div>
                ))}
                
                <div className="mt-4 pt-4 border-t border-white/5">
                   <p className="text-[7px] text-slate-600 uppercase font-black leading-relaxed">
                     Consejo: {activeEffect.type === 'autotune' ? 'El Autotune corrige imprecisiones. Usa una velocidad de retorno baja para el efecto "T-Pain".' : 'Un Limitador asegura que tu salida no sature (clip) atrapando los picos.'}
                   </p>
                </div>
             </div>
           ) : (
             <div className="flex flex-col gap-8 items-center py-10 opacity-40">
                <div className="flex flex-col items-center gap-2">
                   <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Volumen Pista</span>
                   <div className="h-48 w-3 bg-black rounded-full relative overflow-hidden">
                      <div className="absolute bottom-0 w-full bg-[#2ecc71] transition-all" style={{ height: `${selectedTrack.volume * 100}%` }} />
                   </div>
                   <span className="text-[10px] font-mono text-[#2ecc71]">{Math.round(selectedTrack.volume * 100)}%</span>
                </div>
                
                <div className="flex flex-col items-center gap-3">
                   <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Panorámica</span>
                   <div className="w-12 h-12 rounded-full bg-black border border-white/10 flex items-center justify-center relative shadow-inner">
                      <div className="w-1 h-5 bg-[#ff9d00] rounded-full origin-bottom transition-transform" style={{ transform: `rotate(${selectedTrack.pan * 90}deg)` }} />
                      <div className="absolute inset-0 border border-white/5 rounded-full pointer-events-none" />
                   </div>
                </div>

                <p className="text-[7px] text-slate-600 text-center uppercase font-black mt-10">Selecciona una ranura para editar</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default EffectsRack;
