
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Clip } from '../types';
import { AudioEngine } from '../services/audioEngine';

interface AudioEditorProps {
  clip: Clip;
  onUpdateClip: (updates: Partial<Clip>) => void;
  onClose: () => void;
  bpm: number;
  currentTime: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  isPanel?: boolean;
}

const AudioEditor: React.FC<AudioEditorProps> = ({ 
  clip, onUpdateClip, onClose, bpm, currentTime, isPlaying, onTogglePlay, onSeek, isPanel 
}) => {
  const [zoom, setZoom] = useState(2);
  const [activeTab, setActiveTab] = useState<'edit' | 'master'>('edit');
  const [dragMode, setDragMode] = useState<'none' | 'fadeIn' | 'fadeOut'>('none');
  const waveformRef = useRef<HTMLDivElement>(null);
  const audio = AudioEngine.getInstance();

  const activeTake = clip.takes?.find(t => t.id === clip.activeTakeId);

  const displayedWaveform = useMemo(() => {
    if (activeTake && activeTake.audioData) {
      return audio.getWaveformData(activeTake.audioData, 1000);
    }
    return Array.from({ length: 1000 }, () => Math.random() * 0.2 + 0.1);
  }, [activeTake]);

  const stretchFactor = clip.timeStretch || 1;
  const offset = clip.offset || 0;
  const PX_PER_SEC = 100 * zoom;
  
  // Duración visual estirada
  const stretchedDuration = clip.duration * stretchFactor;
  const clipWidth = stretchedDuration * PX_PER_SEC;
  const originalWidth = clip.duration * PX_PER_SEC;

  const handleWaveformClick = (e: React.MouseEvent) => {
    if (!waveformRef.current || dragMode !== 'none') return;
    const rect = waveformRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - 100;
    const seconds = Math.max(0, x / PX_PER_SEC);
    onSeek(clip.startTime + (seconds / stretchFactor) - offset);
  };

  const handleFadeMouseDown = (e: React.MouseEvent, mode: 'fadeIn' | 'fadeOut') => {
    e.stopPropagation();
    setDragMode(mode);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (dragMode === 'none' || !waveformRef.current) return;
      const rect = waveformRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - 100; 
      const seconds = Math.max(0, x / PX_PER_SEC);

      if (dragMode === 'fadeIn') {
        const newFadeIn = Math.min(seconds, stretchedDuration - (clip.fadeOut || 0) - 0.1);
        onUpdateClip({ fadeIn: newFadeIn });
      } else if (dragMode === 'fadeOut') {
        const fadeOutDuration = Math.max(0, stretchedDuration - seconds);
        const newFadeOut = Math.min(fadeOutDuration, stretchedDuration - (clip.fadeIn || 0) - 0.1);
        onUpdateClip({ fadeOut: newFadeOut });
      }
    };

    const handleMouseUp = () => setDragMode('none');
    if (dragMode !== 'none') {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragMode, clip, PX_PER_SEC, onUpdateClip, stretchedDuration]);

  const handleApplyMastering = () => {
    onUpdateClip({ normalized: true, name: clip.name.includes('(Master)') ? clip.name : `${clip.name} (Master)` });
    alert("✨ resseT AI: Mastering finalizado.");
  };

  const playheadPos = (currentTime - clip.startTime + offset) * PX_PER_SEC;
  const fadeInWidth = (clip.fadeIn || 0) * PX_PER_SEC;
  const fadeOutWidth = (clip.fadeOut || 0) * PX_PER_SEC;
  
  // Colores reactivos a la tensión temporal
  const stretchColor = stretchFactor > 1.05 ? '#3498db' : (stretchFactor < 0.95 ? '#e74c3c' : '#ff8a00');
  
  // Marcadores de beats (1/4 de segundo original)
  const warpMarkers = useMemo(() => {
    const numMarkers = Math.ceil(clip.duration * 4);
    return Array.from({ length: numMarkers }).map((_, i) => i * 0.25);
  }, [clip.duration]);

  return (
    <div className={`flex flex-col h-full bg-[#08090a] select-none text-slate-300 font-sans border-t border-black shadow-2xl overflow-hidden ${isPanel ? 'w-full' : 'fixed inset-0 z-[200]'}`}>
      <div className="h-14 bg-[#121418] border-b border-black flex items-center justify-between px-6 shrink-0 z-50 shadow-xl">
        <div className="flex items-center gap-8">
          <div className="flex flex-col">
            <span className="text-[7px] text-[#ff8a00] font-black uppercase tracking-[0.3em]">Warp Audio Engine</span>
            <span className="text-xs font-black text-white italic">{clip.name}</span>
          </div>
          <nav className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
            <button onClick={() => setActiveTab('edit')} className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'edit' ? 'bg-[#ff8a00] text-black' : 'text-slate-500 hover:text-white'}`}>Edición</button>
            <button onClick={() => setActiveTab('master')} className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'master' ? 'bg-[#ff8a00] text-black' : 'text-slate-500 hover:text-white'}`}>Mastering</button>
          </nav>
        </div>

        <div className="flex items-center gap-6">
           <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/5">
              <button onClick={() => setZoom(z => Math.max(0.5, z - 0.5))} className="text-slate-500 hover:text-white font-bold text-lg">−</button>
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter w-12 text-center">Zoom {zoom.toFixed(1)}x</span>
              <button onClick={() => setZoom(z => Math.min(10, z + 0.5))} className="text-slate-500 hover:text-white font-bold text-lg">+</button>
           </div>
           <button onClick={onTogglePlay} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isPlaying ? 'bg-[#ff8a00] text-black shadow-lg shadow-[#ff8a00]/30' : 'bg-white/5 text-slate-400 hover:text-white'}`}>
             {isPlaying ? <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg> : <svg className="w-5 h-5 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>}
           </button>
           <button onClick={onClose} className="bg-white/5 hover:bg-red-500 text-white p-2.5 rounded-full transition-all">✕</button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        {activeTab === 'edit' ? (
          <div className="flex-1 flex flex-col p-6 gap-6 overflow-hidden">
             {/* Main Waveform Viewport */}
             <div className="flex-1 bg-black rounded-[2.5rem] border border-white/5 relative overflow-hidden shadow-2xl group border-b-4 border-b-[#ff8a00]/20">
                
                {/* Reference Area: Original vs Stretched */}
                {stretchFactor !== 1 && (
                  <div 
                    className="absolute inset-y-0 left-[100px] bg-white/[0.02] border-r border-white/10 z-0 transition-all pointer-events-none"
                    style={{ width: `${originalWidth}px` }}
                  >
                    <span className="absolute bottom-4 right-4 text-[7px] font-black text-white/20 uppercase tracking-[0.2em] -rotate-90 origin-bottom-right">Ref 1.0x</span>
                  </div>
                )}

                {/* Animated Speed Flow */}
                <div className="absolute inset-0 pointer-events-none z-0 opacity-20">
                   <div 
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 animate-flow" 
                    style={{ animationDuration: `${0.4 * stretchFactor}s` }}
                   />
                </div>

                {/* Grid & Markers Layer */}
                <div className="absolute inset-y-0 left-0 px-[100px] pointer-events-none z-10" style={{ width: `${clipWidth + 200}px` }}>
                   {/* Warp Pins */}
                   {warpMarkers.map((time, idx) => (
                     <div 
                       key={idx} 
                       className="absolute top-0 bottom-0 border-l border-white/[0.04]"
                       style={{ left: `${time * stretchFactor * PX_PER_SEC}px` }}
                     >
                       <div className={`w-1.5 h-1.5 rounded-full -translate-x-1/2 mt-2 shadow-sm ${idx % 4 === 0 ? 'bg-[#ff8a00] scale-125' : 'bg-slate-600'}`} />
                       {idx % 4 === 0 && (
                         <span className="absolute top-4 left-1 text-[6px] font-mono text-slate-500">{idx / 4}</span>
                       )}
                     </div>
                   ))}
                </div>

                {/* Symmetric Waveform Container */}
                <div className="absolute top-1/2 left-0 right-0 h-px bg-white/5 z-0" />
                
                <div 
                  ref={waveformRef}
                  onClick={handleWaveformClick}
                  className="flex items-center h-full px-[100px] transition-all relative overflow-visible cursor-crosshair z-20"
                  style={{ 
                    width: `${clipWidth}px`, 
                    minWidth: '100%',
                    gap: `${Math.max(1, 1 * stretchFactor)}px` 
                  }}
                >
                  {/* Fades Sombra */}
                  <div className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-black via-black/40 to-transparent pointer-events-none z-30" style={{ width: `${fadeInWidth}px` }} />
                  <div className="absolute top-0 bottom-0 right-0 bg-gradient-to-l from-black via-black/40 to-transparent pointer-events-none z-30" style={{ width: `${fadeOutWidth}px` }} />

                  {/* Reactive Waveform Bars */}
                  {displayedWaveform.map((h, i) => (
                    <div 
                      key={i} 
                      className="flex-1 rounded-full min-w-[2px] transition-all duration-500" 
                      style={{ 
                        height: `${h * 85}%`, 
                        opacity: 0.2 + (h * 0.8),
                        backgroundColor: stretchColor,
                        boxShadow: stretchFactor !== 1 ? `0 0 15px ${stretchColor}33` : 'none',
                        transform: `scaleX(${1/Math.sqrt(stretchFactor)})`
                      }} 
                    />
                  ))}
                  
                  {/* Fade Handles */}
                  <div className="absolute top-8 w-6 h-6 bg-[#ff8a00] rounded-tr-xl rounded-bl-sm cursor-ew-resize z-40 shadow-lg hover:scale-125 transition-transform flex items-center justify-center text-black font-black" style={{ left: `${fadeInWidth}px` }} onMouseDown={(e) => handleFadeMouseDown(e, 'fadeIn')} />
                  <div className="absolute top-8 w-6 h-6 bg-[#ff8a00] rounded-tl-xl rounded-br-sm cursor-ew-resize z-40 shadow-lg hover:scale-125 transition-transform flex items-center justify-center text-black font-black" style={{ right: `${fadeOutWidth}px` }} onMouseDown={(e) => handleFadeMouseDown(e, 'fadeOut')} />

                  {/* Playhead */}
                  <div className="absolute top-0 bottom-0 w-[2.5px] bg-red-500 shadow-[0_0_20px_rgba(255,0,0,0.6)] z-50 pointer-events-none" style={{ left: `${playheadPos}px` }} />
                </div>

                {/* Warp Dashboard Overlay */}
                {stretchFactor !== 1 && (
                  <div className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-2xl border border-white/10 px-8 py-4 rounded-[2rem] z-[60] flex items-center gap-8 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                     <div className="flex flex-col items-center">
                        <span className="text-[7px] font-black text-[#ff8a00] uppercase tracking-[0.4em] mb-1">Tensión Percibida</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-black italic tracking-tighter" style={{ color: stretchColor }}>{(1/stretchFactor).toFixed(2)}</span>
                          <span className="text-xs font-black text-slate-500">x</span>
                        </div>
                     </div>
                     <div className="w-px h-12 bg-white/10" />
                     <div className="flex flex-col">
                        <span className="text-[10px] font-black text-white uppercase tracking-tight">
                          {stretchFactor > 1 ? 'Elastic Slow-Mo' : 'Compresión Rítmica'}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                           <div className="flex gap-0.5">
                              {Array.from({length: 5}).map((_, i) => (
                                <div key={i} className={`w-3 h-1 rounded-full ${i < Math.abs(1-stretchFactor)*10 ? 'bg-[#ff8a00]' : 'bg-white/10'}`} />
                              ))}
                           </div>
                           <span className="text-[7px] font-bold text-slate-500 uppercase tracking-widest">Warp Factor</span>
                        </div>
                     </div>
                  </div>
                )}
             </div>

             {/* Controls Area */}
             <div className="h-40 shrink-0 grid grid-cols-3 gap-6">
                <div className={`bg-[#121418] rounded-[2.5rem] p-6 border flex flex-col justify-between group transition-all shadow-lg ${stretchFactor !== 1 ? 'border-[#ff8a00]/30' : 'border-white/5'}`}>
                   <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${stretchFactor !== 1 ? 'animate-ping' : 'bg-slate-700'}`} style={{ backgroundColor: stretchColor }} />
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest italic">Time Stretch Control</span>
                      </div>
                      <span className="text-[10px] font-mono bg-black/40 px-3 py-1 rounded-full border border-white/5" style={{ color: stretchColor }}>{stretchFactor.toFixed(3)}x</span>
                   </div>
                   <input type="range" min="0.2" max="4" step="0.001" value={stretchFactor} onChange={(e) => onUpdateClip({ timeStretch: parseFloat(e.target.value) })} className="w-full h-1 bg-black appearance-none accent-[#ff8a00] rounded-full cursor-pointer" />
                   <div className="flex justify-between px-1">
                      <button onClick={() => onUpdateClip({ timeStretch: 1 })} className="text-[7px] text-slate-600 font-bold uppercase hover:text-white transition-colors">Normal</button>
                      <button onClick={() => onUpdateClip({ timeStretch: 2 })} className="text-[7px] text-slate-600 font-bold uppercase hover:text-white transition-colors">Halfspeed</button>
                      <button onClick={() => onUpdateClip({ timeStretch: 0.5 })} className="text-[7px] text-slate-600 font-bold uppercase hover:text-white transition-colors">Doublespeed</button>
                   </div>
                </div>
                
                <div className="bg-[#121418] rounded-[2.5rem] p-6 border border-white/5 flex flex-col justify-between hover:border-white/10 transition-all shadow-lg">
                   <div className="flex justify-between items-center mb-2">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest italic">Sample Offset</span>
                      <span className="text-[10px] font-mono text-[#ff8a00] bg-black/40 px-3 py-1 rounded-full border border-white/5">{offset.toFixed(3)}s</span>
                   </div>
                   <input type="range" min="0" max="30" step="0.001" value={offset} onChange={(e) => onUpdateClip({ offset: parseFloat(e.target.value) })} className="w-full h-1 bg-black appearance-none accent-[#ff8a00] rounded-full cursor-pointer" />
                   <div className="text-[7px] text-slate-700 text-center uppercase font-black tracking-widest italic">Sincronización de fase</div>
                </div>

                <div className="bg-[#121418] rounded-[2.5rem] p-6 border border-white/5 flex flex-col gap-2">
                   <button onClick={() => onUpdateClip({ reversed: !clip.reversed })} className={`flex-1 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all ${clip.reversed ? 'bg-[#ff8a00] text-black shadow-lg shadow-[#ff8a00]/20' : 'bg-black/40 text-slate-500 hover:text-white hover:bg-white/5'}`}>🔄 Invertir Audio</button>
                   <button onClick={() => onUpdateClip({ normalized: !clip.normalized })} className={`flex-1 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all ${clip.normalized ? 'bg-[#2ecc71] text-black shadow-lg shadow-[#2ecc71]/20' : 'bg-black/40 text-slate-500 hover:text-white hover:bg-white/5'}`}>🚀 Normalizar</button>
                </div>
             </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 bg-gradient-to-b from-black to-[#090a0c] animate-in fade-in duration-700">
             {/* Mastering UI (Sin cambios) */}
             <div className="w-full max-w-2xl bg-[#121418] rounded-[4rem] p-12 border border-white/5 shadow-2xl relative overflow-hidden text-center">
                <h3 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-6 leading-none">AI CLOUD MASTERING</h3>
                <button onClick={handleApplyMastering} className="w-full py-6 bg-[#ff8a00] hover:bg-white text-black text-xs font-black uppercase tracking-[0.3em] rounded-3xl shadow-2xl transition-all">Optimizar Clip</button>
             </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes flow {
          from { transform: translateX(-100%) skewX(12deg); }
          to { transform: translateX(100%) skewX(12deg); }
        }
        .animate-flow {
          animation: flow linear infinite;
        }
      `}</style>
    </div>
  );
};

export default AudioEditor;
