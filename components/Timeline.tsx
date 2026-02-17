
import React, { useState, useEffect, useRef } from 'react';
import { Track, Clip, LoopRegion, TrackType } from '../types';
import { MicIcon } from './Icons';

interface TimelineProps {
  tracks: Track[];
  currentTime: number;
  bpm: number;
  loopRegion: LoopRegion;
  onUpdateLoopRegion: (region: LoopRegion) => void;
  onUpdateTrack: (trackId: string, updates: Partial<Track>) => void;
  onDuplicateTrack: (trackId: string) => void;
  onUpdateClip: (trackId: string, clipId: string, updates: Partial<Clip>) => void;
  onDeleteClip: (trackId: string, clipId: string) => void;
  onDeleteTrack: (trackId: string) => void;
  onClearTrack: (trackId: string) => void;
  onMergeClips: (trackId: string) => void;
  onQuickTune: (trackId: string) => void;
  onAddTrack?: (type: TrackType) => void;
  onToggleMute?: (trackId: string) => void;
  onToggleSolo?: (trackId: string) => void;
  selectedTrackId: string | null;
  onSelectTrack: (trackId: string) => void;
  onSelectClip: (trackId: string, clipId: string) => void;
  onCopyClip: (trackId: string, clipId: string) => void;
  onPasteClip: (trackId: string, time: number) => void;
  onInsertClip: (trackId: string, time: number) => void;
  onEditMidiClip: (trackId: string, clip: Clip) => void;
  onEditAudioClip: (trackId: string, clip: Clip) => void;
}

