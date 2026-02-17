
import React from 'react';
import { Track } from '../types';

interface MixerProps {
  tracks: Track[];
  onUpdateTrack: (trackId: string, updates: Partial<Track>) => void;
  onClose: () => void;
}

const Mixer: React.FC<MixerProps> = ({ tracks, onUpdateTrack, onClose }) => {
  return (
    <div className="flex flex-col h-full bg-[#0c0d0f] border-t border-white/10 shadow-2xl animate-in slide-in-from-bottom duration-300">
      <div className="h-10 bg-[#1a1c20] border-b border-white/5 flex items-center justify-between px-6">
        <span className="text-[9px] font-black text-[#ff9d00] uppercase tracking-[0.2em]">Consola de Mezcla Profesional</span>
        <button onClick={onClose} className="text-slate-500 hover:text-white text-xs">✕</button>
      </div>

      <div className="flex-1 flex overflow-x-auto p-4 gap-2 custom-scrollbar">
        {tracks.map(track => (
          <div key={track.id} className="w-24 shrink-0 flex flex-col bg-[#1a1c20] rounded-xl border border-white/5 p-2 group hover:border-[#ff9d00]/30 transition-all">
            <div className="flex-1 flex flex-col items-center py-4 relative">
              {/* VU Meter */}
              <div className="absolute left-1 top-4 bottom-24 w-1 bg-black rounded-full overflow-hidden">
                <div 
                  className="absolute bottom-0 w-full bg-gradient-to-t from-green-500 via-yellow-400 to-red-500 transition-all duration-75"
                  style={{ height: `${track.volume * 90}%`, opacity: track.muted ? 0.2 : 1 }}
                />
              </div>

              {/* Fader */}
              <div className="relative h-full flex flex-col items-center group/fader">
                <div className="absolute inset-y-0 w-1 bg-black/40 rounded-full" />
                <input 
                  type="range" min="0" max="1.5" step="0.01" value={track.volume}
                  onChange={(e) => onUpdateTrack(track.id, { volume: parseFloat(e.target.value) })}
                  className="appearance-none bg-transparent h-full w-8 cursor-pointer z-10 orientation-vertical"
                  style={{ writingMode: 'bt-lr' } as any}
                />
                <div 
                  className="absolute w-6 h-10 bg-[#3b424b] border border-[#111] rounded shadow-lg pointer-events-none flex flex-col items-center justify-center"
                  style={{ bottom: `calc(${track.volume / 1.5 * 100}% - 20px)` }}
                >
                  <div className="w-full h-0.5 bg-[#ff9d00]" />
                </div>
              </div>
            </div>

            <div className="h-px bg-white/5 my-2" />

            {/* Pan Knob */}
            <div className="flex flex-col items-center gap-1 mb-2">
               <span className="text-[7px] font-black text-slate-500 uppercase">PAN</span>
               <div className="w-8 h-8 rounded-full bg-black border border-white/5 relative flex items-center justify-center">
                  <div className="w-0.5 h-3 bg-[#ff9d00] rounded-full origin-bottom" style={{ transform: `rotate(${track.pan * 90}deg)` }} />
               </div>
            </div>

            <div className="flex gap-1 justify-center mb-3">
               <button 
                 onClick={() => onUpdateTrack(track.id, { muted: !track.muted })}
                 className={`w-7 h-7 rounded text-[9px] font-black transition-all ${track.muted ? 'bg-red-500 text-white' : 'bg-black/40 text-slate-500'}`}
               >M</button>
               <button 
                 onClick={() => onUpdateTrack(track.id, { soloed: !track.soloed })}
                 className={`w-7 h-7 rounded text-[9px] font-black transition-all ${track.soloed ? 'bg-[#ff9d00] text-black' : 'bg-black/40 text-slate-500'}`}
               >S</button>
            </div>

            <div className="bg-black/40 p-2 rounded-lg">
              <span className="text-[8px] font-black text-white uppercase truncate block text-center">{track.name}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Mixer;
