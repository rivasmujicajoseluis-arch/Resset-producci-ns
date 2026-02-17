
import React, { useState, useEffect, useRef } from 'react';
import { ProjectState, Track, TrackType, Clip, InstrumentPreset } from './types';
import Timeline from './components/Timeline';
import GeminiAssistant from './components/GeminiAssistant';
import EffectsRack from './components/EffectsRack';
import AudioEditor from './components/AudioEditor';
import MidiEditor from './components/MidiEditor';
import FileBrowser from './components/FileBrowser';
import ClipInspector from './components/ClipInspector';
import StepSequencer from './components/StepSequencer';
import Mixer from './components/Mixer';
import AutotunePanel from './components/AutotunePanel';
import VideoStudio from './components/VideoStudio';
import AudioVisualizer from './components/AudioVisualizer';
import DownloadPage from './components/DownloadPage';
import PresentationPage from './components/PresentationPage';
import MarketingHub from './components/MarketingHub';
import TutorialOverlay from './components/TutorialOverlay';
import InstrumentExplorer from './components/InstrumentExplorer';
import { AudioEngine } from './services/audioEngine';
import { 
  PlayIcon, 
  StopIcon, 
  RecordIcon, 
  LogoIcon, 
  SparklesIcon, 
  FolderIcon, 
  PlusIcon, 
  MicIcon, 
  MetronomeIcon, 
  LayersIcon 
} from './components/Icons';

