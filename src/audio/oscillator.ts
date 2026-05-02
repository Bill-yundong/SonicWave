export type OscillatorType = 'sine' | 'square' | 'sawtooth' | 'triangle';

export interface OscillatorConfig {
  id: string;
  type: OscillatorType;
  frequency: number;
  detune: number;
  gain: number;
  isActive: boolean;
}

export class Oscillator {
  private ctx: AudioContext;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode;
  private _config: OscillatorConfig;
  
  constructor(ctx: AudioContext, initialConfig?: Partial<OscillatorConfig>) {
    this.ctx = ctx;
    this.gainNode = ctx.createGain();
    this._config = {
      id: initialConfig?.id || crypto.randomUUID(),
      type: initialConfig?.type || 'sine',
      frequency: initialConfig?.frequency || 440,
      detune: initialConfig?.detune || 0,
      gain: initialConfig?.gain ?? 0.5,
      isActive: initialConfig?.isActive ?? false
    };
    
    this.gainNode.gain.value = this._config.isActive ? this._config.gain : 0;
  }
  
  get config(): OscillatorConfig {
    return { ...this._config };
  }
  
  get node(): AudioNode {
    return this.gainNode;
  }
  
  private createOscillator(): OscillatorNode {
    const osc = this.ctx.createOscillator();
    osc.type = this._config.type;
    osc.frequency.value = this._config.frequency;
    osc.detune.value = this._config.detune;
    osc.connect(this.gainNode);
    osc.start();
    return osc;
  }
  
  start(): void {
    if (this._config.isActive) return;
    
    this._config.isActive = true;
    this.oscillator = this.createOscillator();
    
    // 平滑淡入
    this.gainNode.gain.setValueAtTime(0, this.ctx.currentTime);
    this.gainNode.gain.linearRampToValueAtTime(
      this._config.gain,
      this.ctx.currentTime + 0.01
    );
  }
  
  stop(): void {
    if (!this._config.isActive) return;
    
    this._config.isActive = false;
    
    const originalGain = this._config.gain;
    
    this.gainNode.gain.setValueAtTime(originalGain, this.ctx.currentTime);
    this.gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.01);
    
    setTimeout(() => {
      if (this.oscillator) {
        try {
          this.oscillator.stop();
        } catch (e) {
          // 振荡器可能已经停止
        }
        this.oscillator.disconnect();
        this.oscillator = null;
      }
    }, 15);
  }
  
  setType(type: OscillatorType): void {
    this._config.type = type;
    if (this.oscillator) {
      this.oscillator.type = type;
    }
  }
  
  setFrequency(frequency: number): void {
    const clampedFreq = Math.max(20, Math.min(20000, frequency));
    this._config.frequency = clampedFreq;
    if (this.oscillator) {
      this.oscillator.frequency.setValueAtTime(clampedFreq, this.ctx.currentTime);
    }
  }
  
  setDetune(detune: number): void {
    this._config.detune = detune;
    if (this.oscillator) {
      this.oscillator.detune.setValueAtTime(detune, this.ctx.currentTime);
    }
  }
  
  setGain(gain: number): void {
    const clampedGain = Math.max(0, Math.min(1, gain));
    this._config.gain = clampedGain;
    if (this._config.isActive) {
      this.gainNode.gain.setValueAtTime(clampedGain, this.ctx.currentTime);
    }
  }
  
  playNote(frequency: number, duration: number): void {
    const wasActive = this._config.isActive;
    const originalFreq = this._config.frequency;
    const originalGain = this._config.gain;
    
    this._config.frequency = frequency;
    this._config.gain = Math.min(originalGain * 1.2, 1);
    
    if (!wasActive) {
      this.start();
    }
    
    this.setFrequency(frequency);
    
    setTimeout(() => {
      if (wasActive) {
        this.setFrequency(originalFreq);
        this._config.frequency = originalFreq;
        this._config.gain = originalGain;
      } else {
        this.stop();
        this._config.frequency = originalFreq;
        this._config.gain = originalGain;
      }
    }, duration);
  }
  
  dispose(): void {
    if (this.oscillator) {
      this.oscillator.stop();
      this.oscillator.disconnect();
    }
    this.gainNode.disconnect();
    this._config.isActive = false;
  }
}
