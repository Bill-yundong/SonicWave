import { Oscillator, OscillatorConfig } from './oscillator';
import { EnvelopeGenerator, EnvelopeConfig } from './envelope';

let audioContext: AudioContext | null = null;

export async function initAudioContext(): Promise<AudioContext> {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  
  if (audioContext.state === 'suspended') {
    await audioContext.resume();
  }
  
  return audioContext;
}

export interface PresetData {
  id: string;
  name: string;
  oscillators: OscillatorConfig[];
  envelope: EnvelopeConfig;
  createdAt: Date;
}

export class AudioEngine {
  private ctx: AudioContext;
  private oscillators: Oscillator[] = [];
  private envelopeGen: EnvelopeGenerator;
  private masterGain: GainNode;
  private analyser: AnalyserNode;
  
  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    this.masterGain = ctx.createGain();
    this.analyser = ctx.createAnalyser();
    this.envelopeGen = new EnvelopeGenerator(ctx);
    
    this.analyser.fftSize = 2048;
    this.masterGain.gain.value = 0.7;
    
    this.masterGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);
    
    this.initializeDefaultOscillators();
  }
  
  get context(): AudioContext {
    return this.ctx;
  }
  
  get analyserNode(): AnalyserNode {
    return this.analyser;
  }
  
  get masterGainNode(): GainNode {
    return this.masterGain;
  }
  
  private initializeDefaultOscillators(): void {
    const osc1 = new Oscillator(this.ctx, {
      type: 'sawtooth',
      frequency: 440,
      gain: 0.4,
      isActive: false
    });
    
    const osc2 = new Oscillator(this.ctx, {
      type: 'square',
      frequency: 220,
      detune: 5,
      gain: 0.3,
      isActive: false
    });
    
    this.oscillators.push(osc1, osc2);
    this.connectOscillators();
  }
  
  private connectOscillators(): void {
    this.oscillators.forEach(osc => {
      osc.node.connect(this.masterGain);
    });
  }
  
  getOscillators(): Oscillator[] {
    return [...this.oscillators];
  }
  
  getOscillatorConfig(): OscillatorConfig[] {
    return this.oscillators.map(osc => osc.config);
  }
  
  getEnvelopeConfig(): EnvelopeConfig {
    return this.envelopeGen.config;
  }
  
  addOscillator(config?: Partial<OscillatorConfig>): Oscillator {
    const osc = new Oscillator(this.ctx, config);
    this.oscillators.push(osc);
    osc.node.connect(this.masterGain);
    return osc;
  }
  
  removeOscillator(id: string): boolean {
    const index = this.oscillators.findIndex(osc => osc.config.id === id);
    if (index === -1) return false;
    
    const osc = this.oscillators[index];
    osc.stop();
    osc.dispose();
    this.oscillators.splice(index, 1);
    return true;
  }
  
  setMasterGain(gain: number): void {
    const clampedGain = Math.max(0, Math.min(1, gain));
    this.masterGain.gain.setValueAtTime(clampedGain, this.ctx.currentTime);
  }
  
  getMasterGain(): number {
    return this.masterGain.gain.value;
  }
  
  playNote(frequency: number, duration: number, velocity: number = 1): void {
    const activeOscillators = this.oscillators.filter(osc => osc.config.isActive);
    
    if (activeOscillators.length === 0) {
      this.oscillators[0]?.start();
      activeOscillators.push(this.oscillators[0]);
    }
    
    const now = this.ctx.currentTime;
    const envelope = this.envelopeGen.config;
    
    const noteGain = this.ctx.createGain();
    noteGain.connect(this.masterGain);
    
    const osc = this.ctx.createOscillator();
    osc.type = activeOscillators[0]?.config.type || 'sawtooth';
    osc.frequency.setValueAtTime(frequency, now);
    osc.connect(noteGain);
    
    noteGain.gain.setValueAtTime(0, now);
    noteGain.gain.linearRampToValueAtTime(velocity * 0.5, now + envelope.attack);
    noteGain.gain.linearRampToValueAtTime(
      velocity * 0.5 * envelope.sustain,
      now + envelope.attack + envelope.decay
    );
    noteGain.gain.setValueAtTime(
      velocity * 0.5 * envelope.sustain,
      now + duration
    );
    noteGain.gain.linearRampToValueAtTime(0, now + duration + envelope.release);
    
    osc.start(now);
    osc.stop(now + duration + envelope.release);
    
    setTimeout(() => {
      osc.disconnect();
      noteGain.disconnect();
    }, (duration + envelope.release + 0.1) * 1000);
  }
  
  triggerEnvelope(velocity: number = 1): void {
    this.envelopeGen.applyToGain(this.masterGain, velocity);
  }
  
  releaseEnvelope(): void {
    this.envelopeGen.releaseGain(this.masterGain);
  }
  
  setEnvelopeAttack(value: number): void {
    this.envelopeGen.setAttack(value);
  }
  
  setEnvelopeDecay(value: number): void {
    this.envelopeGen.setDecay(value);
  }
  
  setEnvelopeSustain(value: number): void {
    this.envelopeGen.setSustain(value);
  }
  
  setEnvelopeRelease(value: number): void {
    this.envelopeGen.setRelease(value);
  }
  
  getFrequencyData(): Uint8Array {
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }
  
  getTimeDomainData(): Uint8Array {
    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteTimeDomainData(dataArray);
    return dataArray;
  }
  
  loadPreset(preset: PresetData): void {
    this.oscillators.forEach(osc => {
      osc.stop();
      osc.dispose();
    });
    this.oscillators = [];
    
    preset.oscillators.forEach(config => {
      const osc = new Oscillator(this.ctx, config);
      this.oscillators.push(osc);
      osc.node.connect(this.masterGain);
    });
    
    const env = preset.envelope;
    this.envelopeGen.setAttack(env.attack);
    this.envelopeGen.setDecay(env.decay);
    this.envelopeGen.setSustain(env.sustain);
    this.envelopeGen.setRelease(env.release);
  }
  
  dispose(): void {
    this.oscillators.forEach(osc => {
      osc.stop();
      osc.dispose();
    });
    
    this.masterGain.disconnect();
    this.analyser.disconnect();
    
    if (this.ctx.state === 'running') {
      this.ctx.close();
    }
  }
}
