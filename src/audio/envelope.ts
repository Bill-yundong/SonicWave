export interface EnvelopeConfig {
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

export class EnvelopeGenerator {
  private ctx: AudioContext;
  private _config: EnvelopeConfig;
  private currentGain: number = 0;
  private isTriggered: boolean = false;
  
  constructor(ctx: AudioContext, initialConfig?: Partial<EnvelopeConfig>) {
    this.ctx = ctx;
    this._config = {
      attack: initialConfig?.attack ?? 0.01,
      decay: initialConfig?.decay ?? 0.1,
      sustain: initialConfig?.sustain ?? 0.7,
      release: initialConfig?.release ?? 0.5
    };
  }
  
  get config(): EnvelopeConfig {
    return { ...this._config };
  }
  
  get currentValue(): number {
    return this.currentGain;
  }
  
  setAttack(value: number): void {
    this._config.attack = Math.max(0.001, value);
  }
  
  setDecay(value: number): void {
    this._config.decay = Math.max(0.001, value);
  }
  
  setSustain(value: number): void {
    this._config.sustain = Math.max(0, Math.min(1, value));
  }
  
  setRelease(value: number): void {
    this._config.release = Math.max(0.001, value);
  }
  
  applyToGain(gainNode: GainNode, velocity: number = 1): void {
    const now = this.ctx.currentTime;
    const { attack, decay, sustain } = this._config;
    
    gainNode.gain.cancelScheduledValues(now);
    
    if (!this.isTriggered) {
      this.isTriggered = true;
      gainNode.gain.setValueAtTime(0, now);
      
      gainNode.gain.linearRampToValueAtTime(
        velocity,
        now + attack
      );
      
      gainNode.gain.linearRampToValueAtTime(
        velocity * sustain,
        now + attack + decay
      );
      
      this.currentGain = velocity * sustain;
    }
  }
  
  releaseGain(gainNode: GainNode): void {
    if (!this.isTriggered) return;
    
    const now = this.ctx.currentTime;
    const { release } = this._config;
    
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(this.currentGain, now);
    gainNode.gain.linearRampToValueAtTime(0, now + release);
    
    this.isTriggered = false;
    this.currentGain = 0;
  }
  
  trigger(gainNode: GainNode, duration: number, velocity: number = 1): void {
    const now = this.ctx.currentTime;
    const { attack, decay, sustain, release } = this._config;
    
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(0, now);
    
    gainNode.gain.linearRampToValueAtTime(
      velocity,
      now + attack
    );
    
    gainNode.gain.linearRampToValueAtTime(
      velocity * sustain,
      now + attack + decay
    );
    
    const sustainEnd = now + attack + decay + duration;
    gainNode.gain.linearRampToValueAtTime(
      velocity * sustain,
      sustainEnd
    );
    
    gainNode.gain.linearRampToValueAtTime(
      0,
      sustainEnd + release
    );
    
    this.isTriggered = true;
    setTimeout(() => {
      this.isTriggered = false;
    }, (attack + decay + duration + release) * 1000);
  }
  
  getEnvelopePoints(totalDuration: number): { time: number; value: number }[] {
    const { attack, decay, sustain, release } = this._config;
    const totalADSR = attack + decay + release;
    
    const scaleFactor = totalDuration / (totalADSR + 0.5);
    
    return [
      { time: 0, value: 0 },
      { time: attack * scaleFactor, value: 1 },
      { time: (attack + decay) * scaleFactor, value: sustain },
      { time: totalDuration - release * scaleFactor, value: sustain },
      { time: totalDuration, value: 0 }
    ];
  }
}
