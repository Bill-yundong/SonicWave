class CustomAudioProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      {
        name: 'gain',
        defaultValue: 1.0,
        minValue: 0,
        maxValue: 2
      },
      {
        name: 'cutoff',
        defaultValue: 20000,
        minValue: 20,
        maxValue: 20000
      },
      {
        name: 'resonance',
        defaultValue: 0,
        minValue: 0,
        maxValue: 1
      }
    ];
  }

  constructor() {
    super();
    this.bufferLength = 0;
    this.circularBuffer = null;
    this.bufferIndex = 0;
    this.delayTime = 0.1;
    this.delayFeedback = 0.3;
    this.delayMix = 0.3;
    this.isDistortionEnabled = false;
    this.distortionAmount = 0.5;
    this.sampleRate = 44100;

    this.port.onmessage = this.handleMessage.bind(this);
  }

  handleMessage(event) {
    const { type, data } = event.data;

    switch (type) {
      case 'SET_DELAY':
        this.delayTime = data.time || 0.1;
        this.delayFeedback = data.feedback || 0.3;
        this.delayMix = data.mix || 0.3;
        this.initBuffer(sampleRate);
        break;

      case 'SET_DISTORTION':
        this.isDistortionEnabled = data.enabled || false;
        this.distortionAmount = data.amount || 0.5;
        break;

      case 'PING':
        this.port.postMessage({ type: 'PONG', timestamp: currentTime });
        break;
    }
  }

  initBuffer(sr) {
    this.sampleRate = sr;
    this.bufferLength = Math.floor(this.delayTime * this.sampleRate);
    if (this.bufferLength > 0) {
      this.circularBuffer = new Float32Array(this.bufferLength);
      this.bufferIndex = 0;
    }
  }

  applyLowPassFilter(input, output, cutoff, resonance) {
    const dt = 1.0 / this.sampleRate;
    const omega = 2 * Math.PI * cutoff;
    const alpha = omega * dt;
    const q = 1.0 - resonance;

    let lp1 = 0;
    let lp2 = 0;

    for (let i = 0; i < input.length; i++) {
      const current = input[i];
      
      lp1 = lp1 + alpha * (current - lp1);
      lp2 = lp2 + alpha * (lp1 - lp2);
      
      const bandpass = (lp1 - lp2) / q;
      output[i] = lp2 - resonance * bandpass;
    }
  }

  applyDistortion(sample, amount) {
    const k = 2 * amount / (1 - amount);
    return (1 + k) * sample / (1 + k * Math.abs(sample));
  }

  applyDelay(input, output) {
    if (!this.circularBuffer || this.bufferLength === 0) {
      output.set(input);
      return;
    }

    const mix = this.delayMix;
    const feedback = this.delayFeedback;

    for (let i = 0; i < input.length; i++) {
      const delaySample = this.circularBuffer[this.bufferIndex];
      
      const wetSample = input[i] + feedback * delaySample;
      const drySample = input[i];
      
      output[i] = (1 - mix) * drySample + mix * wetSample;
      
      this.circularBuffer[this.bufferIndex] = output[i];
      this.bufferIndex = (this.bufferIndex + 1) % this.bufferLength;
    }
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];

    if (input.length === 0 || input[0].length === 0) {
      return true;
    }

    const gain = parameters.gain;
    const cutoff = parameters.cutoff;
    const resonance = parameters.resonance;

    const hasGainAutomation = gain.length > 1;
    const hasCutoffAutomation = cutoff.length > 1;
    const hasResonanceAutomation = resonance.length > 1;

    for (let channel = 0; channel < input.length; channel++) {
      const inputChannel = input[channel];
      const outputChannel = output[channel];
      
      const tempBuffer = new Float32Array(inputChannel.length);
      tempBuffer.set(inputChannel);

      if (this.isDistortionEnabled) {
        for (let i = 0; i < tempBuffer.length; i++) {
          tempBuffer[i] = this.applyDistortion(
            tempBuffer[i],
            this.distortionAmount
          );
        }
      }

      const currentCutoff = hasCutoffAutomation ? cutoff[0] : cutoff[0];
      const currentResonance = hasResonanceAutomation ? resonance[0] : resonance[0];
      
      if (currentCutoff < 20000) {
        const filteredBuffer = new Float32Array(tempBuffer.length);
        this.applyLowPassFilter(tempBuffer, filteredBuffer, currentCutoff, currentResonance);
        tempBuffer.set(filteredBuffer);
      }

      const delayedBuffer = new Float32Array(tempBuffer.length);
      this.applyDelay(tempBuffer, delayedBuffer);

      const currentGain = hasGainAutomation ? gain[0] : gain[0];
      for (let i = 0; i < delayedBuffer.length; i++) {
        outputChannel[i] = delayedBuffer[i] * currentGain;
      }
    }

    return true;
  }
}

registerProcessor('custom-audio-processor', CustomAudioProcessor);
