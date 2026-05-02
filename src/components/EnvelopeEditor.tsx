import { Component, createSignal, createEffect, onCleanup } from 'solid-js';
import { AudioEngine } from '../audio/engine';
import { EnvelopeConfig } from '../audio/envelope';

interface EnvelopeEditorProps {
  audioEngine: AudioEngine;
}

const EnvelopeEditor: Component<EnvelopeEditorProps> = (props) => {
  const [envelope, setEnvelope] = createSignal<EnvelopeConfig>({
    attack: 0.01,
    decay: 0.1,
    sustain: 0.7,
    release: 0.5
  });
  
  let canvasRef: HTMLCanvasElement | undefined;
  let animationFrameId: number | null = null;

  createEffect(() => {
    const updateEnvelope = () => {
      setEnvelope(props.audioEngine.getEnvelopeConfig());
    };
    
    updateEnvelope();
    
    const interval = setInterval(updateEnvelope, 100);
    
    onCleanup(() => clearInterval(interval));
  });

  const updateAttack = (value: number) => {
    const seconds = value / 1000;
    props.audioEngine.setEnvelopeAttack(seconds);
    setEnvelope(props.audioEngine.getEnvelopeConfig());
  };

  const updateDecay = (value: number) => {
    const seconds = value / 1000;
    props.audioEngine.setEnvelopeDecay(seconds);
    setEnvelope(props.audioEngine.getEnvelopeConfig());
  };

  const updateSustain = (value: number) => {
    const sustain = value / 100;
    props.audioEngine.setEnvelopeSustain(sustain);
    setEnvelope(props.audioEngine.getEnvelopeConfig());
  };

  const updateRelease = (value: number) => {
    const seconds = value / 1000;
    props.audioEngine.setEnvelopeRelease(seconds);
    setEnvelope(props.audioEngine.getEnvelopeConfig());
  };

  const drawEnvelope = () => {
    if (!canvasRef) return;
    
    const canvas = canvasRef;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;
    
    ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
    ctx.fillRect(0, 0, width, height);
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 4; i++) {
      const y = padding + (graphHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }
    
    const { attack, decay, sustain, release } = envelope();
    
    const totalDuration = attack + decay + 0.5 + release;
    const scaleX = (time: number) => padding + (time / totalDuration) * graphWidth;
    const scaleY = (value: number) => padding + graphHeight - value * graphHeight;
    
    const points = [
      { x: scaleX(0), y: scaleY(0) },
      { x: scaleX(attack), y: scaleY(1) },
      { x: scaleX(attack + decay), y: scaleY(sustain) },
      { x: scaleX(attack + decay + 0.5), y: scaleY(sustain) },
      { x: scaleX(totalDuration), y: scaleY(0) }
    ];
    
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });
    ctx.stroke();
    ctx.setLineDash([]);
    
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });
    ctx.stroke();
    
    points.forEach((point, index) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = index === 0 || index === points.length - 1 ? '#00ff88' : '#00d2ff';
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    
    ctx.fillStyle = '#8892b0';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    
    const labels = [
      { x: scaleX(attack / 2), y: height - 10, text: 'Attack' },
      { x: scaleX(attack + decay / 2), y: height - 10, text: 'Decay' },
      { x: scaleX(attack + decay + 0.25), y: height - 10, text: 'Sustain' },
      { x: scaleX(attack + decay + 0.5 + release / 2), y: height - 10, text: 'Release' }
    ];
    
    labels.forEach(label => {
      ctx.fillText(label.text, label.x, label.y);
    });
    
    ctx.textAlign = 'right';
    ctx.fillText('0', padding - 5, scaleY(0) + 4);
    ctx.fillText('1', padding - 5, scaleY(1) + 4);
    
    animationFrameId = requestAnimationFrame(drawEnvelope);
  };

  createEffect(() => {
    if (canvasRef) {
      const resizeCanvas = () => {
        if (!canvasRef) return;
        const rect = canvasRef.getBoundingClientRect();
        canvasRef.width = rect.width * window.devicePixelRatio;
        canvasRef.height = rect.height * window.devicePixelRatio;
        const ctx = canvasRef.getContext('2d');
        if (ctx) {
          ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        }
      };
      
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      
      drawEnvelope();
      
      onCleanup(() => {
        window.removeEventListener('resize', resizeCanvas);
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
        }
      });
    }
  });

  return (
    <div class="envelope-editor">
      <h3>ADSR 包络编辑</h3>
      
      <div class="spectrum-analyzer" style="height: 200px; margin-bottom: 20px;">
        <canvas ref={canvasRef} style="width: 100%; height: 100%;"></canvas>
      </div>
      
      <div class="envelope-grid">
        <div class="control-group">
          <label class="control-label">
            Attack (起音)
            <span class="control-value">{(envelope().attack * 1000).toFixed(0)} ms</span>
          </label>
          <input
            type="range"
            min="1"
            max="2000"
            value={envelope().attack * 1000}
            onInput={(e) => updateAttack(parseFloat(e.currentTarget.value))}
          />
        </div>
        
        <div class="control-group">
          <label class="control-label">
            Decay (衰减)
            <span class="control-value">{(envelope().decay * 1000).toFixed(0)} ms</span>
          </label>
          <input
            type="range"
            min="1"
            max="2000"
            value={envelope().decay * 1000}
            onInput={(e) => updateDecay(parseFloat(e.currentTarget.value))}
          />
        </div>
        
        <div class="control-group">
          <label class="control-label">
            Sustain (持续)
            <span class="control-value">{(envelope().sustain * 100).toFixed(0)}%</span>
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={envelope().sustain * 100}
            onInput={(e) => updateSustain(parseFloat(e.currentTarget.value))}
          />
        </div>
        
        <div class="control-group">
          <label class="control-label">
            Release (释放)
            <span class="control-value">{(envelope().release * 1000).toFixed(0)} ms</span>
          </label>
          <input
            type="range"
            min="1"
            max="5000"
            value={envelope().release * 1000}
            onInput={(e) => updateRelease(parseFloat(e.currentTarget.value))}
          />
        </div>
      </div>
    </div>
  );
};

export default EnvelopeEditor;
