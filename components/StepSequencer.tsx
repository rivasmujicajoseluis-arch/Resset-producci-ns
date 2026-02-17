
import React, { useState, useEffect } from 'react';
import { AudioEngine } from '../services/audioEngine';

interface StepSequencerProps {
  onClose: () => void;
  bpm: number;
}

const DRUMS = [
  { id: 'kick', name: 'KICK', color: '#ff4d4d', icon: '🥁' },
  { id: 'snare', name: 'SNARE', color: '#ff9d00', icon: '💨' },
  { id: 'hihat', name: 'HI-HAT', color: '#2ecc71', icon: '✨' },
  { id: 'clap', name: 'CLAP', color: '#3498db', icon: '👏' }
];

const StepSequencer: React.FC<StepSequencerProps> = ({ onClose, bpm }) => {
  const [steps, setSteps] = useState<Record<string, boolean[]>>({
    kick: Array(16).fill(false),
    snare: Array(16).fill(false),
    hihat: Array(16).fill(false),
    clap: Array(16).fill(false),
  });
  const [currentStep, setCurrentStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const audio = AudioEngine.getInstance();

  useEffect(() => {
    let interval: number;
    if (isPlaying) {
      const stepDuration = (60 / bpm / 4) * 1000;
      interval = window.setInterval(() => {
        setCurrentStep(prev => {
          const next = (prev + 1) % 16;
          if (steps.kick[next]) audio.playKick(0);
          if (steps.snare[next]) audio.playSnare(0);
          if (steps.hihat[next]) audio.playHiHat(0);
          if (steps.clap[next]) audio.playNote(800, 0, 0.1, 'square');
          return next;
        });
      }, stepDuration);
    } else {
      setCurrentStep(-1);
    }
    return () => clearInterval(interval);
  }, [isPlaying, bpm, steps]);

  const toggleStep = (drum: string, index: number) => {
    setSteps(prev => ({
      ...prev,
      [drum]: prev[drum].map((s, i) => i === index ? !s : s)
    }));
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0d0f] p-6 animate-in slide-in-from-bottom duration-300">
      <div className="flex items-center justify-between mb-8">
        <div className="flex flex-col">
          <span className="text-[8px] font-black text-[#ff9d00] uppercase tracking-[0.3em]">resseT Pattern Engine</span>
          <h2 className="text-xl font-black text-white italic">SECUENCIADOR DE PASOS</h2>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-8 py-2 rounded-full font-black text-xs uppercase transition-all ${isPlaying ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'bg-[#2ecc71] text-black shadow-lg shadow-[#2ecc71]/20'}`}
          >
            {isPlaying ? 'Detener' : 'Reproducir Patrón'}
          </button>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">✕</button>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
        {DRUMS.map(drum => (
          <div key={drum.id} className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/5 group hover:border-white/10 transition-all">
            <div className="w-24 shrink-0 flex flex-col">
              <span className="text-[10px] font-black text-white group-hover:text-[#ff9d00] transition-colors">{drum.name}</span>
              <span className="text-[8px] text-slate-500 font-bold uppercase">{drum.icon} Channel</span>
            </div>
            <div className="flex-1 grid grid-cols-16 gap-1.5">
              {steps[drum.id].map((active, i) => (
                <button
                  key={i}
                  onClick={() => toggleStep(drum.id, i)}
                  className={`h-12 rounded-md transition-all border-b-4 ${
                    active 
                      ? `bg-[${drum.color}] border-black/40 shadow-inner scale-95` 
                      : (Math.floor(i / 4) % 2 === 0 ? 'bg-[#2a2f36] border-[#1a1c20]' : 'bg-[#1e2229] border-[#0c0d0f]')
                  } ${currentStep === i ? 'ring-2 ring-white scale-105 z-10' : ''}`}
                  style={{ backgroundColor: active ? drum.color : undefined }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between">
         <span className="text-[9px] font-black text-slate-500 uppercase italic">Consejo resseT: Haz clic en los cuadros para crear ritmos de Trap o House al instante.</span>
         <div className="flex gap-2">
            <button onClick={() => setSteps(Object.fromEntries(Object.keys(steps).map(k => [k, Array(16).fill(false)])))} className="text-[9px] font-black text-red-400 uppercase hover:underline">Limpiar Todo</button>
         </div>
      </div>
    </div>
  );
};

export default StepSequencer;
