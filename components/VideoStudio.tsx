
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";

interface VideoStudioProps {
  currentTime: number;
  isPlaying: boolean;
  onClose: () => void;
}

const VideoStudio: React.FC<VideoStudioProps> = ({ currentTime, isPlaying, onClose }) => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      // Intentar sincronizar video con el DAW
      videoRef.current.currentTime = currentTime;
      if (isPlaying) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  }, [currentTime, isPlaying]);

  // Fixed: Added API key selection check and proper error handling for Veo model
  const handleGenerateVideo = async () => {
    if (!prompt) return;

    // MANDATORY: Check if the user has selected a paid API key for Veo models
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
      // Per guidelines, assume successful selection and proceed immediately
    }

    setIsGenerating(true);
    try {
      // Re-initialize to ensure the latest API key from the dialog is used
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });
      
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({operation: operation});
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      const blob = await response.blob();
      setVideoUrl(URL.createObjectURL(blob));
    } catch (e: any) {
      console.error(e);
      // Fixed: Handle specific key errors by re-prompting for key selection
      if (e.message && e.message.includes("Requested entity was not found.")) {
        alert("La entidad solicitada no se encontró. Asegúrate de haber seleccionado una clave de API de un proyecto GCP con facturación activa.");
        await window.aistudio.openSelectKey();
      } else {
        alert("Error generando video con Veo AI. Intenta con un prompt más descriptivo.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoUrl(URL.createObjectURL(file));
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0c0d0f] animate-in slide-in-from-bottom duration-300">
      <div className="h-12 bg-[#1a1c20] border-b border-white/5 flex items-center justify-between px-6 shrink-0">
        <div className="flex flex-col">
          <span className="text-[8px] font-black text-[#3498db] uppercase tracking-[0.3em]">Sync Video Engine</span>
          <h2 className="text-xs font-black text-white italic">VIDEO STUDIO PRO</h2>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">✕</button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Preview Area */}
        <div className="flex-[3] bg-black relative flex items-center justify-center group overflow-hidden">
          {videoUrl ? (
            <video 
              ref={videoRef}
              src={videoUrl} 
              className="max-h-full max-w-full shadow-2xl"
              muted
            />
          ) : (
            <div className="flex flex-col items-center gap-4 text-slate-700">
              <svg className="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span className="text-[10px] font-black uppercase tracking-widest">Sin video cargado</span>
            </div>
          )}

          {/* Overlay info */}
          <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg border border-white/10 text-[10px] font-mono text-white pointer-events-none">
            SYNC: {currentTime.toFixed(2)}s
          </div>
        </div>

        {/* Tools Panel */}
        <div className="w-80 bg-[#141518] border-l border-white/5 flex flex-col p-6 gap-6">
           <div className="space-y-3">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Cargar Video Local</label>
              <input type="file" accept="video/*" onChange={onFileChange} className="hidden" id="video-upload" />
              <label htmlFor="video-upload" className="block w-full py-3 bg-white/5 border border-dashed border-white/10 rounded-xl text-center text-[10px] font-bold text-slate-400 hover:border-[#3498db] hover:text-[#3498db] cursor-pointer transition-all">
                Seleccionar Archivo
              </label>
           </div>

           <div className="h-px bg-white/5" />

           <div className="space-y-4">
              <div className="flex items-center gap-2">
                 <span className="text-[#3498db]">✨</span>
                 <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Generador Veo AI</label>
              </div>
              <textarea 
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Describe el video que quieres crear (ej: Un amanecer futurista en una ciudad de neon)..."
                className="w-full bg-black border border-white/10 rounded-xl p-3 text-xs text-slate-300 h-32 focus:outline-none focus:border-[#3498db] transition-all"
              />
              <button 
                onClick={handleGenerateVideo}
                disabled={isGenerating}
                className={`w-full py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${isGenerating ? 'bg-[#3498db] animate-pulse text-white' : 'bg-[#3498db]/10 text-[#3498db] hover:bg-[#3498db] hover:text-white border border-[#3498db]/30'}`}
              >
                {isGenerating ? 'Generando Video...' : 'Generar Video IA'}
              </button>
              {/* MANDATORY: Link to billing documentation */}
              <div className="text-center">
                <a 
                  href="https://ai.google.dev/gemini-api/docs/billing" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[8px] font-black text-slate-500 uppercase hover:text-[#3498db] transition-colors"
                >
                  Información sobre Facturación
                </a>
              </div>
           </div>

           <div className="mt-auto p-4 bg-black/40 rounded-xl border border-white/5">
              <span className="text-[8px] font-black text-slate-600 uppercase italic">El video se sincronizará automáticamente con el cursor de la línea de tiempo.</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default VideoStudio;
