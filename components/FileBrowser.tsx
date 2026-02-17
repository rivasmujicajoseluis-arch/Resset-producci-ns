
import React, { useState, useMemo, useRef } from 'react';
import { SearchIcon, WaveformIcon, PlayIcon, PlusIcon, FolderIcon } from './Icons';

interface Sample {
  id: string;
  name: string;
  category: 'Drums' | 'Vocals' | 'Synths' | 'FX';
  duration: string;
  quality: 'WAV' | 'MP3';
  color: string;
}

const SAMPLE_LIBRARY: Sample[] = [
  { id: 's1', name: 'Punchy Kick 808', category: 'Drums', duration: '0.4s', quality: 'WAV', color: '#ef4444' },
  { id: 's2', name: 'Snap Snare HQ', category: 'Drums', duration: '0.3s', quality: 'WAV', color: '#f59e0b' },
  { id: 's3', name: 'Gancho Vocal - Mi Menor', category: 'Vocals', duration: '4.2s', quality: 'WAV', color: '#8b5cf6' },
  { id: 's4', name: 'Textura LoFi Loop', category: 'FX', duration: '8.0s', quality: 'WAV', color: '#10b981' },
];

interface FileBrowserProps {
  onAddSample: (sample: Sample) => void;
  onClose: () => void;
  onImportLocal?: (file: File) => void;
}

const FileBrowser: React.FC<FileBrowserProps> = ({ onAddSample, onClose, onImportLocal }) => {
  const [search, setSearch] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredSamples = useMemo(() => {
    return SAMPLE_LIBRARY.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));
  }, [search]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImportLocal) {
      onImportLocal(file);
      // Reset input to allow selecting the same file again if needed
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-80 bg-[#141518] border-r border-white/5 flex flex-col h-full shadow-2xl z-40">
      <div className="p-4 border-b border-white/5 bg-[#1a1c20] flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em]">Explorador de Activos</span>
          <span className="text-xs font-black text-white uppercase tracking-tight">Librería de Audio</span>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">✕</button>
      </div>

      <div className="p-4 bg-black/20 border-b border-white/5">
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="w-full bg-[#ff9d00] hover:bg-white text-black font-black text-[10px] py-4 rounded-xl uppercase tracking-widest mb-4 flex items-center justify-center gap-3 transition-all shadow-lg active:scale-95 group"
        >
          <div className="w-6 h-6 rounded-lg bg-black/10 flex items-center justify-center group-hover:bg-black/5 transition-colors">
            <FolderIcon />
          </div>
          Importar Audio Local
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept="audio/wav,audio/mpeg,audio/mp3,audio/x-wav,audio/ogg" 
        />

        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
            <SearchIcon />
          </div>
          <input 
            type="text" 
            placeholder="Buscar en la librería..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-black border border-white/10 rounded-xl py-3 pl-10 pr-4 text-[11px] font-bold text-slate-200 focus:outline-none focus:border-[#ff9d00] placeholder:text-slate-600 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
        <div className="px-2 py-2 text-[8px] font-black text-slate-600 uppercase tracking-widest">Samples de Stock</div>
        {filteredSamples.length > 0 ? (
          filteredSamples.map(sample => (
            <div key={sample.id} className="group p-2.5 rounded-xl hover:bg-white/5 flex items-center gap-3 transition-all cursor-pointer border border-transparent hover:border-white/5">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center text-black/50 shadow-inner" style={{ backgroundColor: sample.color }}>
                <WaveformIcon />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-black text-slate-200 truncate italic uppercase tracking-tight">{sample.name}</div>
                <div className="text-[8px] font-black text-slate-500 uppercase flex items-center gap-2">
                  <span>{sample.duration}</span>
                  <span className="w-1 h-1 rounded-full bg-slate-700" />
                  <span>{sample.category}</span>
                </div>
              </div>
              <button 
                onClick={() => onAddSample(sample)} 
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#ff9d00] text-black opacity-0 group-hover:opacity-100 transition-all transform group-hover:scale-110 active:scale-95 shadow-lg shadow-[#ff9d00]/20"
              >
                <PlusIcon />
              </button>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-10 opacity-30 gap-3">
             <SearchIcon />
             <span className="text-[10px] font-black uppercase tracking-widest">Sin resultados</span>
          </div>
        )}
      </div>

      <div className="p-4 bg-[#121418] border-t border-white/5">
        <div className="flex flex-col gap-2">
           <div className="flex justify-between items-center text-[7px] font-black text-slate-500 uppercase tracking-[0.2em]">
             <span>Espacio en Nube</span>
             <span className="text-white">PRO</span>
           </div>
           <div className="h-1 bg-black rounded-full overflow-hidden">
             <div className="h-full w-[12%] bg-[#ff9d00]" />
           </div>
        </div>
      </div>
    </div>
  );
};

export default FileBrowser;
