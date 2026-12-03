import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { TRACKS, getAudioUrl, getCoverUrl } from '../data/playlist';

const MusicContext = createContext(null);

// 10% real audio gain is treated as 100% user volume
const MAX_REAL_VOLUME = 0.1;

function pickRandomIndex(excludeIndex) {
  if (TRACKS.length <= 1) return 0;
  let next = excludeIndex;
  while (next === excludeIndex) {
    next = Math.floor(Math.random() * TRACKS.length);
  }
  return next;
}

export function MusicProvider({ children }) {
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.floor(Math.random() * TRACKS.length)
  );
  const [isPlaying, setIsPlaying] = useState(true);
  const [isShuffle, setIsShuffle] = useState(true);
  const [isLoop, setIsLoop] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1); // 1 = 100% user scale (= 10% real output)
  const [isPlaylistOpen, setIsPlaylistOpen] = useState(false);

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const gainNodeRef = useRef(null);
  const sourceRef = useRef(null);

  const stateRef = useRef({ currentIndex, isShuffle, isLoop, isPlaying, volume });
  stateRef.current = { currentIndex, isShuffle, isLoop, isPlaying, volume };

  const currentTrack = TRACKS[currentIndex] || TRACKS[0];

  // Lazily create a single persistent HTMLAudioElement (StrictMode-safe)
  const getAudio = () => {
    if (!audioRef.current) {
      const a = new Audio();
      a.preload = 'auto';
      a.volume = stateRef.current.volume * MAX_REAL_VOLUME;
      audioRef.current = a;
    }
    return audioRef.current;
  };

  // Connect Web Audio graph once on user interaction
  const connectWebAudio = () => {
    const audio = getAudio();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.75;

      const gainNode = ctx.createGain();
      gainNode.gain.value = Math.max(0, Math.min(1, stateRef.current.volume)) * MAX_REAL_VOLUME;

      const source = ctx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Keep element volume at 1.0 so AnalyserNode gets full 100% signal while GainNode caps output to 10%
      audio.volume = 1;

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      gainNodeRef.current = gainNode;
      sourceRef.current = source;
    }

    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  };

  // Attach audio event listeners & autoplay unlock
  useEffect(() => {
    const audio = getAudio();

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoaded = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      const { currentIndex: idx, isShuffle: shuf, isLoop: loop } = stateRef.current;
      if (shuf) {
        setCurrentIndex(pickRandomIndex(idx));
        setIsPlaying(true);
      } else if (idx < TRACKS.length - 1) {
        setCurrentIndex(idx + 1);
        setIsPlaying(true);
      } else if (loop) {
        setCurrentIndex(0);
        setIsPlaying(true);
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('ended', onEnded);

    const onFirstGesture = () => {
      connectWebAudio();
      if (stateRef.current.isPlaying && audio.paused) {
        audio.play().catch(() => {});
      }
      if (audioCtxRef.current?.state === 'running' && !audio.paused) {
        window.removeEventListener('pointerdown', onFirstGesture);
        window.removeEventListener('keydown', onFirstGesture);
      }
    };

    window.addEventListener('pointerdown', onFirstGesture);
    window.addEventListener('keydown', onFirstGesture);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('ended', onEnded);
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, []);

  // Load track when currentIndex changes
  useEffect(() => {
    const audio = getAudio();
    if (!currentTrack) return;

    const targetUrl = new URL(getAudioUrl(currentTrack.id), window.location.origin).href;
    if (audio.src !== targetUrl) {
      audio.src = getAudioUrl(currentTrack.id);
      setCurrentTime(0);
      setDuration(0);
    }

    if (stateRef.current.isPlaying) {
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      audio.play().catch(() => {});
    }
  }, [currentIndex]);

  // Sync play/pause
  useEffect(() => {
    const audio = getAudio();
    if (isPlaying) {
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  // Sync volume (0..1 -> 0..0.1)
  useEffect(() => {
    const clamped = Math.max(0, Math.min(1, volume));
    const realGain = clamped * MAX_REAL_VOLUME;
    const audio = getAudio();

    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(realGain, audioCtxRef.current.currentTime);
      audio.volume = 1;
    } else {
      audio.volume = realGain;
    }
  }, [volume]);

  const togglePlay = () => {
    connectWebAudio();
    setIsPlaying((p) => !p);
  };

  const toggleShuffle = () => setIsShuffle((s) => !s);
  const toggleLoop = () => setIsLoop((l) => !l);

  const selectTrack = (index) => {
    connectWebAudio();
    if (index === currentIndex) {
      setIsPlaying((p) => !p);
    } else {
      setCurrentIndex(index);
      setIsPlaying(true);
    }
  };

  const nextTrack = () => {
    connectWebAudio();
    setCurrentIndex((prev) =>
      isShuffle ? pickRandomIndex(prev) : (prev + 1) % TRACKS.length
    );
    setIsPlaying(true);
  };

  const prevTrack = () => {
    connectWebAudio();
    const audio = getAudio();
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    setCurrentIndex((prev) =>
      isShuffle ? pickRandomIndex(prev) : (prev - 1 + TRACKS.length) % TRACKS.length
    );
    setIsPlaying(true);
  };

  const seek = (time) => {
    const audio = getAudio();
    audio.currentTime = time;
    setCurrentTime(time);
  };

  return (
    <MusicContext.Provider
      value={{
        tracks: TRACKS,
        currentTrack,
        currentIndex,
        isPlaying,
        isShuffle,
        isLoop,
        toggleShuffle,
        toggleLoop,
        currentTime,
        duration,
        volume,
        setVolume,
        togglePlay,
        selectTrack,
        nextTrack,
        prevTrack,
        seek,
        analyserRef,
        isPlaylistOpen,
        setIsPlaylistOpen,
        getCoverUrl,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic must be used inside <MusicProvider>');
  }
  return ctx;
}