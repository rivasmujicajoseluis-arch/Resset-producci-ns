
import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Note, Clip } from '../types';

interface MidiEditorProps {
  clip: Clip;
  onUpdateNotes: (notes: Note[]) => void;
  onClose: () => void;
  bpm: number;
  isPanel?: boolean;
}

const PIXELS_PER_BEAT = 100;
const NOTE_HEIGHT = 18;
const VISIBLE_NOTES = 60;
const START_NOTE = 84; 
const VELOCITY_LANE_HEIGHT = 80;

type GridDivision = '1/4' | '1/8' | '1/8T' | '1/16' | '1/16T' | '1/32';

const MidiEditor: React.FC<MidiEditorProps> = ({ clip, onUpdateNotes, onClose, bpm, isPanel }) => {
  const [notes, setNotes] = useState<Note[]>(clip.notes || []);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<any>(null);
  
  const [quantizeStartStrength, setQuantizeStartStrength] = useState(100);
  const [quantizeEndStrength, setQuantizeEndStrength] = useState(0);
  const [quantizeSelectedOnly, setQuantizeSelectedOnly] = useState(false);
  
  const [swingAmount, setSwingAmount] = useState(0);
  const [gridDivision, setGridDivision] = useState<GridDivision>('1/16');
  const [snapEnabled, setSnapEnabled] = useState(true);

  const gridScrollRef = useRef<HTMLDivElement>(null);
  const velocityScrollRef = useRef<HTMLDivElement>(null);

  const pianoKeys = useMemo(() => {
    const keys = [];
    for (let i = 0; i < VISIBLE_NOTES; i++) {
      const pitch = START_NOTE - i;
      const names = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
      keys.push({ pitch, name: names[pitch % 12], isBlack: names[pitch % 12].includes('#') });
    }
    return keys;
  }, []);

  const pixelsToSeconds = (pixels: number) => (pixels / PIXELS_PER_BEAT) / (bpm / 60);
  const secondsToPixels = (seconds: number) => (seconds * (bpm / 60)) * PIXELS_PER_BEAT;

  const getDivisionInfo = useCallback(() => {
    const beatDuration = 60 / bpm;
    let multiplier = 0.25;
    let isTriplet = false;

    switch (gridDivision) {
      case '1/4': multiplier = 1; break;
      case '1/8': multiplier = 0.5; break;
      case '1/8T': multiplier = 1/3; isTriplet = true; break;
      case '1/16': multiplier = 0.25; break;
      case '1/16T': multiplier = 1/6; isTriplet = true; break;
      case '1/32': multiplier = 0.125; break;
    }
    return { division: beatDuration * multiplier, isTriplet };
  }, [gridDivision, bpm]);

  const snapToGrid = (seconds: number) => {
    if (!snapEnabled) return seconds;
    const { division, isTriplet } = getDivisionInfo();
    let snapped = Math.round(seconds / division) * division;

    if (!isTriplet && swingAmount > 0) {
      const stepIndex = Math.round(seconds / division);
      if (stepIndex % 2 !== 0) {
        const swingShift = division * (swingAmount / 100) * 0.4;
        snapped += swingShift;
      }
    }
    return snapped;
  };

  const handleQuantize = useCallback(() => {
    const { division } = getDivisionInfo();
    const newNotes = notes.map(note => {
      if (quantizeSelectedOnly && note.id !== selectedNoteId) return note;

      const targetStart = snapToGrid(note.startTime);
      const diffStart = targetStart - note.startTime;
      const adjustedStart = note.startTime + (diffStart * (quantizeStartStrength / 100));

      const currentEndTime = note.startTime + note.duration;
      const targetEnd = snapToGrid(currentEndTime);
      const diffEnd = targetEnd - currentEndTime;
      const adjustedEnd = currentEndTime + (diffEnd * (quantizeEndStrength / 100));
      
      const adjustedDuration = Math.max(pixelsToSeconds(5), adjustedEnd - adjustedStart);

      return { 
        ...note, 
        startTime: Math.max(0, adjustedStart),
        duration: adjustedDuration
      };
    });
    setNotes(newNotes);
    onUpdateNotes(newNotes);
  }, [notes, quantizeSelectedOnly, selectedNoteId, quantizeStartStrength, quantizeEndStrength, snapToGrid, getDivisionInfo, onUpdateNotes]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'q') {
        handleQuantize();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleQuantize]);

  const handleGridDoubleClick = (e: React.MouseEvent) => {
    if (e.target !== e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const pitch = START_NOTE - Math.floor(y / NOTE_HEIGHT);
    const startTime = snapToGrid(pixelsToSeconds(x));
    
    const { division } = getDivisionInfo();
    const newNote: Note = { 
      id: Math.random().toString(36).substr(2, 9), 
      pitch, 
      startTime, 
      duration: division, 
      velocity: 100 
    };
    const newNotes = [...notes, newNote];
    setNotes(newNotes);
    onUpdateNotes(newNotes);
    setSelectedNoteId(newNote.id);
  };

  const handleNoteMouseDown = (e: React.MouseEvent, note: Note, mode: 'move' | 'resize') => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setSelectedNoteId(note.id);
    setDragState({ 
      noteId: note.id, 
      mode, 
      initialX: e.clientX, 
      initialY: e.clientY, 
      initialValue: note.velocity, 
      initialStartTime: note.startTime, 
      initialPitch: note.pitch, 
      initialDuration: note.duration 
    });
  };

  const handleVelocityMouseDown = (e: React.MouseEvent, note: Note) => {
    e.stopPropagation();
    setSelectedNoteId(note.id);
    setDragState({ 
      noteId: note.id, 
      mode: 'velocity', 
      initialX: e.clientX, 
      initialY: e.clientY, 
      initialValue: note.velocity 
    });
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    if (target === gridScrollRef.current && velocityScrollRef.current) {
      velocityScrollRef.current.scrollLeft = target.scrollLeft;
    } else if (target === velocityScrollRef.current && gridScrollRef.current) {
      gridScrollRef.current.scrollLeft = target.scrollLeft;
    }
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!dragState) return;
      const deltaX = e.clientX - dragState.initialX;
      const deltaY = e.clientY - dragState.initialY;
      const updatedNotes = notes.map(n => {
        if (n.id !== dragState.noteId) return n;
        if (dragState.mode === 'move') {
          return { 
            ...n, 
            startTime: Math.max(0, snapToGrid(dragState.initialStartTime + pixelsToSeconds(deltaX))), 
            pitch: Math.max(0, Math.min(127, dragState.initialPitch - Math.round(deltaY / NOTE_HEIGHT))) 
          };
        } else if (dragState.mode === 'resize') {
          return { 
            ...n, 
            duration: Math.max(pixelsToSeconds(5), snapToGrid(dragState.initialDuration + pixelsToSeconds(deltaX))) 
          };
        } else if (dragState.mode === 'velocity') {
          const velocityChange = -Math.round(deltaY / (VELOCITY_LANE_HEIGHT / 127));
          return { ...n, velocity: Math.max(0, Math.min(127, dragState.initialValue + velocityChange)) };
        }
        return n;
      });
      setNotes(updatedNotes);
    };
    const handleUp = () => { if (dragState) { onUpdateNotes(notes); setDragState(null); } };
    if (dragState) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleUp);
    }
    return () => { 
      window.removeEventListener('mousemove', handleMove); 
      window.removeEventListener('mouseup', handleUp); 
    };
  }, [dragState, notes, snapEnabled, swingAmount, gridDivision, onUpdateNotes]);

  const gridWidth = Math.max(secondsToPixels(clip.duration + 4), 3000);
  const { division: currentLineSpacingSeconds } = getDivisionInfo();
  const currentLineSpacingPixels = secondsToPixels(currentLineSpacingSeconds);

  return (
    <div className={`bg-[#0c0d0f] flex flex-col select-none border-t border-white/5 ${isPanel ? 'h-full w-full' : 'fixed inset-0 z-[160] animate-in fade-in duration-200'}`}>
      <div className="h-14 bg-[#1a1c20] border-b border-black flex items-center justify-between px-6 shrink-0 shadow-2xl">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[7px] text-[#ff9d00] font-black uppercase tracking-[0.2em]">Editor MIDI</span>
            <span className="text-[10px] font-black text-white uppercase italic truncate max-w-[120px]">{clip.name}</span>
          </div>

          <div className="h-6 w-px bg-white/10" />

          <div className="flex items-center gap-3">
             <button 
               onClick={() => setSnapEnabled(!snapEnabled)}
               className={`w-8 h-8 rounded flex items-center justify-center transition-all ${snapEnabled ? 'bg-[#ff9d00] text-black shadow-lg shadow-[#ff9d00]/20' : 'bg-white/5 text-slate-500 hover:text-white'}`}
               title="Ajuste a Rejilla (S)"
             >
               <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M7 3a2 2 0 0 0-2 2v10a7 7 0 0 0 14 0V5a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v10a4 4 0 1 1-8 0V5a2 2 0 0 0-2-2H7z"/></svg>
             </button>
             
             <div className="flex flex-col gap-0.5">
                <span className="text-[6px] text-slate-500 font-black uppercase tracking-widest">División</span>
                <select 
                  value={gridDivision} 
                  onChange={(e) => setGridDivision(e.target.value as GridDivision)}
                  className="bg-black/40 text-[9px] font-black text-[#ff9d00] border border-white/10 rounded px-2 py-1 focus:outline-none cursor-pointer hover:border-[#ff9d00]/40 transition-all appearance-none text-center min-w-[60px]"
                >
                  <option value="1/4">1/4</option>
                  <option value="1/8">1/8</option>
                  <option value="1/8T">1/8T</option>
                  <option value="1/16">1/16</option>
                  <option value="1/16T">1/16T</option>
                  <option value="1/32">1/32</option>
                </select>
             </div>
          </div>

          <div className="h-6 w-px bg-white/10" />

          <div className="flex items-center gap-4 bg-black/20 p-2 rounded-lg border border-white/5">
             <div className="flex flex-col gap-1 w-24">
                <div className="flex justify-between items-center text-[6px] font-black uppercase text-slate-500">
                   <span>Fuerza Inicio</span>
                   <span className="text-[#ff9d00]">{quantizeStartStrength}%</span>
                </div>
                <input 
                  type="range" min="0" max="100" value={quantizeStartStrength} 
                  onChange={(e) => setQuantizeStartStrength(parseInt(e.target.value))}
                  className="w-full h-1 bg-black/50 appearance-none accent-[#ff9d00] rounded-full cursor-pointer"
                />
             </div>

             <div className="flex flex-col gap-1 w-24">
                <div className="flex justify-between items-center text-[6px] font-black uppercase text-slate-500">
                   <span>Fuerza Fin</span>
                   <span className="text-[#ff9d00]">{quantizeEndStrength}%</span>
                </div>
                <input 
                  type="range" min="0" max="100" value={quantizeEndStrength} 
                  onChange={(e) => setQuantizeEndStrength(parseInt(e.target.value))}
                  className="w-full h-1 bg-black/50 appearance-none accent-[#ff9d00] rounded-full cursor-pointer"
                />
             </div>

             <button 
               onClick={handleQuantize} 
               className="bg-[#ff9d00] hover:bg-white text-black text-[9px] font-black px-4 py-2 rounded-md uppercase transition-all shadow-xl active:scale-95 flex items-center gap-2 group"
             >
               <span className="group-hover:animate-spin">⚙️</span>
               Cuantizar [Q]
             </button>
          </div>

          <div className="flex flex-col gap-1 w-24 ml-2">
             <div className="flex justify-between items-center text-[6px] font-black uppercase text-slate-500">
                <span>Swing</span>
                <span className="text-[#ff9d00] font-mono">{swingAmount}%</span>
             </div>
             <input 
               type="range" min="0" max="100" value={swingAmount} 
               onChange={(e) => setSwingAmount(parseInt(e.target.value))}
               className="w-full h-1 bg-black/50 appearance-none accent-[#ff9d00] rounded-full cursor-pointer"
             />
          </div>
        </div>

        <div className="flex items-center gap-4">
           {!isPanel && <button onClick={onClose} className="bg-white/10 hover:bg-white text-white hover:text-black text-[9px] font-black px-6 py-2 rounded uppercase transition-all border border-white/10 active:scale-95">Aceptar Cambios</button>}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-14 bg-[#1a1c20] border-r border-black overflow-hidden shrink-0 z-20 flex flex-col">
           <div className="flex-1 overflow-hidden relative">
             <div style={{ height: `${VISIBLE_NOTES * NOTE_HEIGHT}px`, transform: `translateY(-${gridScrollRef.current?.scrollTop || 0}px)` }}>
               {pianoKeys.map(k => (
                 <div key={k.pitch} className={`h-[${NOTE_HEIGHT}px] border-b border-white/[0.03] flex items-center justify-between px-2 text-[7px] font-black uppercase transition-colors ${k.isBlack ? 'bg-black text-slate-600' : 'bg-[#2a2f36] text-slate-400'}`} style={{ height: `${NOTE_HEIGHT}px` }}>
                   <span>{k.name}{k.name === 'Do' ? Math.floor(k.pitch / 12) - 1 : ''}</span>
                 </div>
               ))}
             </div>
           </div>
           <div className="h-[80px] bg-[#141518] border-t border-black flex items-center justify-center">
             <span className="text-[7px] text-slate-600 font-black uppercase -rotate-90 tracking-[0.2em]">Velocidad</span>
           </div>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div ref={gridScrollRef} onScroll={handleScroll} className="flex-1 overflow-auto bg-[#08090a] relative custom-scrollbar">
            <div className="relative" style={{ width: `${gridWidth}px`, height: `${VISIBLE_NOTES * NOTE_HEIGHT}px` }} onDoubleClick={handleGridDoubleClick}>
              
              <div className="absolute inset-0 pointer-events-none">
                {pianoKeys.map((k, i) => (
                  <div key={i} className={`absolute w-full border-b border-white/[0.02] ${k.isBlack ? 'bg-black/20' : ''}`} style={{ top: `${i * NOTE_HEIGHT}px`, height: `${NOTE_HEIGHT}px` }} />
                ))}
                {Array.from({ length: Math.ceil(gridWidth / currentLineSpacingPixels) }).map((_, i) => {
                  const isBeat = (i * currentLineSpacingSeconds) % (60/bpm) < 0.001;
                  return (
                    <div 
                      key={i} 
                      className={`absolute h-full border-l ${isBeat ? 'border-white/10' : 'border-white/[0.03]'}`} 
                      style={{ left: `${i * currentLineSpacingPixels}px` }} 
                    />
                  );
                })}
              </div>

              {notes.map(note => {
                const isSelected = selectedNoteId === note.id;
                const top = (START_NOTE - note.pitch) * NOTE_HEIGHT;
                const left = secondsToPixels(note.startTime);
                const width = secondsToPixels(note.duration);
                const velocityAlpha = 0.3 + (note.velocity / 127) * 0.7;

                return (
                  <div 
                    key={note.id} 
                    onMouseDown={(e) => handleNoteMouseDown(e, note, 'move')} 
                    className={`absolute rounded-sm border-t border-l border-white/20 cursor-grab active:cursor-grabbing group ${isSelected ? 'z-30 ring-1 ring-white shadow-[0_0_15px_white]' : 'z-20'}`} 
                    style={{ 
                      left: `${left}px`, 
                      top: `${top}px`, 
                      width: `${width}px`, 
                      height: `${NOTE_HEIGHT - 1}px`, 
                      backgroundColor: isSelected ? '#ffffff' : `rgba(46, 204, 113, ${velocityAlpha})`,
                    }}
                  >
                    <div 
                      className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-white/30 transition-colors" 
                      onMouseDown={(e) => handleNoteMouseDown(e, note, 'resize')} 
                    />
                    
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-[#ff9d00] text-[7px] font-black px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                       VEL: {note.velocity}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div ref={velocityScrollRef} onScroll={handleScroll} className="h-[80px] bg-[#0c0d0f] border-t border-black overflow-x-auto no-scrollbar relative">
             <div className="relative h-full" style={{ width: `${gridWidth}px` }}>
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none px-2 py-1 opacity-20">
                   {[127, 64, 0].map(v => <div key={v} className="text-[6px] font-mono text-slate-500 border-b border-white/5 w-full">{v}</div>)}
                </div>
                {notes.map(note => {
                  const isSelected = selectedNoteId === note.id;
                  const vh = (note.velocity / 127) * 100;
                  return (
                    <div key={`vel-${note.id}`} className="absolute bottom-0 flex flex-col items-center" style={{ left: `${secondsToPixels(note.startTime)}px`, width: '10px' }}>
                      <div 
                        onMouseDown={(e) => handleVelocityMouseDown(e, note)} 
                        className={`w-2 rounded-t transition-all cursor-ns-resize ${isSelected ? 'bg-white shadow-[0_0_10px_white]' : 'bg-[#2ecc71] opacity-40 hover:opacity-100'}`} 
                        style={{ height: `${vh}%` }} 
                      />
                    </div>
                  );
                })}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MidiEditor;
