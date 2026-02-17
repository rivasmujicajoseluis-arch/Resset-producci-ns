
export class AudioEngine {
  private static instance: AudioEngine;
  private ctx: AudioContext | null = null;
  private masterBus: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private isInitialized = false;
  private activeSources: Set<AudioBufferSourceNode> = new Set();

  private constructor() {}

  static getInstance() {
    if (!AudioEngine.instance) AudioEngine.instance = new AudioEngine();
    return AudioEngine.instance;
  }

  init() {
    if (this.isInitialized) return;
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ 
        sampleRate: 44100,
        latencyHint: 'interactive' 
      });
      this.masterBus = this.ctx.createGain();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      
      this.masterBus.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      
      this.masterBus.gain.value = 0.75;
      this.isInitialized = true;
      console.log("resseT Audio Engine: ONLINE");
    } catch (e) {
      console.error("Audio Context Error:", e);
    }
  }

  async resume() {
    if (this.ctx?.state === 'suspended') await this.ctx.resume();
  }

  getFrequencyData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(0);
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  getWaveformData(audioData: any, length: number): number[] {
    if (!audioData) return Array.from({ length }, () => Math.random() * 0.2 + 0.1);
    
    let data: Float32Array;
    if (audioData instanceof Float32Array) {
      data = audioData;
    } else if (Array.isArray(audioData)) {
      data = new Float32Array(audioData);
    } else {
      return Array.from({ length }, () => Math.random() * 0.2 + 0.1);
    }

    if (data.length === 0) return Array.from({ length }, () => Math.random() * 0.2 + 0.1);

    const blockSize = Math.floor(data.length / length);
    const result = [];
    for (let i = 0; i < length; i++) {
      let sum = 0;
      for (let j = 0; j < blockSize; j++) {
        sum += Math.abs(data[i * blockSize + j] || 0);
      }
      result.push(blockSize > 0 ? sum / blockSize : Math.random() * 0.2 + 0.1);
    }
    return result;
  }

  playKick(time: number = 0) {
    if (!this.ctx || !this.masterBus) return;
    const start = time || this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(150, start);
    osc.frequency.exponentialRampToValueAtTime(0.01, start + 0.5);
    gain.gain.setValueAtTime(1, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + 0.5);
    osc.connect(gain);
    gain.connect(this.masterBus);
    osc.start(start);
    osc.stop(start + 0.5);
  }

  playSnare(time: number = 0) {
    if (!this.ctx || !this.masterBus) return;
    const start = time || this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + 0.1);
    noise.connect(gain);
    gain.connect(this.masterBus);
    noise.start(start);
  }

  playHiHat(time: number = 0) {
    if (!this.ctx || !this.masterBus) return;
    const start = time || this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(10000, start);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + 0.05);
    osc.connect(gain);
    gain.connect(this.masterBus);
    osc.start(start);
    osc.stop(start + 0.05);
  }

  playNote(freq: number, time: number, duration: number, type: OscillatorType = 'sine') {
    if (!this.ctx || !this.masterBus) return;
    const start = time || this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.3, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + duration);
    osc.connect(gain);
    gain.connect(this.masterBus);
    osc.start(start);
    osc.stop(start + duration);
  }

  stopAll() {
    if (this.ctx) {
      // Logic for stopping active buffer nodes could be added here
    }
  }
}
