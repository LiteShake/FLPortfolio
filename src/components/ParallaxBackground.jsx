import React, { useEffect, useRef } from 'react';
import { useMusic } from '../context/MusicContext';

const DEFAULT_IMAGES = ['/bg/1.webp', '/bg/2.webp'];
const MIN_OPACITY = 0.25;
const MAX_OPACITY = 0.5;
const MIN_BLUR = 1.75; // px, front layer
const MAX_BLUR = 3;    // px, back layer
const BLUR_EDGE = 3;   // extra overscan, in multiples of the blur radius

const SUB_BASS_CUTOFF_HZ = 120; // strictly below 120 Hz
const DB_THRESHOLD = -32;       // triggers on the top kick/sub transient peak in FFT dBFS
const DB_CEILING = -12;         // full-strength shake when sub peak hits -12 dBFS

// Genre-specific screenshake profiles
const GENRE_SHAKE = {
  COMPLEXTRO: { amp: 18, freq: 42 },
  'Color Bass': { amp: 15, freq: 34 },
  'Electro House': { amp: 13, freq: 28 },
  Techno: { amp: 10, freq: 32 },
  'Orchestral Trance': { amp: 9, freq: 22 },
  Electronic: { amp: 8, freq: 24 },
  Trance: { amp: 7, freq: 20 },
  'Future Garage': { amp: 5, freq: 14 },
};

const DEFAULT_SHAKE = { amp: 8, freq: 24 };

export default function ParallaxBackground({
  bgColor,
  images = DEFAULT_IMAGES,
  maxShift = 90,
  ease = 0.08,
}) {
  const { currentTrack, isPlaying, analyserRef } = useMusic();
  const n = images.length;
  const layerRefs = useRef([]);

  const musicStateRef = useRef({
    genre: currentTrack?.genre || '',
    isPlaying,
    analyserRef,
  });
  musicStateRef.current = {
    genre: currentTrack?.genre || '',
    isPlaying,
    analyserRef,
  };

  const shifts = images.map((_, i) => (maxShift * (i + 1)) / n);
  const opacities = images.map((_, i) =>
    n === 1 ? MAX_OPACITY : MIN_OPACITY + ((MAX_OPACITY - MIN_OPACITY) * i) / (n - 1)
  );
  const blurs = images.map((_, i) =>
    n === 1 ? MIN_BLUR : MAX_BLUR - ((MAX_BLUR - MIN_BLUR) * i) / (n - 1)
  );

  const shakePad = 24;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const layerShifts = Array.from({ length: n }, (_, i) => (maxShift * (i + 1)) / n);
    const s = { tx: 0, ty: 0, x: 0, y: 0, raf: null };
    let floatFreqData = null;

    const step = (now) => {
      // 1. Smooth mouse parallax
      s.x += (s.tx - s.x) * ease;
      s.y += (s.ty - s.y) * ease;

      // 2. Sub-120 Hz peak dB transient screenshake
      const { genre, isPlaying: playing, analyserRef: aRef } = musicStateRef.current;
      const profile = GENRE_SHAKE[genre] || DEFAULT_SHAKE;
      const analyser = aRef?.current;

      let shakeX = 0;
      let shakeY = 0;

      if (playing && analyser) {
        if (!floatFreqData || floatFreqData.length !== analyser.frequencyBinCount) {
          floatFreqData = new Float32Array(analyser.frequencyBinCount);
        }
        analyser.getFloatFrequencyData(floatFreqData);

        const sampleRate = analyser.context?.sampleRate || 48000;
        const fftSize = analyser.fftSize || floatFreqData.length * 2;
        const hzPerBin = sampleRate / fftSize;

        // Strictly bins below 120 Hz (skip bin 0 DC offset)
        const maxSubBin = Math.max(
          1,
          Math.min(floatFreqData.length - 1, Math.floor(SUB_BASS_CUTOFF_HZ / hzPerBin))
        );

        let peakDb = -Infinity;
        for (let b = 1; b <= maxSubBin; b++) {
          if (floatFreqData[b] > peakDb) {
            peakDb = floatFreqData[b];
          }
        }

        if (peakDb > DB_THRESHOLD) {
          const intensity = Math.min(
            1,
            Math.max(0, (peakDb - DB_THRESHOLD) / (DB_CEILING - DB_THRESHOLD))
          );
          const t = (now / 1000) * profile.freq * Math.PI * 2;
          const amp = profile.amp * intensity;

          shakeX = (Math.sin(t) * 0.7 + Math.sin(t * 1.73 + 1.1) * 0.3) * amp;
          shakeY = (Math.cos(t * 1.13 + 0.4) * 0.7 + Math.cos(t * 2.11) * 0.3) * amp;
        }
      }

      // 3. Apply combined parallax + depth-scaled sub-bass shake
      layerRefs.current.forEach((el, i) => {
        if (!el) return;
        const depthScale = (i + 1) / n;
        const px = -s.x * layerShifts[i] + shakeX * depthScale;
        const py = -s.y * layerShifts[i] + shakeY * depthScale;
        el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
      });

      s.raf = requestAnimationFrame(step);
    };

    s.raf = requestAnimationFrame(step);

    const clamp = (v) => Math.max(-1, Math.min(1, v));
    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      s.tx = clamp((e.clientX / window.innerWidth) * 2 - 1);
      s.ty = clamp((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onLeave = () => {
      s.tx = 0;
      s.ty = 0;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      if (s.raf) cancelAnimationFrame(s.raf);
    };
  }, [n, maxShift, ease]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none"
      style={{
        zIndex: 0,
        backgroundColor: bgColor,
        isolation: 'isolate',
        transition: 'background-color 300ms ease',
      }}
    >
      {images.map((src, i) => (
        <div
          key={`${src}-${i}`}
          ref={(el) => (layerRefs.current[i] = el)}
          className="absolute mix-blend-screen"
          style={{
            inset: -(shifts[i] + blurs[i] * BLUR_EDGE + shakePad),
            filter: `blur(${blurs[i]}px)`,
            backgroundImage: `url(${src})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: opacities[i],
            willChange: 'transform',
          }}
        />
      ))}
    </div>
  );
}