const App: React.FC = () => {
  // --- ESTADO GLOBAL DEL PROYECTO ---
  const [project, setProject] = useState<ProjectState>({
    bpm: 120,
    isPlaying: false,
    isRecording: false,
    currentTime: 0,
    tracks: [
      {
        id: 't-1',
        name: 'Vocal Track',
        type: 'audio',
        muted: false,
        soloed: false,
        volume: 0.8,
        pan: 0,
        clips: [],
        effects: [],
        automationLanes: [],
        notes: ''
      }
    ],
    loopRegion: { start: 0, end: 8, enabled: true }
  });

  // --- ESTADOS DE NAVEGACIÓN Y UI ---
  const [view, setView] = useState<'intro' | 'studio' | 'apk' | 'promo'>('intro');
  const [activeSide, setActiveSide] = useState<'none' | 'browser' | 'instruments' | 'ai' | 'effects' | 'inspector'>('none');
  const [activeBottom, setActiveBottom] = useState<'none' | 'mixer' | 'sequencer' | 'autotune' | 'video' | 'audio' | 'midi'>('none');
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [selectedClipInfo, setSelectedClipInfo] = useState<{ trackId: string, clipId: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isMastering, setIsMastering] = useState(false);

  const audio = useRef(AudioEngine.getInstance());
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    audio.current.init();
  }, []);

  const showMsg = (txt: string) => {
    setToast(txt);
    setTimeout(() => setToast(null), 3000);
  };

  const handleTogglePlay = () => {
    if (project.isPlaying) {
      audio.current.stopAll();
    } else {
      audio.current.resume();
      showMsg("Motor de Audio: Activo");
    }
    setProject(p => ({ ...p, isPlaying: !p.isPlaying }));
  };

  useEffect(() => {
    if (project.isPlaying) {
      const interval = 50;
      timerRef.current = window.setInterval(() => {
        setProject(prev => {
          let nextTime = prev.currentTime + (interval / 1000);
          if (prev.loopRegion.enabled && nextTime >= prev.loopRegion.end) {
            nextTime = prev.loopRegion.start;
          }
          return { ...prev, currentTime: nextTime };
        });
      }, interval);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [project.isPlaying]);

  const addTrack = (type: TrackType) => {
    const newTrack: Track = {
      id: `tk-${Math.random().toString(36).substr(2, 5)}`,
      name: `${type === 'audio' ? 'Voz' : 'Sinte'} ${project.tracks.length + 1}`,
      type, muted: false, soloed: false, volume: 0.7, pan: 0, clips: [], effects: [], automationLanes: [], notes: ''
    };
    setProject(p => ({ ...p, tracks: [...p.tracks, newTrack] }));
    setSelectedTrackId(newTrack.id);
    showMsg(`Nueva pista de ${type}`);
  };

  const selectedTrack = project.tracks.find(t => t.id === selectedTrackId);
  const selectedClip = selectedClipInfo ? project.tracks.find(t => t.id === selectedClipInfo.trackId)?.clips.find(c => c.id === selectedClipInfo.clipId) : null;

  if (view === 'intro') return <PresentationPage onClose={() => setView('studio')} />;
  if (view === 'apk') return <DownloadPage onBack={() => setView('studio')} />;
  if (view === 'promo') return <MarketingHub onClose={() => setView('studio')} />;

  return (
    <div className="flex flex-col h-[100dvh] bg-[#090a0c] text-white overflow-hidden select-none">
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[6000] bg-[#ff8a00] text-black px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest shadow-2xl border-2 border-black/10">
          {toast}
        </div>
      )}

      {/* Header Studio */}
      <header className="h-16 bg-[#1c1f24] border-b border-black flex items-center px-6 gap-6 shrink-0 shadow-2xl z-[120]">
        <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setView('intro')}>
          <LogoIcon />
          <div className="hidden sm:block">
            <h1 className="text-xs font-black tracking-widest uppercase">resseT <span className="text-[#ff8a00]">Studio</span></h1>
            <p className="text-[7px] font-black text-slate-500 uppercase tracking-[0.4em]">Neural Workstation Pro</p>
          </div>
        </div>

        {/* Display Central */}
        <div className="flex items-center gap-6 bg-black/60 px-6 py-2 rounded-2xl border border-white/5 shadow-inner">
           <div className="flex flex-col items-center">
             <span className="text-[6px] font-black text-slate-500 uppercase mb-0.5">Project Time</span>
             <span className="text-xl font-digital text-[#ff8a00] min-w-[80px] text-center">
               {Math.floor(project.currentTime / 60).toString().padStart(2, '0')}:
               {Math.floor(project.currentTime % 60).toString().padStart(2, '0')}
             </span>
           </div>
           <div className="w-px h-8 bg-white/5" />
           <div className="flex flex-col items-center">
             <span className="text-[6px] font-black text-slate-500 uppercase mb-0.5">BPM</span>
             <span className="text-xl font-digital text-white">{project.bpm}</span>
           </div>
        </div>

        {/* Transporte */}
        <div className="flex items-center gap-2 bg-black/20 p-1.5 rounded-2xl border border-white/5">
          <button onClick={handleTogglePlay} className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all shadow-lg active:scale-90 ${project.isPlaying ? 'bg-[#ff8a00] text-black' : 'bg-[#2c313a] text-slate-400 hover:text-white'}`}>
            {project.isPlaying ? <StopIcon /> : <PlayIcon />}
          </button>
          <button className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#2c313a] text-red-500 hover:bg-red-600 hover:text-white transition-all shadow-lg active:scale-90">
            <RecordIcon />
          </button>
        </div>

        <div className="hidden xl:block flex-1 max-w-[200px]">
           <AudioVisualizer />
        </div>

        {/* Menú Superior Derecho - BOTÓN APK DESTACADO */}
        <div className="ml-auto flex items-center gap-3">
          <button onClick={() => setView('promo')} className="hidden lg:flex bg-[#3498db]/10 hover:bg-[#3498db] text-[#3498db] hover:text-white px-6 h-11 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border border-[#3498db]/20">
            Marketing
          </button>
          <button 
            onClick={() => setView('apk')} 
            className="bg-[#ff8a00] hover:bg-white text-black px-8 h-11 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-[0_0_30px_rgba(255,138,0,0.4)] active:scale-95 border-b-4 border-black/20"
          >
            Obtener APK
          </button>
          <div className="w-px h-8 bg-white/5" />
          {[
            {id: 'browser', icon: <FolderIcon />},
            {id: 'instruments', icon: <LayersIcon />},
            {id: 'ai', icon: <SparklesIcon />}
          ].map(item => (
            <button 
              key={item.id} 
              onClick={() => setActiveSide(activeSide === item.id ? 'none' : (item.id as any))} 
              className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all shadow-lg active:scale-90 ${activeSide === item.id ? 'bg-[#ff8a00] text-black' : 'bg-[#2c313a] text-slate-400 hover:text-white'}`}
            >
              {item.icon}
            </button>
          ))}
        </div>
      </header>

      {/* Espacio de Trabajo Central */}
      <main className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 flex flex-col overflow-hidden">
          <Timeline 
            tracks={project.tracks} 
            currentTime={project.currentTime} 
            bpm={project.bpm} 
            loopRegion={project.loopRegion}
            selectedTrackId={selectedTrackId}
            onSelectTrack={setSelectedTrackId}
            onUpdateLoopRegion={(r) => setProject(p => ({...p, loopRegion: r}))}
            onSelectClip={(tid, cid) => { setSelectedClipInfo({trackId: tid, clipId: cid}); setActiveSide('inspector'); }} 
            onUpdateTrack={(id, upd) => setProject(p => ({...p, tracks: p.tracks.map(t => t.id === id ? {...t, ...upd} : t)}))}
            onDeleteTrack={(id) => setProject(p => ({...p, tracks: p.tracks.filter(t => t.id !== id)}))}
            onUpdateClip={(tid, cid, upd) => setProject(p => ({...p, tracks: p.tracks.map(t => t.id === tid ? {...t, clips: t.clips.map(c => c.id === cid ? {...c, ...upd} : c)} : t)}))}
            onDeleteClip={(tid, cid) => setProject(p => ({...p, tracks: p.tracks.map(t => t.id === tid ? {...t, clips: t.clips.filter(c => c.id !== cid)} : t)}))}
            onDuplicateTrack={(id) => {
              const original = project.tracks.find(t => t.id === id);
              if (original) {
                const copy = {...original, id: `tk-copy-${Math.random()}`, name: `${original.name} (Copy)`};
                setProject(p => ({...p, tracks: [...p.tracks, copy]}));
              }
            }}
            onClearTrack={(id) => setProject(p => ({...p, tracks: p.tracks.map(t => t.id === id ? {...t, clips: []} : t)}))}
            onMergeClips={() => {}}
            onQuickTune={() => {}}
            onInsertClip={(tid, time) => {
              const newClip: Clip = { id: Math.random().toString(), startTime: time, duration: 4, name: 'Clip', color: '#ff8a00' };
              setProject(p => ({...p, tracks: p.tracks.map(t => t.id === tid ? {...t, clips: [...t.clips, newClip]} : t)}));
            }}
            onEditAudioClip={() => setActiveBottom('audio')}
            onEditMidiClip={() => setActiveBottom('midi')}
            onCopyClip={() => showMsg("Clip Copiado")}
            onPasteClip={(tid, time) => showMsg("Clip Pegado")}
          />

          {/* Sub-Paneles Inferiores */}
          <div className="bg-[#16191e] h-12 border-t border-black flex items-center px-6 gap-3 shrink-0 shadow-inner overflow-x-auto no-scrollbar">
            {[
              {id: 'mixer', label: 'Consola'},
              {id: 'sequencer', label: 'Drums 808'},
              {id: 'autotune', label: 'Neural Tune'},
              {id: 'video', label: 'Video Studio'}
            ].map(item => (
              <button 
                key={item.id} 
                onClick={() => setActiveBottom(activeBottom === item.id ? 'none' : (item.id as any))}
                className={`px-5 h-8 rounded-xl transition-all font-black text-[9px] uppercase tracking-widest shrink-0 border border-transparent ${activeBottom === item.id ? 'bg-[#ff8a00] text-black shadow-lg' : 'bg-black/40 text-slate-500 hover:text-white'}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {activeBottom !== 'none' && (
            <div className="h-[55%] bg-[#0c0d0f] border-t-2 border-black relative z-[150] animate-in slide-in-from-bottom duration-500 shadow-[0_-20px_80px_rgba(0,0,0,0.8)]">
               <button onClick={() => setActiveBottom('none')} className="absolute top-6 right-8 w-11 h-11 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-500 transition-all z-[160] border border-white/5 active:scale-90">✕</button>
               {activeBottom === 'mixer' && <Mixer tracks={project.tracks} onUpdateTrack={(tid, upd) => setProject(p => ({...p, tracks: p.tracks.map(t => t.id === tid ? {...t, ...upd} : t)}))} onClose={() => setActiveBottom('none')} />}
               {activeBottom === 'sequencer' && <StepSequencer bpm={project.bpm} onClose={() => setActiveBottom('none')} />}
               {activeBottom === 'autotune' && <AutotunePanel onClose={() => setActiveBottom('none')} />}
               {activeBottom === 'video' && <VideoStudio currentTime={project.currentTime} isPlaying={project.isPlaying} onClose={() => setActiveBottom('none')} />}
               {activeBottom === 'audio' && selectedClip && (
                 <AudioEditor clip={selectedClip} onUpdateClip={() => {}} onClose={() => setActiveBottom('none')} bpm={project.bpm} currentTime={project.currentTime} isPlaying={project.isPlaying} onTogglePlay={handleTogglePlay} onSeek={(t) => setProject(p => ({...p, currentTime: t}))} />
               )}
               {activeBottom === 'midi' && selectedClip && (
                 <MidiEditor clip={selectedClip} onUpdateNotes={() => {}} onClose={() => setActiveBottom('none')} bpm={project.bpm} />
               )}
            </div>
          )}
        </div>

        {/* Paneles Laterales */}
        {activeSide !== 'none' && (
          <div className="w-80 h-full bg-[#16191e] border-l border-black shadow-[-20px_0_60px_rgba(0,0,0,0.8)] z-[140] relative animate-in slide-in-from-right duration-400">
             {activeSide === 'browser' && <FileBrowser onAddSample={() => showMsg("Sample Añadido")} onClose={() => setActiveSide('none')} />}
             {activeSide === 'ai' && <GeminiAssistant />}
             {activeSide === 'instruments' && <InstrumentExplorer customPresets={[]} onLoadInstrument={(i) => { showMsg(`Cargado: ${i.name}`); setActiveSide('none'); }} onClose={() => setActiveSide('none')} onDeletePreset={() => {}} />}
             {activeSide === 'effects' && selectedTrack && (
               <EffectsRack selectedTrack={selectedTrack} onUpdateEffect={() => {}} onAddEffect={() => {}} onRemoveEffect={() => {}} onClose={() => setActiveSide('none')} />
             )}
             {activeSide === 'inspector' && selectedClip && selectedTrackId && (
               <ClipInspector clip={selectedClip} trackId={selectedTrackId} onUpdateClip={(tid, cid, upd) => {}} onClose={() => setActiveSide('none')} />
             )}
          </div>
        )}

        {/* Botón Flotante Mobile-First */}
        <div className="absolute left-10 bottom-24 z-[130] flex flex-col gap-4">
           <button onClick={() => addTrack('audio')} className="w-20 h-20 rounded-[2.5rem] bg-[#ff8a00] text-black shadow-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-all shadow-[#ff8a00]/30 animate-accent">
             <PlusIcon />
           </button>
        </div>
      </main>

      {/* Barra de Estado */}
      <footer className="h-6 bg-[#090a0c] border-t border-black flex items-center px-6 justify-between text-[8px] font-bold text-slate-700 uppercase tracking-widest shrink-0">
         <div className="flex items-center gap-4">
           <span>resseT Pro v5.2.0 • Studio Engine Stable</span>
           <span className="text-green-900">• Latency: 4.8ms</span>
         </div>
         <div className="flex items-center gap-4">
           <span>CPU: 12%</span>
           <span>PWA Status: Ready for APK</span>
         </div>
      </footer>

      <style>{`
        .font-digital { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        @keyframes pulse-accent {
            0%, 100% { box-shadow: 0 0 20px rgba(255, 138, 0, 0.1); }
            50% { box-shadow: 0 0 50px rgba(255, 138, 0, 0.4); transform: scale(1.02); }
        }
        .animate-accent { animation: pulse-accent 3s infinite ease-in-out; }
      `}</style>
    </div>
  );
};

export default App;
