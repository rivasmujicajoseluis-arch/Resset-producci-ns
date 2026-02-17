
import React, { useState } from 'react';
/* Added missing PlayIcon import */
import { GoogleIcon, InstagramIcon, SpotifyIcon, LogoIcon, SparklesIcon, WaveformIcon, PlayIcon } from './Icons';

interface MarketingHubProps {
  onClose: () => void;
}

const MarketingHub: React.FC<MarketingHubProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'distribution' | 'ads' | 'social'>('distribution');

  return (
    <div className="fixed inset-0 z-[4500] bg-[#08090a] text-slate-300 font-sans flex flex-col animate-in fade-in zoom-in-95 duration-500 overflow-hidden">
      {/* Sidebar de navegación interna */}
      <div className="flex h-full">
        <aside className="w-20 sm:w-64 bg-[#121418] border-r border-white/5 flex flex-col">
          <div className="p-8 mb-8">
            <LogoIcon />
          </div>
          <nav className="flex-1 space-y-2 px-4">
            {[
              { id: 'distribution', label: 'Distribución', icon: <SpotifyIcon /> },
              { id: 'ads', label: 'Google Ads', icon: <GoogleIcon /> },
              { id: 'social', label: 'Social Manager', icon: <InstagramIcon /> }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all ${
                  activeTab === item.id ? 'bg-[#ff8a00] text-black shadow-lg shadow-[#ff8a00]/20 font-black italic' : 'text-slate-500 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="shrink-0">{item.icon}</div>
                <span className="hidden sm:block text-[10px] uppercase tracking-widest">{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="p-6">
            <button onClick={onClose} className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500 transition-all">
              Cerrar Hub
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-10 custom-scrollbar relative">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#ff8a00]/5 rounded-full blur-[120px] pointer-events-none" />
          
          <header className="mb-12">
            <h2 className="text-5xl font-black text-white italic tracking-tighter uppercase leading-none mb-2">
              MARKETING <br /> <span className="text-[#ff8a00]">COMMAND CENTER</span>
            </h2>
            <p className="text-slate-500 font-bold uppercase text-[9px] tracking-[0.4em]">Gestión Global de resseTmusicApp Pro</p>
          </header>

          {activeTab === 'distribution' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-4 duration-500">
              <div className="bg-[#121418] rounded-[2.5rem] p-10 border border-white/5">
                <h3 className="text-xl font-black text-white italic mb-8 uppercase tracking-tighter">DISTRIBUCIÓN EN TIEMPO REAL</h3>
                <div className="space-y-4">
                  {[
                    { name: 'Spotify For Artists', status: 'Sincronizado', color: '#1DB954' },
                    { name: 'Apple Music Studio', status: 'Pendiente', color: '#FC3C44' },
                    { name: 'TikTok Sounds', status: 'Activo', color: '#00F2EA' },
                    { name: 'YouTube Content ID', status: 'Monitoreando', color: '#FF0000' }
                  ].map(plat => (
                    <div key={plat.name} className="flex items-center justify-between p-4 bg-black/40 rounded-2xl border border-white/5 group hover:border-white/10 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: plat.color }} />
                        <span className="text-[11px] font-black text-white uppercase tracking-tight">{plat.name}</span>
                      </div>
                      <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{plat.status}</span>
                    </div>
                  ))}
                </div>
                <button className="w-full mt-10 py-4 bg-[#ff8a00] text-black text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl hover:bg-white transition-all">
                  Subir Nueva Referencia a Stores
                </button>
              </div>

              <div className="bg-[#121418] rounded-[2.5rem] p-10 border border-white/5 flex flex-col items-center justify-center text-center gap-6">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-[#ff8a00] animate-bounce">
                  <WaveformIcon />
                </div>
                <h4 className="text-2xl font-black text-white italic uppercase tracking-tighter">ALCANCE GLOBAL</h4>
                <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-xs">
                  Tu música aparece automáticamente en todas las plataformas digitales. resseT gestiona los derechos y las regalías por ti.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'ads' && (
            <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
              <div className="bg-[#121418] rounded-[2.5rem] p-10 border border-white/5">
                <h3 className="text-xl font-black text-white italic mb-10 uppercase tracking-tighter">GOOGLE ADS PREVIEW</h3>
                <div className="max-w-xl bg-white rounded-2xl p-6 shadow-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 bg-slate-200 rounded-full" />
                    <span className="text-[10px] text-slate-500">Anuncio • ressetmusic.app/download</span>
                  </div>
                  <h4 className="text-xl text-[#1a0dab] hover:underline cursor-pointer font-medium mb-1">
                    resseTmusicApp Pro - Studio Music DAW
                  </h4>
                  <p className="text-[13px] text-[#4d5156] leading-relaxed">
                    Grabación multipista, mastering por IA y neural autotune en una sola APK optimizada. El futuro de la producción móvil ya está aquí. Descarga ahora.
                  </p>
                </div>
                <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="p-6 bg-black/40 rounded-2xl border border-white/5">
                    <span className="text-[8px] font-black text-slate-500 uppercase block mb-1">Impresiones Estimadas</span>
                    <span className="text-3xl font-black text-white italic tracking-tighter">1.2M +</span>
                  </div>
                  <div className="p-6 bg-black/40 rounded-2xl border border-white/5">
                    <span className="text-[8px] font-black text-slate-500 uppercase block mb-1">CTR Proyectado</span>
                    <span className="text-3xl font-black text-[#ff8a00] italic tracking-tighter">12.4%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
              {['Instagram', 'Twitter (X)', 'Facebook', 'TikTok', 'YouTube', 'Twitch'].map(social => (
                <div key={social} className="bg-[#121418] p-8 rounded-[2rem] border border-white/5 hover:border-[#ff8a00]/30 transition-all group">
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center text-slate-400 group-hover:text-white transition-colors">
                      {social === 'Instagram' ? <InstagramIcon /> : social === 'YouTube' ? <PlayIcon /> : <SparklesIcon />}
                    </div>
                    <span className="text-[8px] font-black text-[#ff8a00] bg-[#ff8a00]/10 px-3 py-1 rounded-full uppercase">Conectado</span>
                  </div>
                  <h4 className="text-lg font-black text-white italic uppercase tracking-tighter mb-1">{social}</h4>
                  <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-6">@resseTmusicApp_Official</p>
                  <button className="w-full py-3 bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-white hover:text-black transition-all">
                    Ver Feed
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default MarketingHub;
