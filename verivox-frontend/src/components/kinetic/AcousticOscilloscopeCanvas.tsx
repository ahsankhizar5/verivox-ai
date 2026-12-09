'use client';

import React, { useEffect, useRef } from 'react';

export type SignalProfile = 'ai_clone' | 'human_live' | 'speaker_replay';

interface AcousticOscilloscopeCanvasProps {
  profile: SignalProfile;
  className?: string;
}

export const AcousticOscilloscopeCanvas: React.FC<AcousticOscilloscopeCanvasProps> = ({
  profile,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let isVisible = true;
    let phase = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    window.addEventListener('resize', resize);

    const drawFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const mid = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Subtle hairline center reference grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(w, mid);
      ctx.stroke();

      const strokeColor =
        profile === 'ai_clone'
          ? '#FF6465'
          : profile === 'human_live'
          ? '#22FF99'
          : '#FBBF24';

      const ghostColor =
        profile === 'ai_clone'
          ? 'rgba(255, 100, 101, 0.25)'
          : profile === 'human_live'
          ? 'rgba(34, 255, 153, 0.22)'
          : 'rgba(251, 191, 36, 0.22)';

      const sampleY = (xRatio: number, t: number, layerOffset: number) => {
        const envelope = Math.sin(xRatio * Math.PI);
        if (profile === 'ai_clone') {
          // Hyper-periodic neural vocoder wave with stiff phase lock
          const carrier = Math.sin(xRatio * 28 + t * 3.2 + layerOffset);
          const harmonic = 0.28 * Math.sin(xRatio * 84 + t * 6.4);
          return (carrier + harmonic) * (h * 0.28) * envelope;
        }
        if (profile === 'human_live') {
          // Natural human glottal micro-jitter + organic syllable bursts
          const f0 = Math.sin(xRatio * 18 + t * 2.1 + Math.sin(xRatio * 5 + t) * 0.9 + layerOffset);
          const burst = 0.55 + 0.45 * Math.sin(xRatio * 7.5 - t * 1.3);
          const jitter = 0.16 * Math.sin(xRatio * 53 + t * 4.7) * Math.cos(xRatio * 11 - t);
          return (f0 * burst + jitter) * (h * 0.34) * envelope;
        }
        // Speaker replay: compressed dynamic range + room reflections
        const main = Math.sin(xRatio * 22 + t * 2.4 + layerOffset) * 0.65;
        const echo = Math.sin(xRatio * 22 + t * 2.4 - 0.85) * 0.32;
        return (main + echo) * (h * 0.24) * envelope;
      };

      // Ghost harmonic trail
      ctx.strokeStyle = ghostColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const y = mid + sampleY(x / Math.max(w, 1), phase - 0.35, 0.6);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Primary acoustic signal trace
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const y = mid + sampleY(x / Math.max(w, 1), phase, 0);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    const tick = () => {
      if (isVisible) {
        phase += 0.025;
        drawFrame();
      }
      if (!prefersReduced) {
        animId = window.requestAnimationFrame(tick);
      }
    };

    drawFrame();
    if (!prefersReduced) {
      animId = window.requestAnimationFrame(tick);
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [profile]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Live 16 kHz acoustic oscilloscope visualization"
      className={`w-full h-full block ${className}`}
    />
  );
};
