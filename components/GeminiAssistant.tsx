
import React, { useState, useRef, useEffect } from 'react';
import { GeminiProducerService } from '../services/geminiService';
import { GeminiMessage } from '../types';
import { SparklesIcon } from './Icons';

const GENRES = ['Lo-fi', 'Techno', 'Synthwave', 'Trap', 'Orquestal'];

const GeminiAssistant: React.FC = () => {
  const [messages, setMessages] = useState<GeminiMessage[]>([
    { role: 'model', text: 'Asistente de Estudio en línea. ¿Cómo puedo ayudarte con tu proyecto hoy?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const producer = useRef(new GeminiProducerService());

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const text = input;
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput('');
    setIsLoading(true);
    const advice = await producer.current.getAdvice(text, messages);
    setMessages(prev => [...prev, { role: 'model', text: advice }]);
    setIsLoading(false);
  };

  return (
    <div className="w-80 bg-[#1a1a1a] border-l border-[#333] flex flex-col h-full shadow-2xl">
      <div className="p-4 border-b border-[#333] bg-[#252525] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-[#ff7a00] animate-pulse"><SparklesIcon /></div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-300">Asistente de Producción</span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] p-3 rounded-lg text-xs leading-relaxed shadow-sm ${
              msg.role === 'user' ? 'bg-[#ff7a00] text-black font-bold' : 'bg-[#252525] text-slate-300 border border-[#333]'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-1 p-2">
            <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce" />
            <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]" />
            <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]" />
          </div>
        )}
      </div>

      <div className="p-4 bg-[#252525]">
        <div className="flex gap-2">
          <input
            type="text" value={input} 
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Preguntar al Productor IA..."
            className="flex-1 bg-[#121212] border border-[#333] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#ff7a00] transition-colors"
          />
          <button onClick={handleSend} className="bg-[#333] hover:bg-[#444] p-2 rounded text-white transition-all"><SparklesIcon /></button>
        </div>
      </div>
    </div>
  );
};

export default GeminiAssistant;
