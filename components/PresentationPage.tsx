
import React, { useState, useEffect } from 'react';
/* Removed non-existent AutomationIcon import */
import { LogoIcon, SparklesIcon, MicIcon, WaveformIcon, PlayIcon, LayersIcon } from './Icons';

interface PresentationPageProps {
  onClose: () => void;
}

const PresentationPage: React.FC<PresentationPageProps> = ({ onClose }) => {
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = [
    {
      id: 'hero',
      title: "RESSET MUSIC APP",
      subtitle: "LA REVOLUCIÓN DEL DAW MÓVIL",
      content: "Redefiniendo los límites de la producción musical profesional desde cualquier lugar.",
      icon: <LogoIcon />
    },
    {
      id: 'creator',
      title: "EL ARQUITECTO",
      subtitle: "VISIÓN E INGENIERÍA",
      content: "Diseñado por una mente apasionada por la intersección entre el código y la armonía. resseT nació de la necesidad de tener potencia de estudio de escritorio en la palma de la mano.",
      author: "Creador Principal",
      role: "Lead Software Architect & Sound Designer"
    },
    {
      id: 'features',
      title: "POTENCIA NEURAL",
      subtitle: "CARACTERÍSTICAS DE ÉLITE",
      features: [
        { name: "Neural Mastering", desc: "IA que analiza y finaliza tus pistas con estándares de streaming.", icon: <SparklesIcon /> },
        { name: "Warp Velocity", desc: "Estiramiento temporal elástico con preservación de transitorios.", icon: <WaveformIcon /> },
        { name: "Multi-Take Comping", desc: "Sistema de capas profesional para capturar la toma perfecta.", icon: <LayersIcon /> },
        { name: "Video Studio Sync", desc: "Motor de video integrado para composición de bandas sonoras.", icon: <PlayIcon /> }
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-[4000] bg-[#08090a] text-slate-300 font-sans overflow-hidden flex flex-col animate-in fade-in duration-700">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#ff8a00]/5 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#3498db]/5 rounded-full blur-[120px] animate-pulse [animation-delay:2s]" />

      {/* Header */}
      <nav className="h-20 flex items-center justify-between px-10 relative z-50">
        <div className="flex items-center gap-3">
          <LogoIcon />
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white">Showcase Pro</span>
        </div>
        <button 
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/5 hover:bg-red-500 text-white flex items-center justify-center transition-all border border-white/10"
        >
          ✕
        </button>
      </nav>

      {/* Content Area */}
      <div className="flex-1 relative flex items-center justify-center px-6 sm:px-20">
        {slides.map((slide, index) => (
          <div 
            key={slide.id}
            className={`absolute inset-0 flex flex-col items-center justify-center text-center transition-all duration-1000 transform ${
              index === activeSlide ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-20 scale-95 pointer-events-none'
            }`}
          >
            {slide.id === 'hero' && (
              <div className="max-w-4xl">
                <div className="mb-10 scale-150 flex justify-center">{slide.icon}</div>
                <h1 className="text-7xl sm:text-9xl font-black text-white italic tracking-tighter leading-none mb-6">
                  {slide.title.split(' ')[0]} <br />
                  <span className="text-[#ff8a00]">{slide.title.split(' ').slice(1).join(' ')}</span>
                </h1>
                <p className="text-[#ff8a00] text-[10px] font-black uppercase tracking-[0.6em] mb-8">{slide.subtitle}</p>
                <p className="text-xl text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed">{slide.content}</p>
              </div>
            )}

            {slide.id === 'creator' && (
              <div className="max-w-5xl grid md:grid-cols-2 gap-16 items-center text-left">
                <div className="relative group">
                  <div className="absolute -inset-4 bg-gradient-to-r from-[#ff8a00] to-[#3498db] rounded-[3rem] opacity-20 blur-2xl group-hover:opacity-40 transition-opacity" />
                  <div className="relative aspect-[4/5] bg-[#121418] rounded-[2.5rem] border border-white/10 overflow-hidden flex items-center justify-center">
                    <div className="text-[#ff8a00]/20 scale-[4]"><LogoIcon /></div>
                    <div className="absolute bottom-10 left-10">
                      <h4 className="text-3xl font-black text-white italic">{slide.author}</h4>
                      <p className="text-[10px] font-bold text-[#ff8a00] uppercase tracking-widest">{slide.role}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-8">
                  <span className="text-[10px] font-black text-[#ff8a00] uppercase tracking-[0.5em]">{slide.subtitle}</span>
                  <h2 className="text-6xl font-black text-white italic tracking-tighter leading-none">{slide.title}</h2>
                  <p className="text-xl text-slate-400 leading-relaxed font-medium">"{slide.content}"</p>
                  <div className="flex gap-4 pt-6">
                    <div className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest">Full-Stack Dev</div>
                    <div className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest">Audio Engineer</div>
                  </div>
                </div>
              </div>
            )}

            {slide.id === 'features' && (
              <div className="w-full max-w-6xl">
                <div className="text-center mb-16">
                  <span className="text-[10px] font-black text-[#ff8a00] uppercase tracking-[0.5em] mb-4 block">{slide.subtitle}</span>
                  <h2 className="text-7xl font-black text-white italic tracking-tighter uppercase">{slide.title}</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {slide.features?.map((f, i) => (
                    <div key={i} className="p-8 rounded-[2.5rem] bg-[#121418] border border-white/5 hover:border-[#ff8a00]/30 transition-all group hover:-translate-y-2">
                      <div className="w-14 h-14 rounded-2xl bg-black flex items-center justify-center text-[#ff8a00] mb-6 group-hover:scale-110 transition-transform">
                        {f.icon}
                      </div>
                      <h4 className="text-lg font-black text-white uppercase italic tracking-tight mb-3">{f.name}</h4>
                      <p className="text-[11px] text-slate-500 font-bold leading-relaxed uppercase tracking-tight">{f.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer Controls */}
      <footer className="h-32 px-10 flex items-center justify-between relative z-50">
        <div className="flex gap-3">
          {slides.map((_, i) => (
            <button 
              key={i} 
              onClick={() => setActiveSlide(i)}
              className={`h-1.5 transition-all duration-500 rounded-full ${i === activeSlide ? 'w-12 bg-[#ff8a00]' : 'w-4 bg-white/10'}`}
            />
          ))}
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            disabled={activeSlide === 0}
            onClick={() => setActiveSlide(s => s - 1)}
            className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-white disabled:opacity-20 hover:bg-white/10 transition-all"
          >
            ←
          </button>
          <button 
            onClick={() => activeSlide === slides.length - 1 ? onClose() : setActiveSlide(s => s + 1)}
            className="px-10 h-14 rounded-2xl bg-[#ff8a00] text-black text-[10px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-xl"
          >
            {activeSlide === slides.length - 1 ? 'Empezar ahora' : 'Siguiente Diapositiva'}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default PresentationPage;
