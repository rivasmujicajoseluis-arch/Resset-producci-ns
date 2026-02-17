
import React, { useState } from 'react';

interface AutotunePanelProps {
  onClose: () => void;
}

const AutotunePanel: React.FC<AutotunePanelProps> = ({ onClose }) => {
  const [speed, setSpeed] = useState(20);
  const [humanize, setHumanize] = useState(50);
  const [scale, setScale] = useState('Major');
  const [key, setKey] = useState('C');

  return (
    <div className="flex flex-col h-full bg-[#0c0d0f] p-6 animate-in slide-in-from-bottom duration-300">
      <div className="flex items-center justify-between mb-8">
        <div className="flex flex-col">
          <span className="text-[8px] font-black text-[#ff9d00] uppercase tracking-[0.3em]">Neural Pitch correction</span>
          <h2 className="text-xl font-black text-white italic">PRO AUTO-TUNE RACK</h2>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">✕</button>
      </div>

      <div className="flex-1 flex gap-10 items-center justify-center">
        {/* Pitch Wheel Display */}
        <div className="relative w-48 h-48 rounded-full border-4 border-white/5 flex items-center justify-center bg-black/40 shadow-[0_0_50px_rgba(255,157,0,0.1)]">
           <div className="absolute inset-4 rounded-full border border-[#ff9d00]/20 animate-spin-slow" />
           <div className="flex flex-col items-center">
              <span className="text-4xl font-black text-[#ff9d00] drop-shadow-[0_0_10px_#ff9d00]">{key}</span>
              <span className="text-[10px] font-black text-slate-500 uppercase">{scale}</span>
           </div>
           {/* Note indicators */}
           {['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'].map((n, i) => (
             <div 
               key={n}
               className="absolute text-[8px] font-black text-slate-700"
               style={{ 
                 transform: `rotate(${i * 30}deg) translateY(-85px)`,
                 color: n === key ? '#ff9d00' : undefined
               }}
             >
               {n}
             </div>
           ))}
        </div>

        <div className="flex flex-col gap-6 w-64">
           <div className="space-y-3">
              <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase">
                <span>Retune Speed</span>
                <span className="text-[#ff9d00]">{speed}ms</span>
              </div>
              <input 
                type="range" min="0" max="100" value={speed} onChange={(e) => setSpeed(parseInt(e.target.value))}
                className="w-full h-1.5 bg-black appearance-none accent-[#ff9d00] rounded-full"
              />
           </div>

           <div className="space-y-3">
              <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase">
                <span>Humanize</span>
                <span className="text-[#ff9d00]">{humanize}%</span>
              </div>
              <input 
                type="range" min="0" max="100" value={humanize} onChange={(e) => setHumanize(parseInt(e.target.value))}
                className="w-full h-1.5 bg-black appearance-none accent-[#ff9d00] rounded-full"
              />
           </div>

           <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="flex flex-col gap-1">
                 <span className="text-[8px] font-black text-slate-600 uppercase">Key</span>
                 <select value={key} onChange={e => setKey(e.target.value)} className="bg-black border border-white/10 rounded p-2 text-[10px] text-white">
                    {['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'].map(k => <option key={k} value={k}>{k}</option>)}
                 </select>
              </div>
              <div className="flex flex-col gap-1">
                 <span className="text-[8px] font-black text-slate-600 uppercase">Scale</span>
                 <select value={scale} onChange={e => setScale(e.target.value)} className="bg-black border border-white/10 rounded p-2 text-[10px] text-white">
                    {['Major', 'Minor', 'Chromatic', 'Blues'].map(s => <option key={s} value={s}>{s}</option>)}
                 </select>
              </div>
           </div>
        </div>
      </div>

      <div className="mt-8 p-4 bg-[#ff9d00]/5 border border-[#ff9d00]/20 rounded-xl flex items-center gap-4">
         <div className="w-10 h-10 rounded-full bg-[#ff9d00] flex items-center justify-center text-black font-black italic">!</div>
         <p className="text-[9px] text-slate-400 font-bold uppercase leading-relaxed">
           Modo Pro-Tune: La corrección de tono está sincronizada con el motor de IA para mantener la naturalidad incluso en ajustes extremos de "Retune Speed".
         </p>
      </div>
    </div>
  );
};

export default AutotunePanel;
