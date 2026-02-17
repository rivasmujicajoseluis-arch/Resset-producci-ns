
import React from 'react';
import { InstrumentPreset } from '../types';

interface Instrument {
  id: string;
  name: string;
  category: string;
  icon: string;
}

const INSTRUMENTS: Instrument[] = [
  { id: 'v1', name: 'Sueños Analógicos', category: 'Sintetizador', icon: '🎹' },
  { id: 'v2', name: 'Pads de Nube', category: 'Ambiental', icon: '☁️' },
  { id: 'v3', name: 'Urban Kit', category: 'Batería', icon: '🥁' },
  { id: 'v4', name: 'Sub Bajo X', category: 'Bajo', icon: '🎸' },
  { id: 'v5', name: 'Neo Soul Piano', category: 'Teclado', icon: '🎹' },
  { id: 'v6', name: 'Líder Estelar', category: 'Sintetizador', icon: '✨' },
];

interface InstrumentExplorerProps {
  onLoadInstrument: (instrument: Instrument | InstrumentPreset) => void;
  onClose: () => void;
  customPresets: InstrumentPreset[];
  onDeletePreset: (id: string) => void;
}

const InstrumentExplorer: React.FC<InstrumentExplorerProps> = ({ 
  onLoadInstrument, 
  onClose, 
  customPresets,
  onDeletePreset 
}) => {
  return (
    <div className="w-full sm:w-80 lg:w-64 bg-[#1a1a1a] border-r border-[#333] flex flex-col h-full animate-in slide-in-from-left duration-300 shadow-2xl z-30">
      <div className="p-4 border-b border-[#333] bg-[#252525] flex items-center justify-between">
        <h3 className="font-bold text-[11px] text-slate-200 uppercase tracking-widest">Instrumentos Virtuales</h3>
        <button onClick={onClose} className="lg:hidden text-slate-500 hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="p-2 overflow-y-auto flex-1 custom-scrollbar">
        {customPresets.length > 0 && (
          <div className="mb-6">
            <div className="px-3 py-1 text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-2">Mis Presets</div>
            <div className="space-y-1">
              {customPresets.map((preset) => (
                <div 
                  key={preset.id}
                  className="group relative p-3 rounded-lg hover:bg-[#333] border border-transparent hover:border-[#ff7a00]/30 bg-[#ff7a00]/5 transition-all cursor-pointer"
                  onClick={() => onLoadInstrument(preset)}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{preset.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-[#ff7a00] truncate">{preset.name}</div>
                      <div className="text-[9px] text-slate-500 uppercase font-bold truncate">Base: {preset.instrumentName}</div>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); onDeletePreset(preset.id); }}
                      className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 p-1"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="px-3 py-1 text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-2">Librería</div>
          <div className="space-y-1">
            {INSTRUMENTS.map((inst) => (
              <div 
                key={inst.id}
                className="group p-3 rounded-lg hover:bg-[#333] border border-transparent hover:border-[#333] transition-all cursor-pointer"
                onClick={() => onLoadInstrument(inst)}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{inst.icon}</span>
                  <div className="flex-1">
                    <div className="text-xs font-semibold text-slate-200 group-hover:text-[#ff7a00] transition-colors">{inst.name}</div>
                    <div className="text-[9px] text-slate-500 uppercase font-bold">{inst.category}</div>
                  </div>
                  <button className="hidden sm:block opacity-0 group-hover:opacity-100 bg-[#ff7a00] text-black text-[9px] font-bold px-2 py-1 rounded transition-opacity">
                    CARGAR
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 bg-[#121212] border-t border-[#333]">
        <div className="text-[9px] text-slate-500 text-center uppercase tracking-widest font-bold">
          Tienda <span className="text-[#ff7a00] cursor-pointer hover:underline ml-1">Próximamente</span>
        </div>
      </div>
    </div>
  );
};

export default InstrumentExplorer;
