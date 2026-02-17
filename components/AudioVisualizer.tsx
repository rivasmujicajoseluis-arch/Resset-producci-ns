
import React, { useEffect, useRef } from 'react';
import { AudioEngine } from '../services/audioEngine';

const AudioVisualizer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audio = AudioEngine.getInstance();
  const requestRef = useRef<number>();

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const data = audio.getFrequencyData();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = (canvas.width / data.length) * 2.5;
    let x = 0;

    for (let i = 0; i < data.length; i++) {
      const barHeight = (data[i] / 255) * canvas.height;
      
      // Degradado neon
      const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
      gradient.addColorStop(0, '#ff9d00');
      gradient.addColorStop(1, '#ff4d4d');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

      x += barWidth + 1;
    }
    requestRef.current = requestAnimationFrame(draw);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(requestRef.current!);
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      width={200} 
      height={40} 
      className="bg-black/40 rounded border border-white/5 opacity-80"
    />
  );
};

export default AudioVisualizer;