const Timeline: React.FC<TimelineProps> = ({ 
  tracks, currentTime, bpm, loopRegion, onUpdateLoopRegion,
  onUpdateTrack, onDuplicateTrack, onUpdateClip, onDeleteClip, onDeleteTrack, onClearTrack,
  onAddTrack, onToggleMute, onToggleSolo, selectedTrackId, onSelectTrack,
  onSelectClip, onCopyClip, onPasteClip, onInsertClip, onEditMidiClip, onEditAudioClip,
  onMergeClips
}) => {
  const [contextMenu, setContextMenu] = useState<any>(null);
  const [zoom, setZoom] = useState(80); // Pixels per second
  const [resizingClip, setResizingClip] = useState<{trackId: string, clipId: string, side: 'left' | 'right', startX: number, initialStart: number, initialDur: number} | null>(null);
  const headerWidth = 200; // Incrementado ligeramente para acomodar mejores controles

  const handleRightClick = (e: React.MouseEvent, trackId: string, clipId?: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, trackId, clipId });
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!resizingClip) return;
      const deltaX = e.clientX - resizingClip.startX;
      const deltaSec = deltaX / zoom;
      
      if (resizingClip.side === 'left') {
        onUpdateClip(resizingClip.trackId, resizingClip.clipId, {
          startTime: Math.max(0, resizingClip.initialStart + deltaSec),
          duration: Math.max(0.1, resizingClip.initialDur - deltaSec)
        });
      } else {
        onUpdateClip(resizingClip.trackId, resizingClip.clipId, {
          duration: Math.max(0.1, resizingClip.initialDur + deltaSec)
        });
      }
    };
    const handleUp = () => setResizingClip(null);
    if (resizingClip) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [resizingClip, onUpdateClip, zoom]);

  const anySoloed = tracks.some(t => t.soloed);

  return (
    <div className="flex-1 overflow-auto bg-[#090a0c] relative select-none custom-scrollbar scroll-smooth" onClick={() => setContextMenu(null)}>
      {/* Ruler & Zoom Control */}
      <div className="h-10 bg-[#16191e] sticky top-0 z-[120] flex items-center border-b border-black shadow-lg">
        <div className="flex-shrink-0 border-r border-black h-full bg-[#1c1f24] flex items-center px-4 justify-between sticky left-0 z-[130]" style={{ width: `${headerWidth}px` }}>
           <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest hidden sm:block">Timeline</span>
           
           <div className="flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded-lg border border-white/5">
              <button 
                onClick={(e) => { e.stopPropagation(); setZoom(z => Math.max(20, z - 20)); }}
                className="text-[10px] text-slate-500 hover:text-[#ff8a00] font-bold"
              >−</button>
              <input 
                type="range" min="20" max="400" step="10" value={zoom} 
                onChange={(e) => setZoom(parseInt(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                className="w-12 sm:w-16 h-1 bg-white/10 appearance-none accent-[#ff8a00] rounded-full cursor-pointer"
              />
              <button 
                onClick={(e) => { e.stopPropagation(); setZoom(z => Math.min(400, z + 20)); }}
                className="text-[10px] text-slate-500 hover:text-[#ff8a00] font-bold"
              >+</button>
           </div>
        </div>
        
        <div className="flex-1 flex font-mono text-[8px] text-slate-600 relative h-full overflow-hidden" style={{ minWidth: '10000px' }}>
          {Array.from({ length: 400 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 border-l border-white/5 pl-1 pt-2 transition-all" style={{ width: `${zoom}px` }}>
              {i + 1}
            </div>
          ))}
          <div 
            className="absolute top-0 h-full bg-[#ff8a00]/10 border-x-2 border-[#ff8a00] z-10 transition-all cursor-ew-resize shadow-[0_0_15px_rgba(255,138,0,0.1)]"
            style={{ left: `${loopRegion.start * zoom}px`, width: `${(loopRegion.end - loopRegion.start) * zoom}px` }}
          />
        </div>
      </div>

      {/* Playhead */}
      <div 
        className="absolute top-0 bottom-0 w-[1.5px] bg-red-500 shadow-[0_0_15px_rgba(255,0,0,0.8)] z-[115] pointer-events-none transition-all duration-75" 
        style={{ left: `calc(${headerWidth}px + ${currentTime * zoom}px)` }} 
      />

      <div className="flex flex-col min-w-full pb-32">
        {tracks.map((track) => {
          const isSelected = selectedTrackId === track.id;
          const isEffectivelyMuted = (anySoloed && !track.soloed) || track.muted;

          return (
            <div 
              key={track.id} 
              className={`flex border-b border-black h-20 sm:h-24 min-w-full relative transition-colors ${isSelected ? 'bg-white/[0.03]' : ''}`}
              onContextMenu={(e) => handleRightClick(e, track.id)}
            >
                  {/* REFACTORED TRACK HEADER */}
                  <div 
                    onClick={(e) => { e.stopPropagation(); onSelectTrack(track.id); }}
                    className={`flex-shrink-0 p-3 border-r border-black flex flex-col justify-between sticky left-0 z-[110] transition-all cursor-pointer ${
                      isSelected ? 'bg-[#2b3038] shadow-[inset_4px_0_0_#ff8a00]' : 'bg-[#16191e] hover:bg-[#1c1f24]'
                    }`} 
                    style={{ width: `${headerWidth}px` }}
                  >
                    <div className="flex items-center gap-2 overflow-hidden mb-1">
                       <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition-all ${isSelected ? 'bg-white/10 border-white/20' : 'bg-black/40 border-white/5'} ${track.armed ? 'text-red-500 animate-pulse' : 'text-slate-500'}`}>
                          {track.type === 'audio' ? <MicIcon /> : <span className="text-sm">🎹</span>}
                       </div>
                       <div className="flex flex-col min-w-0">
                          <span className={`text-[10px] font-black uppercase truncate leading-none transition-all ${isSelected ? 'text-white' : 'text-slate-400'}`}>{track.name}</span>
                          <span className="text-[7px] font-bold text-slate-600 uppercase tracking-tighter">{track.type} track</span>
                       </div>
                    </div>

                    <div className="flex items-end justify-between">
                       {/* Prominent Mute/Solo Buttons */}
                       <div className="flex gap-1.5 bg-black/40 p-1 rounded-xl border border-white/5">
                          <button 
                            onClick={(e) => { e.stopPropagation(); onToggleMute?.(track.id); }} 
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg text-[10px] font-black transition-all flex items-center justify-center relative active:scale-90 shadow-lg ${
                              track.muted 
                                ? 'bg-red-600 text-white shadow-red-600/20' 
                                : 'bg-[#2a2f36] text-slate-500 hover:text-white'
                            }`}
                          >
                            M
                            {track.muted && <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); onToggleSolo?.(track.id); }} 
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg text-[10px] font-black transition-all flex items-center justify-center relative active:scale-90 shadow-lg ${
                              track.soloed 
                                ? 'bg-[#ff8a00] text-black shadow-[#ff8a00]/20' 
                                : 'bg-[#2a2f36] text-slate-500 hover:text-white'
                            }`}
                          >
                            S
                            {track.soloed && <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-black animate-pulse" />}
                          </button>
                       </div>

                       {/* Vol. visual indicator */}
                       <div className="w-1.5 h-10 bg-black rounded-full overflow-hidden mb-1">
                          <div className="w-full bg-[#2ecc71] transition-all" style={{ height: `${track.volume * 60}%` }} />
                       </div>
                    </div>
                  </div>

                  {/* Playlist Area */}
                  <div 
                    className={`flex-1 relative transition-all ${isEffectivelyMuted ? 'opacity-40 grayscale-[0.5]' : 'opacity-100'}`} 
                    style={{ minWidth: '10000px' }}
                    onDoubleClick={(e) => {
                       const rect = e.currentTarget.getBoundingClientRect();
                       const x = e.clientX - rect.left;
                       onInsertClip(track.id, x / zoom);
                    }}
                  >
                    {track.clips.map((clip) => (
                      <div 
                        key={clip.id} 
                        onClick={(e) => { e.stopPropagation(); onSelectClip(track.id, clip.id); onSelectTrack(track.id); }}
                        onDoubleClick={(e) => { e.stopPropagation(); track.type === 'midi' ? onEditMidiClip(track.id, clip) : onEditAudioClip(track.id, clip); }}
                        onContextMenu={(e) => { e.stopPropagation(); handleRightClick(e, track.id, clip.id); }}
                        className={`absolute h-[84%] top-[8%] rounded-xl border border-black/40 shadow-xl cursor-move overflow-hidden z-10 track-clip group transition-all ${
                          isSelected ? 'ring-2 ring-white/50 scale-[1.01]' : 'hover:scale-[1.005]'
                        }`} 
                        style={{ 
                          left: `${clip.startTime * zoom}px`, 
                          width: `${clip.duration * zoom}px`, 
                          backgroundColor: clip.color,
                        }}
                      >
                        {/* Trim Handles */}
                        <div 
                          className="absolute left-0 inset-y-0 w-2 cursor-ew-resize hover:bg-white/20 z-20"
                          onMouseDown={(e) => { e.stopPropagation(); setResizingClip({trackId: track.id, clipId: clip.id, side: 'left', startX: e.clientX, initialStart: clip.startTime, initialDur: clip.duration}); }}
                        />
                        <div 
                          className="absolute right-0 inset-y-0 w-2 cursor-ew-resize hover:bg-white/20 z-20"
                          onMouseDown={(e) => { e.stopPropagation(); setResizingClip({trackId: track.id, clipId: clip.id, side: 'right', startX: e.clientX, initialStart: clip.startTime, initialDur: clip.duration}); }}
                        />

                        <div className="px-2 py-1 flex flex-col justify-center h-full pointer-events-none">
                           <span className="text-[8px] font-black text-white uppercase truncate drop-shadow-md leading-none">{clip.name}</span>
                           <div className="w-full h-4 mt-1 opacity-20 bg-white rounded-sm flex items-center gap-0.5 px-1">
                              {Array.from({length: 8}).map((_, i) => <div key={i} className="bg-white w-[2px]" style={{height: `${Math.random()*100}%`}} />)}
                           </div>
                        </div>
                      </div>
                    ))}
                  </div>
              </div>
          );
        })}
      </div>

      {contextMenu && (
        <div 
          className="fixed z-[999] bg-[#1a1c22] border border-white/10 rounded-xl shadow-2xl p-1 min-w-[180px] animate-in fade-in zoom-in-95 duration-150"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-1.5 text-[7px] text-slate-500 font-black uppercase tracking-widest border-b border-white/5 mb-1">Menú de Acciones</div>
          
          {contextMenu.clipId ? (
            <button 
              onClick={() => { onCopyClip(contextMenu.trackId, contextMenu.clipId); setContextMenu(null); }}
              className="w-full text-left px-3 py-2 text-[9px] font-black uppercase text-white hover:bg-[#ff8a00] hover:text-black rounded-lg transition-all flex items-center justify-between"
            >
              <span>Copiar Clip 📄</span>
              <span className="text-[7px] opacity-40">CTRL+C</span>
            </button>
          ) : (
            <button 
              onClick={() => { onPasteClip(contextMenu.trackId, currentTime); setContextMenu(null); }}
              className="w-full text-left px-3 py-2 text-[9px] font-black uppercase text-white hover:bg-[#2ecc71] hover:text-black rounded-lg transition-all flex items-center justify-between"
            >
              <span>Pegar Clip 📋</span>
              <span className="text-[7px] opacity-40">CTRL+V</span>
            </button>
          )}

          <div className="h-px bg-white/5 my-1" />
          
          <button 
            onClick={() => { onMergeClips(contextMenu.trackId); setContextMenu(null); }}
            className="w-full text-left px-3 py-2 text-[9px] font-black uppercase text-[#2ecc71] hover:bg-[#2ecc71]/10 rounded-lg transition-all"
          >
            Unir Todos los Clips 🔗
          </button>
          
          <button 
            onClick={() => { onDeleteTrack(contextMenu.trackId); setContextMenu(null); }}
            className="w-full text-left px-3 py-2 text-[9px] font-black uppercase text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
          >
            Eliminar Pista 🗑️
          </button>
          
          {contextMenu.clipId && (
            <>
              <div className="h-px bg-white/5 my-1" />
              <button 
                onClick={() => { onDeleteClip(contextMenu.trackId, contextMenu.clipId); setContextMenu(null); }}
                className="w-full text-left px-3 py-2 text-[9px] font-black uppercase text-slate-300 hover:bg-red-500 hover:text-white rounded-lg transition-all"
              >
                Eliminar Clip Seleccionado ✕
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Timeline;
