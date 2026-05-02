import { Component, createEffect, onCleanup } from 'solid-js';
import { AudioEngine } from '../audio/engine';

interface SpectrumAnalyzerProps {
  audioEngine: AudioEngine;
}

const SpectrumAnalyzer: Component<SpectrumAnalyzerProps> = (props) => {
  let canvasRef: HTMLCanvasElement | undefined;
  let animationFrameId: number | null = null;

  const draw = () => {
    if (!canvasRef) return;
    
    const canvas = canvasRef;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width;
    const height = canvas.height;
    
    const freqData = props.audioEngine.getFrequencyData();
    const timeData = props.audioEngine.getTimeDomainData();
    const bufferLength = freqData.length;
    
    ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
    ctx.fillRect(0, 0, width, height);
    
    const gradient = ctx.createLinearGradient(0, height, 0, 0);
    gradient.addColorStop(0, '#00d2ff');
    gradient.addColorStop(0.5, '#3a7bd5');
    gradient.addColorStop(1, '#00ff88');
    
    const barWidth = (width / bufferLength) * 2.5;
    let x = 0;
    
    for (let i = 0; i < bufferLength; i++) {
      const barHeight = (freqData[i] / 255) * (height * 0.8);
      
      const hue = (i / bufferLength) * 240 + 180;
      const alpha = 0.6 + (freqData[i] / 255) * 0.4;
      
      ctx.fillStyle = `hsla(${hue}, 100%, 60%, ${alpha})`;
      
      const y = height - barHeight;
      ctx.fillRect(x, y, barWidth - 1, barHeight);
      
      ctx.fillStyle = `hsla(${hue}, 100%, 70%, ${alpha * 0.5})`;
      ctx.fillRect(x, height - 2, barWidth - 1, 2);
      
      x += barWidth;
      if (x > width) break;
    }
    
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.7)';
    ctx.beginPath();
    
    const sliceWidth = width / bufferLength;
    let x2 = 0;
    
    for (let i = 0; i < bufferLength; i++) {
      const v = timeData[i] / 128.0;
      const y = (v * height) / 2;
      
      if (i === 0) {
        ctx.moveTo(x2, y);
      } else {
        ctx.lineTo(x2, y);
      }
      
      x2 += sliceWidth;
    }
    
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    
    animationFrameId = requestAnimationFrame(draw);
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
      
      draw();
      
      onCleanup(() => {
        window.removeEventListener('resize', resizeCanvas);
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
        }
      });
    }
  });

  return (
    <div class="visualizer-panel">
      <h3>实时频谱分析</h3>
      <div class="spectrum-analyzer">
        <canvas ref={canvasRef} style="width: 100%; height: 100%;"></canvas>
      </div>
    </div>
  );
};

export default SpectrumAnalyzer;
