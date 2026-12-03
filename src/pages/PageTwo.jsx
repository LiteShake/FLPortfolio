import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp24Regular,
  ChevronDown24Regular,
  Color24Regular,
  Previous24Filled,
  Play24Filled,
  Pause24Filled,
  Next24Filled,
  Speaker224Filled,
  SpeakerMute24Filled,
  TextBulletListLtr24Regular,
  MusicNote224Filled,
  ArrowShuffle24Regular,
  ArrowRepeatAll24Regular,
} from '@fluentui/react-icons';
import RoundButton from '../components/RoundButton';
import ColorPicker from '../components/ColorPicker';
import { useMusic } from '../context/MusicContext';

const BAR_COUNT = 34;

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function VerticalVolumeControl({ volume, onChange, onToggleMute, accent }) {
  const trackRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const updateFromClientY = (clientY) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = 1 - (clientY - rect.top) / rect.height;
    onChange(Math.max(0, Math.min(1, ratio)));
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientY(e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    updateFromClientY(e.clientY);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const pct = Math.round(volume * 100);

  return (
    <div className="hidden md:flex flex-col items-center gap-2 py-1 select-none">
      {/* Interactive Vertical Track */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Volume"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            onChange(Math.min(1, volume + 0.05));
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            onChange(Math.max(0, volume - 0.05));
          }
        }}
        className="relative w-8 h-24 flex items-center justify-center cursor-pointer touch-none"
      >
        <div className="w-1.5 h-full bg-black/15 rounded-full relative overflow-hidden">
          <div
            className="absolute bottom-0 left-0 right-0 rounded-full"
            style={{ height: `${pct}%`, backgroundColor: accent }}
          />
        </div>

        <div
          className="absolute left-1/2 -translate-x-1/2 translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-sm pointer-events-none"
          style={{
            bottom: `${pct}%`,
            border: `3.5px solid ${accent}`,
          }}
        />
      </div>

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={volume === 0 ? 'Unmute' : 'Mute'}
        className="w-9 h-9 rounded-full flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        style={{ color: accent }}
      >
        {volume === 0 ? (
          <SpeakerMute24Filled className="text-xl" />
        ) : (
          <Speaker224Filled className="text-xl" />
        )}
      </button>
    </div>
  );
}

