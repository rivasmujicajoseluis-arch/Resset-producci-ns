
export type TrackType = 'audio' | 'midi' | 'ai' | 'video';

export interface Note {
  id: string;
  pitch: number; // MIDI pitch 0-127
  startTime: number; // relative to clip start in seconds
  duration: number;
  velocity: number; // 0-127
}

export interface Take {
  id: string;
  timestamp: number;
  name: string;
  notes?: Note[]; 
  audioData?: any; 
}

export interface Clip {
  id: string;
  startTime: number; // in seconds
  duration: number; // in seconds
  name: string;
  color: string;
  notes?: Note[]; 
  takes?: Take[]; 
  activeTakeId?: string;
  offset?: number; 
  sampleRate?: number;
  fadeIn?: number; 
  fadeOut?: number;
  normalized?: boolean;
  reversed?: boolean;
  timeStretch?: number; // 1.0 is original speed
  videoUrl?: string; // Para clips de video
}

export interface Effect {
  id: string;
  name: string;
  type: 'reverb' | 'delay' | 'eq' | 'compressor' | 'distortion' | 'limiter' | 'chorus' | 'autotune' | 'deesser' | 'doubler' | 'saturator' | 'pitchshift' | 'gate' | 'exciter';
  category: 'Dynamics' | 'Pitch' | 'Time' | 'Color' | 'Special';
  enabled: boolean;
  params: Record<string, number | string>;
}

export interface AutomationPoint {
  id: string;
  time: number; // in seconds
  value: number; // 0 to 1
}

export interface AutomationLane {
  id: string;
  parameter: string; 
  points: AutomationPoint[];
  visible: boolean;
  color: string;
}

export interface Track {
  id: string;
  name: string;
  type: TrackType;
  muted: boolean;
  soloed: boolean;
  volume: number; 
  clips: Clip[];
  instrumentId?: string;
  instrumentName?: string;
  inputSource?: string;
  effects: Effect[];
  automationLanes: AutomationLane[];
  pan: number; 
  notes: string;
  armed?: boolean;
}

export interface LoopRegion {
  start: number;
  end: number;
  enabled: boolean;
}

export interface ProjectState {
  bpm: number;
  isPlaying: boolean;
  isRecording: boolean;
  currentTime: number;
  tracks: Track[];
  loopRegion: LoopRegion;
  videoUrl?: string;
}

export interface GeminiMessage {
  role: 'user' | 'model';
  text: string;
}

export interface InstrumentPreset {
  id: string;
  name: string;
  instrumentName: string;
  category: string;
  icon: string;
}
