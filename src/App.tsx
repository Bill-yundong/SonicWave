import { createSignal, createEffect, onCleanup } from 'solid-js';
import { initAudioContext, AudioEngine } from './audio/engine';
import { initDatabase, getPresets, savePreset, Preset } from './storage/database';
import OscillatorControl from './components/OscillatorControl';
import SpectrumAnalyzer from './components/SpectrumAnalyzer';
import EnvelopeEditor from './components/EnvelopeEditor';

function App() {
  const [isInitialized, setIsInitialized] = createSignal(false);
  const [audioEngine, setAudioEngine] = createSignal<AudioEngine | null>(null);
  const [presets, setPresets] = createSignal<Preset[]>([]);

  createEffect(async () => {
    try {
      await initDatabase();
      const savedPresets = await getPresets();
      setPresets(savedPresets);
    } catch (error) {
      console.error('初始化数据库失败:', error);
    }
  });

  const handleStartAudio = async () => {
    try {
      const ctx = await initAudioContext();
      const engine = new AudioEngine(ctx);
      setAudioEngine(engine);
      setIsInitialized(true);
    } catch (error) {
      console.error('启动音频引擎失败:', error);
    }
  };

  const handleSavePreset = async (name: string) => {
    const engine = audioEngine();
    if (!engine) return;
    
    const preset = {
      id: crypto.randomUUID(),
      name,
      oscillators: engine.getOscillatorConfig(),
      envelope: engine.getEnvelopeConfig()
    };
    
    await savePreset(preset);
    const savedPresets = await getPresets();
    setPresets(savedPresets);
  };

  onCleanup(() => {
    audioEngine()?.dispose();
  });

  return (
    <div class="app">
      <header class="header">
        <h1>SonicWave</h1>
        <p>基于 Web Audio API 的网页合成系统</p>
      </header>

      {!isInitialized() ? (
        <div class="start-screen">
          <button class="start-button" onClick={handleStartAudio}>
            启动音频引擎
          </button>
          <p class="hint">点击按钮开始您的音频创作之旅</p>
        </div>
      ) : (
        <div class="main-content">
          <div class="controls-panel">
            <OscillatorControl audioEngine={audioEngine()!} />
            <EnvelopeEditor audioEngine={audioEngine()!} />
          </div>
          
          <div class="visualizer-panel">
            <SpectrumAnalyzer audioEngine={audioEngine()!} />
          </div>

          <div class="presets-panel">
            <h3>预设管理</h3>
            <input 
              type="text" 
              placeholder="输入预设名称" 
              id="preset-name"
            />
            <button onClick={() => {
              const input = document.getElementById('preset-name') as HTMLInputElement;
              if (input.value) {
                handleSavePreset(input.value);
                input.value = '';
              }
            }}>
              保存当前预设
            </button>
            <div class="presets-list">
              {presets().map(preset => (
                <div class="preset-item">
                  <span>{preset.name}</span>
                  <button 
                    onClick={() => {
                      audioEngine()?.loadPreset(preset);
                    }}
                  >
                    加载
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