export default function PageTwo({ bgColor, setBgColor, onBack, onNextSection }) {
  const {
    currentTrack,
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
    nextTrack,
    prevTrack,
    seek,
    analyserRef,
    setIsPlaylistOpen,
    getCoverUrl,
  } = useMusic();

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [bars, setBars] = useState(() => Array(BAR_COUNT).fill(0));
  const [prevVolume, setPrevVolume] = useState(1);
  const [coverFailed, setCoverFailed] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 768);
  const rafRef = useRef(null);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setCoverFailed(false);
  }, [currentTrack.id]);

  // Real-time Web Audio visualizer loop
  useEffect(() => {
    let dataArray = null;

    const tick = () => {
      const analyser = analyserRef.current;
      if (analyser && isPlaying) {
        if (!dataArray || dataArray.length !== analyser.frequencyBinCount) {
          dataArray = new Uint8Array(analyser.frequencyBinCount);
        }
        analyser.getByteFrequencyData(dataArray);
        const nextBars = Array.from({ length: BAR_COUNT }, (_, i) => {
          const bin = Math.min(dataArray.length - 1, Math.floor((i / BAR_COUNT) * 36));
          return dataArray[bin] / 255;
        });
        setBars(nextBars);
      } else {
        setBars((prev) =>
          prev.some((v) => v > 0.01) ? prev.map((v) => v * 0.82) : Array(BAR_COUNT).fill(0)
        );
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, analyserRef]);

  const coverUrl = getCoverUrl(currentTrack.id);
  const effectiveDuration = duration || 1;
  const progressPct = Math.min(100, (currentTime / effectiveDuration) * 100);

  const handleMuteToggle = () => {
    if (volume > 0) {
      setPrevVolume(volume);
      setVolume(0);
    } else {
      setVolume(prevVolume || 1);
    }
  };

  const railBtnStyle = isDesktop
    ? {
        backgroundColor: bgColor,
        color: '#ffffff',
        boxShadow: 'none',
      }
    : undefined;

  return (
    <div className="h-full w-full flex flex-col overflow-hidden text-white relative">
      <style>{`
        @keyframes spinDisc {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        .disc-spin {
          animation: spinDisc 12s linear infinite;
        }
        .metro-audio-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 24px;
          background: transparent;
          cursor: pointer;
        }
        .metro-audio-slider:focus { outline: none; }
        .metro-audio-slider::-webkit-slider-runnable-track {
          height: 4px;
          background: linear-gradient(
            to right,
            #262626 0%,
            #262626 var(--fill, 0%),
            #d4d4d4 var(--fill, 0%),
            #d4d4d4 100%
          );
        }
        .metro-audio-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 16px;
          height: 16px;
          margin-top: -6px;
          border-radius: 9999px;
          background: #ffffff;
          border: 4px solid #262626;
        }
        .metro-audio-slider::-moz-range-track {
          height: 4px;
          background: #d4d4d4;
        }
        .metro-audio-slider::-moz-range-progress {
          height: 4px;
          background: #262626;
        }
        .metro-audio-slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 9999px;
          background: #ffffff;
          border: 4px solid #262626;
        }
      `}</style>

      {/* Top Stage + Right Sidebar */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row relative overflow-hidden">
        {/* Main Visual Stage */}
        <main className="flex-1 min-w-0 min-h-0 relative overflow-hidden flex items-center justify-center px-6 md:px-14 order-2 md:order-1">
          {!coverFailed && (
            <div
              aria-hidden="true"
              className="absolute -inset-8 bg-cover bg-center blur-2xl opacity-55 scale-110 transition-all duration-700 pointer-events-none"
              style={{ backgroundImage: `url(${coverUrl})` }}
            />
          )}
          <div aria-hidden="true" className="absolute inset-0 bg-black/20 pointer-events-none" />

          <span className="hidden md:block absolute top-6 left-8 z-10 font-bold text-2xl text-white/90 drop-shadow select-none">
            {currentTrack.artist}
          </span>

          {/* Rotating Disc + Bar Visualizer + Handwritten Title */}
          <div className="relative z-10 w-full max-w-5xl flex flex-col md:flex-row items-center gap-8 md:gap-10">
            <div className="relative w-52 h-52 sm:w-64 sm:h-64 md:w-72 md:h-72 lg:w-80 lg:h-80 rounded-full border-[14px] md:border-[18px] border-white shadow-2xl overflow-hidden shrink-0 bg-black/45">
              <div
                className="relative w-full h-full rounded-full overflow-hidden disc-spin flex items-center justify-center"
                style={{ animationPlayState: isPlaying ? 'running' : 'paused' }}
              >
                {!coverFailed ? (
                  <img
                    src={coverUrl}
                    alt={currentTrack.title}
                    onError={() => setCoverFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <div
                      aria-hidden="true"
                      className="w-full h-full flex items-center justify-center text-white font-sans font-bold text-4xl md:text-5xl tracking-widest select-none transition-colors duration-300"
                      style={{ backgroundColor: bgColor }}
                    >
                      ID
                    </div>
                  </>
                )}

                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-5 h-3.5 md:w-6 md:h-4 bg-white rounded-b-sm shadow-sm z-20"
                />
              </div>
            </div>

            <div className="flex-1 w-full min-w-0 flex flex-col items-center md:items-start">
              <div
                aria-hidden="true"
                className="w-full h-24 md:h-28 flex items-end justify-between gap-1 sm:gap-1.5"
              >
                {bars.map((val, i) => {
                  const heightPx = Math.max(8, Math.round(8 + val * 84));
                  return (
                    <span
                      key={i}
                      className="flex-1 max-w-[10px] min-w-[5px] rounded-full bg-white shadow-sm transition-[height] duration-75 ease-out"
                      style={{ height: `${heightPx}px` }}
                    />
                  );
                })}
              </div>

              <h2 className="mt-4 font-bold text-3xl sm:text-4xl md:text-5xl text-white drop-shadow-md truncate max-w-full">
                {currentTrack.title}
              </h2>
            </div>
          </div>
        </main>

        {/* White Right Sidebar Rail (Desktop) / Top Bar (Mobile) */}
        <aside className="order-1 md:order-2 shrink-0 z-30 flex items-center justify-between px-6 py-3 md:flex-col md:justify-between md:bg-white md:w-24 lg:w-28 md:py-5 md:px-0 overflow-visible">
          <div className="flex items-center gap-4 md:flex-col md:gap-3">
            <RoundButton
              onClick={onBack}
              accent={bgColor}
              label="Back to Gallery"
              style={railBtnStyle}
              className="w-11 h-11 md:w-12 md:h-12"
            >
              <ArrowUp24Regular className="text-xl" />
            </RoundButton>

            <h1
              className="font-signpainter tracking-wider leading-none select-none text-3xl md:text-5xl text-white transition-colors duration-300"
              style={{
                color: isDesktop ? bgColor : '#ffffff',
                writingMode: isDesktop ? 'vertical-rl' : undefined,
              }}
            >
              Music
            </h1>
          </div>

          <div className="flex items-center md:flex-col gap-2.5 md:gap-2.5">
            <VerticalVolumeControl
              volume={volume}
              onChange={setVolume}
              onToggleMute={handleMuteToggle}
              accent={bgColor}
            />

            {/* Playlist button + pointer callout */}
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="hidden md:block absolute right-full mr-4 font-bold text-sm tracking-wider uppercase text-white/90 drop-shadow select-none pointer-events-none whitespace-nowrap"
              >
                PLAYLIST --&gt;
              </span>
              <RoundButton
                onClick={() => setIsPlaylistOpen(true)}
                accent={bgColor}
                label="Open Playlist"
                style={railBtnStyle}
                className="w-11 h-11 md:w-12 md:h-12"
              >
                <TextBulletListLtr24Regular className="text-xl" />
              </RoundButton>
            </div>

            <RoundButton
              onClick={() => setIsPickerOpen(true)}
              accent={bgColor}
              label="Change Background Color"
              style={railBtnStyle}
              className="w-11 h-11 md:w-12 md:h-12"
            >
              <Color24Regular className="text-xl" />
            </RoundButton>

            <RoundButton
              onClick={onNextSection}
              accent={bgColor}
              label="Next Section"
              style={railBtnStyle}
              className="w-11 h-11 md:w-12 md:h-12 group"
            >
              <ChevronDown24Regular className="text-xl group-hover:translate-y-0.5 transition-transform" />
            </RoundButton>
          </div>
        </aside>
      </div>

      {/* Bottom White Transport Bar */}
      <footer className="h-20 md:h-24 w-full bg-white text-[#262626] px-5 md:px-10 flex items-center gap-4 md:gap-7 z-30 shrink-0 border-t border-black/10">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleShuffle}
            aria-label="Toggle Shuffle"
            aria-pressed={isShuffle}
            className="p-2 rounded-full transition-colors cursor-pointer"
            style={{ color: isShuffle ? bgColor : '#9ca3af' }}
          >
            <ArrowShuffle24Regular className="text-xl" />
          </button>

          <button
            type="button"
            onClick={prevTrack}
            aria-label="Previous Track"
            className="p-2 text-[#262626] hover:opacity-70 transition-opacity cursor-pointer"
          >
            <Previous24Filled className="text-2xl" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#262626] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            {isPlaying ? <Pause24Filled className="text-2xl" /> : <Play24Filled className="text-2xl ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={nextTrack}
            aria-label="Next Track"
            className="p-2 text-[#262626] hover:opacity-70 transition-opacity cursor-pointer"
          >
            <Next24Filled className="text-2xl" />
          </button>

          <button
            type="button"
            onClick={toggleLoop}
            aria-label="Toggle Loop"
            aria-pressed={isLoop}
            className="p-2 rounded-full transition-colors cursor-pointer"
            style={{ color: isLoop ? bgColor : '#9ca3af' }}
          >
            <ArrowRepeatAll24Regular className="text-xl" />
          </button>
        </div>

        <div className="flex-1 min-w-0 flex items-center gap-3 md:gap-4">
          <span className="text-sm md:text-base font-sans font-medium tabular-nums shrink-0">
            {formatTime(currentTime)}
          </span>

          <input
            type="range"
            className="metro-audio-slider"
            min={0}
            max={effectiveDuration}
            step={0.1}
            value={currentTime}
            onChange={(e) => seek(Number(e.target.value))}
            style={{ '--fill': `${progressPct}%` }}
            aria-label="Seek"
          />

          <span className="text-sm md:text-base font-sans font-medium text-black/60 tabular-nums shrink-0">
            / {duration ? formatTime(duration) : currentTrack.duration}
          </span>
        </div>

        <button
          type="button"
          onClick={handleMuteToggle}
          aria-label={volume === 0 ? 'Unmute' : 'Mute'}
          className="md:hidden p-1.5 text-[#262626] shrink-0 cursor-pointer"
        >
          {volume === 0 ? <SpeakerMute24Filled className="text-2xl" /> : <Speaker224Filled className="text-2xl" />}
        </button>
      </footer>

      <ColorPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onApplyColor={(hex) => {
          setBgColor(hex);
          setIsPickerOpen(false);
        }}
        initialColor={bgColor}
      />
    </div>
  );
}
