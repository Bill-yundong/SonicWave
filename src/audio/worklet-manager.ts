export interface DelayParams {
  time: number;
  feedback: number;
  mix: number;
}

export interface DistortionParams {
  enabled: boolean;
  amount: number;
}

export class AudioWorkletManager {
  private ctx: AudioContext;
  private workletNode: AudioWorkletNode | null = null;
  private isLoaded: boolean = false;
  private gainParam: AudioParam | null = null;
  private cutoffParam: AudioParam | null = null;
  private resonanceParam: AudioParam | null = null;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
  }

  get node(): AudioNode | null {
    return this.workletNode;
  }

  get loaded(): boolean {
    return this.isLoaded;
  }

  async init(): Promise<void> {
    if (this.isLoaded) return;

    try {
      await this.ctx.audioWorklet.addModule('/worklets/custom-processor.js');
      
      this.workletNode = new AudioWorkletNode(
        this.ctx,
        'custom-audio-processor',
        {
          numberOfInputs: 1,
          numberOfOutputs: 1,
          outputChannelCount: [2]
        }
      );

      this.gainParam = this.workletNode.parameters.get('gain') || null;
      this.cutoffParam = this.workletNode.parameters.get('cutoff') || null;
      this.resonanceParam = this.workletNode.parameters.get('resonance') || null;

      this.workletNode.port.onmessage = this.handleMessage.bind(this);

      this.isLoaded = true;
      console.log('AudioWorklet 加载成功');
    } catch (error) {
      console.error('AudioWorklet 加载失败:', error);
      throw error;
    }
  }

  private handleMessage(event: MessageEvent): void {
    const { type, timestamp } = event.data;
    
    switch (type) {
      case 'PONG':
        console.log('收到 PONG, 时间戳:', timestamp);
        break;
    }
  }

  ping(): void {
    if (!this.workletNode) return;
    this.workletNode.port.postMessage({
      type: 'PING',
      data: {}
    });
  }

  setGain(value: number): void {
    if (!this.gainParam) return;
    const clampedValue = Math.max(0, Math.min(2, value));
    this.gainParam.setValueAtTime(clampedValue, this.ctx.currentTime);
  }

  setCutoff(frequency: number): void {
    if (!this.cutoffParam) return;
    const clampedFreq = Math.max(20, Math.min(20000, frequency));
    this.cutoffParam.setValueAtTime(clampedFreq, this.ctx.currentTime);
  }

  setResonance(value: number): void {
    if (!this.resonanceParam) return;
    const clampedValue = Math.max(0, Math.min(1, value));
    this.resonanceParam.setValueAtTime(clampedValue, this.ctx.currentTime);
  }

  setDelay(params: Partial<DelayParams>): void {
    if (!this.workletNode) return;
    
    this.workletNode.port.postMessage({
      type: 'SET_DELAY',
      data: {
        time: params.time,
        feedback: params.feedback,
        mix: params.mix
      }
    });
  }

  setDistortion(params: Partial<DistortionParams>): void {
    if (!this.workletNode) return;
    
    this.workletNode.port.postMessage({
      type: 'SET_DISTORTION',
      data: {
        enabled: params.enabled,
        amount: params.amount
      }
    });
  }

  connect(source: AudioNode, destination: AudioNode): void {
    if (!this.workletNode) return;
    
    source.connect(this.workletNode);
    this.workletNode.connect(destination);
  }

  disconnect(): void {
    if (!this.workletNode) return;
    this.workletNode.disconnect();
  }

  dispose(): void {
    if (this.workletNode) {
      this.workletNode.disconnect();
      this.workletNode.port.close();
      this.workletNode = null;
    }
    this.isLoaded = false;
    this.gainParam = null;
    this.cutoffParam = null;
    this.resonanceParam = null;
  }
}
