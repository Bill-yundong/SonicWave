import { Component, createSignal, createEffect, For } from 'solid-js';
import { AudioEngine } from '../audio/engine';
import { OscillatorType, OscillatorConfig } from '../audio/oscillator';

interface OscillatorControlProps {
  audioEngine: AudioEngine;
}

const OscillatorControl: Component<OscillatorControlProps> = (props) => {
  const [oscillators, setOscillators] = createSignal<OscillatorConfig[]>([]);
  
  createEffect(() => {
    const updateOscillators = () => {
      setOscillators(props.audioEngine.getOscillatorConfig());
    };
    
    updateOscillators();
    
    const interval = setInterval(updateOscillators, 100);
    
    return () => clearInterval(interval);
  });
  
  const toggleOscillator = (oscId: string) => {
    const osc = props.audioEngine.getOscillators().find(o => o.config.id === oscId);
    if (osc) {
      if (osc.config.isActive) {
        osc.stop();
      } else {
        osc.start();
      }
      setOscillators(props.audioEngine.getOscillatorConfig());
    }
  };
  
  const updateOscillatorType = (oscId: string, type: OscillatorType) => {
    const osc = props.audioEngine.getOscillators().find(o => o.config.id === oscId);
    if (osc) {
      osc.setType(type);
      setOscillators(props.audioEngine.getOscillatorConfig());
    }
  };
  
  const updateOscillatorFrequency = (oscId: string, freq: number) => {
    const osc = props.audioEngine.getOscillators().find(o => o.config.id === oscId);
    if (osc) {
      osc.setFrequency(freq);
      setOscillators(props.audioEngine.getOscillatorConfig());
    }
  };
  
  const updateOscillatorDetune = (oscId: string, detune: number) => {
    const osc = props.audioEngine.getOscillators().find(o => o.config.id === oscId);
    if (osc) {
      osc.setDetune(detune);
      setOscillators(props.audioEngine.getOscillatorConfig());
    }
  };
  
  const updateOscillatorGain = (oscId: string, gain: number) => {
    const osc = props.audioEngine.getOscillators().find(o => o.config.id === oscId);
    if (osc) {
      osc.setGain(gain);
      setOscillators(props.audioEngine.getOscillatorConfig());
    }
  };
  
  const addOscillator = () => {
    props.audioEngine.addOscillator({
      type: 'sine',
      frequency: 440,
      gain: 0.3,
      isActive: false
    });
    setOscillators(props.audioEngine.getOscillatorConfig());
  };
  
  const removeOscillator = (oscId: string) => {
    if (oscillators().length <= 1) return;
    props.audioEngine.removeOscillator(oscId);
    setOscillators(props.audioEngine.getOscillatorConfig());
  };
  
  const oscillatorTypeOptions: OscillatorType[] = ['sine', 'square', 'sawtooth', 'triangle'];
  
  const typeLabels: Record<OscillatorType, string> = {
    sine: '正弦波',
    square: '方波',
    sawtooth: '锯齿波',
    triangle: '三角波'
  };
  
  return (
    <div class="oscillator-control">
      <h3>振荡器控制</h3>
      
      <div class="oscillator-list">
        <For each={oscillators()}>
          {(osc, index) => (
            <div class="oscillator-item">
              <div class="oscillator-header">
                <span class="oscillator-name">振荡器 {index() + 1}</span>
                <div class="oscillator-actions">
                  <button
                    onClick={() => toggleOscillator(osc.id)}
                    class={`oscillator-toggle ${osc.isActive ? 'active' : ''}`}
                    title={osc.isActive ? '点击关闭' : '点击开启'}
                  />
                  {oscillators().length > 1 && (
                    <button
                      onClick={() => removeOscillator(osc.id)}
                      class="remove-osc-btn"
                      title="移除振荡器"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
              
              <div class="control-group">
                <label class="control-label">
                  波形类型
                  <select
                    value={osc.type}
                    onChange={(e) => updateOscillatorType(osc.id, e.currentTarget.value as OscillatorType)}
                    disabled={!osc.isActive}
                  >
                    <For each={oscillatorTypeOptions}>
                      {(type) => (
                        <option value={type}>{typeLabels[type]}</option>
                      )}
                    </For>
                  </select>
                </label>
              </div>
              
              <div class="control-group">
                <label class="control-label">
                  频率
                  <span class="control-value">{osc.frequency.toFixed(0)} Hz</span>
                </label>
                <input
                  type="range"
                  min="20"
                  max="20000"
                  value={osc.frequency}
                  onInput={(e) => updateOscillatorFrequency(osc.id, parseFloat(e.currentTarget.value))}
                  disabled={!osc.isActive}
                />
              </div>
              
              <div class="control-group">
                <label class="control-label">
                  音高偏移
                  <span class="control-value">{osc.detune.toFixed(0)} 音分</span>
                </label>
                <input
                  type="range"
                  min="-1200"
                  max="1200"
                  value={osc.detune}
                  onInput={(e) => updateOscillatorDetune(osc.id, parseFloat(e.currentTarget.value))}
                  disabled={!osc.isActive}
                />
              </div>
              
              <div class="control-group">
                <label class="control-label">
                  音量
                  <span class="control-value">{(osc.gain * 100).toFixed(0)}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={osc.gain * 100}
                  onInput={(e) => updateOscillatorGain(osc.id, parseFloat(e.currentTarget.value) / 100)}
                  disabled={!osc.isActive}
                />
              </div>
            </div>
          )}
        </For>
      </div>
      
      <button
        class="add-oscillator-btn"
        onClick={addOscillator}
      >
        + 添加新振荡器
      </button>
    </div>
  );
};

export default OscillatorControl;
