
import React, { useState } from 'react';
import { LogoIcon, SparklesIcon, PlayIcon, RecordIcon, MicIcon } from './Icons';

interface Step {
  title: string;
  description: string;
  target?: string;
  icon: React.ReactNode;
}

const TUTORIAL_STEPS: Step[] = [
  {
    title: "Bienvenido a resseTmusicApp",
    description: "Estás en el motor de producción más potente inspirado en la simplicidad y potencia. Aquí crearás tu próximo éxito.",
    icon: <LogoIcon />
  },
  {
    title: "El Playlist (Tu Lienzo)",
    description: "La rejilla central es donde organizas tus sonidos. Haz doble clic para insertar clips o arrástralos para moverlos.",
    icon: <div className="text-[#ff8a00]">🎹</div>
  },
  {
    title: "Grabar y Producir",
    description: "Usa el botón rojo para capturar audio de tu micrófono. Asegúrate de 'Armar' la pista con el icono del micro primero.",
    icon: <RecordIcon />
  },
  {
    title: "Mezcla como un Pro",
    description: "Abre el panel 'Mezcla' abajo para ajustar volúmenes y efectos. ¡Añade Autotune para voces perfectas!",
    icon: <div className="text-green-500">🎚️</div>
  },
  {
    title: "Magia con IA",
    description: "Cuando termines, usa el botón 'AI MASTER' arriba. Nuestra inteligencia artificial pulirá el sonido por ti.",
    icon: <SparklesIcon />
  }
];

interface TutorialOverlayProps {
  onClose: () => void;
}

const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const next = () => {
    if (currentStep < TUTORIAL_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const step = TUTORIAL_STEPS[currentStep];

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-[#16191e] border-2 border-[#ff8a00]/30 rounded-[2rem] overflow-hidden shadow-[0_0_80px_rgba(255,138,0,0.2)] flex flex-col">
        {/* Progress Bar */}
        <div className="h-1 bg-black flex">
           {TUTORIAL_STEPS.map((_, i) => (
             <div key={i} className={`flex-1 transition-all duration-500 ${i <= currentStep ? 'bg-[#ff8a00]' : 'bg-white/5'}`} />
           ))}
        </div>

        <div className="p-8 flex flex-col items-center text-center gap-6">
          <div className="w-20 h-20 bg-black rounded-3xl flex items-center justify-center border border-white/5 shadow-inner scale-110 mb-2">
             {step.icon}
          </div>
          
          <div className="space-y-3">
            <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">
              {step.title}
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed font-medium">
              {step.description}
            </p>
          </div>

          <div className="flex gap-3 w-full mt-4">
            <button 
              onClick={onClose}
              className="flex-1 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-500 text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Saltar
            </button>
            <button 
              onClick={next}
              className="flex-[2] py-4 rounded-2xl bg-[#ff8a00] hover:bg-white text-black text-[10px] font-black uppercase tracking-widest shadow-lg shadow-[#ff8a00]/20 transition-all active:scale-95"
            >
              {currentStep === TUTORIAL_STEPS.length - 1 ? '¡A Producir!' : 'Siguiente'}
            </button>
          </div>
        </div>

        <div className="p-4 bg-black/40 text-center">
           <span className="text-[8px] font-bold text-slate-600 uppercase tracking-[0.3em]">resseT Academy • Paso {currentStep + 1} de {TUTORIAL_STEPS.length}</span>
        </div>
      </div>
    </div>
  );
};

export default TutorialOverlay;
