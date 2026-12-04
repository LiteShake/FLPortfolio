import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp24Regular,
  ChevronDown24Regular,
  Color24Regular,
  Play24Filled,
  Pause24Filled,
  MusicNote224Filled,
} from '@fluentui/react-icons';
import RoundButton from '../components/RoundButton';
import ColorPicker from '../components/ColorPicker';
import Tile from '../components/Tile';
import ImageViewer from '../components/ImageViewer';
import { GENRE_DEMOS, SCREENSHOT_TILES } from '../data/musicHobby';
import { useMusic } from '../context/MusicContext';

const MOSAIC_COLS = 4;
const MOSAIC_ROWS = 6;
const GAP = 8;

export default function PageTwo({ bgColor, setBgColor, onBack, onNextSection }) {
  const { isPlaying: isGlobalPlaying, togglePlay: toggleGlobalPlay, volume } = useMusic();

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [activeTile, setActiveTile] = useState(null);
  const [playingDemoId, setPlayingDemoId] = useState(null);
  const [demoProgress, setDemoProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 768);
  const [mosaicBox, setMosaicBox] = useState({ w: 360, h: 540 });

  const demoAudioRef = useRef(null);
  const mosaicWrapRef = useRef(null);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Measure the right-hand mosaic container so the 4x6 grid fits cleanly on desktop & mobile
  useEffect(() => {
    const measure = () => {
      if (!mosaicWrapRef.current) return;
      setMosaicBox({
        w: mosaicWrapRef.current.clientWidth,
        h: mosaicWrapRef.current.clientHeight,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (mosaicWrapRef.current) ro.observe(mosaicWrapRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Clean up demo audio on unmount
  useEffect(() => {
    return () => {
      if (demoAudioRef.current) {
        demoAudioRef.current.pause();
        demoAudioRef.current = null;
      }
    };
  }, []);

  // Keep demo volume synced with global volume (capped gently at 25% real output)
  useEffect(() => {
    if (demoAudioRef.current) {
      demoAudioRef.current.volume = Math.max(0, Math.min(1, volume)) * 0.25;
    }
  }, [volume]);

  // Stop demo preview if user resumes the main global music player
  useEffect(() => {
    if (isGlobalPlaying && demoAudioRef.current) {
      demoAudioRef.current.pause();
      setPlayingDemoId(null);
      setDemoProgress(0);
    }
  }, [isGlobalPlaying]);

  const handleToggleDemo = (demo) => {
    // Clicking the currently playing demo pauses & resets it
    if (playingDemoId === demo.id) {
      if (demoAudioRef.current) {
        demoAudioRef.current.pause();
      }
      setPlayingDemoId(null);
      setDemoProgress(0);
      return;
    }

    // Pause global playlist track so audio doesn't overlap
    if (isGlobalPlaying) {
      toggleGlobalPlay();
    }

    if (demoAudioRef.current) {
      demoAudioRef.current.pause();
    }

    const audio = new Audio(demo.audio);
    audio.volume = Math.max(0, Math.min(1, volume)) * 0.25;
    demoAudioRef.current = audio;

    audio.ontimeupdate = () => {
      if (audio.duration) {
        setDemoProgress((audio.currentTime / audio.duration) * 100);
      }
    };
    audio.onended = () => {
      setPlayingDemoId(null);
      setDemoProgress(0);
    };

    setPlayingDemoId(demo.id);
    setDemoProgress(0);
    audio.play().catch(() => {
      setPlayingDemoId(null);
      setDemoProgress(0);
    });
  };

  // Calculate 4x6 mosaic unit size to match image_f02bdb.jpg proportions
  const unitSize = isDesktop
    ? Math.max(
        34,
        Math.min(
          (mosaicBox.w - GAP * (MOSAIC_COLS - 1)) / MOSAIC_COLS,
          (mosaicBox.h - GAP * (MOSAIC_ROWS - 1)) / MOSAIC_ROWS
        )
      )
    : Math.max(44, (mosaicBox.w - GAP * (MOSAIC_COLS - 1)) / MOSAIC_COLS);

  const gridWidth = MOSAIC_COLS * unitSize + (MOSAIC_COLS - 1) * GAP;
  const gridHeight = MOSAIC_ROWS * unitSize + (MOSAIC_ROWS - 1) * GAP;

  const railBtnStyle = {
    backgroundColor: bgColor,
    color: '#ffffff',
    boxShadow: 'none',
  };

  return (
    <div className="h-screen w-full flex flex-col md:flex-row overflow-hidden text-white relative">
      {/* Main Content Area: Left (Bio + 6 Genre Demos) | Right (4x6 Screenshot Mosaic) */}
      <main className="flex-1 min-w-0 min-h-0 overflow-y-auto md:overflow-hidden order-2 md:order-1 px-6 py-6 md:px-10 lg:px-14 md:py-8 flex flex-col md:flex-row gap-6 lg:gap-10">
        {/* LEFT COLUMN (Desktop) / TOP + MIDDLE (Mobile) */}
        <div className="w-full md:w-[54%] lg:w-[56%] flex flex-col justify-between gap-5 min-h-0 shrink-0 md:shrink">
          {/* 1. Top: Quick Description of 5-Year Music Hobby */}
          <section className="bg-white/95 text-[#1a1a1a] p-5 sm:p-6 shadow-md border-l-8 transition-colors duration-300" style={{ borderColor: bgColor }}>
            <div className="flex items-center justify-between gap-3 mb-2">
              <h2
                className="font-sans font-extrabold text-xl sm:text-2xl tracking-wide uppercase"
                style={{ color: bgColor }}
              >
                5 YEARS OF PRODUCING MUSIC
              </h2>
              <span
                className="px-2.5 py-0.5 text-xs font-sans font-bold uppercase tracking-wider text-white shrink-0"
                style={{ backgroundColor: bgColor }}
              >
                2021 — 2026
              </span>
            </div>

            <p className="font-sans text-sm sm:text-base text-black/80 leading-relaxed">
              Started making electronic tracks and game audio remixes as a bedroom hobby five years ago.
              Over time that turned into deep-diving synthesis, resampling, and orchestral layering across
              six core genres — click any tile below to preview a raw stem demo from each style.
            </p>
          </section>

          {/* 2. Bottom (Desktop) / Middle (Mobile): 6 Playable Genre Sound Tiles */}
          <section className="flex-1 min-h-0 flex flex-col justify-end">
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-print text-lg sm:text-xl tracking-wider uppercase text-white/95 drop-shadow select-none">
                GENRE DEMOS (TAP TO PREVIEW)
              </span>
              {playingDemoId && (
                <span className="text-xs font-sans font-bold uppercase tracking-wider bg-white text-black px-2 py-0.5">
                  PREVIEWING
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-3.5">
              {GENRE_DEMOS.map((demo) => {
                const isThisPlaying = playingDemoId === demo.id;
                return (
                  <button
                    key={demo.id}
                    type="button"
                    onClick={() => handleToggleDemo(demo)}
                    className={`relative text-left p-4 min-h-[116px] sm:min-h-[126px] flex flex-col justify-between text-white shadow-md transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer overflow-hidden ${demo.color}`}
                  >
                    {/* Top row: Play/Pause circle + BPM tag */}
                    <div className="flex items-center justify-between gap-2 w-full z-10">
                      <span className="w-9 h-9 rounded-full bg-white text-[#1a1a1a] flex items-center justify-center shadow-sm shrink-0">
                        {isThisPlaying ? (
                          <Pause24Filled className="text-lg" style={{ color: bgColor }} />
                        ) : (
                          <Play24Filled className="text-lg ml-0.5" style={{ color: bgColor }} />
                        )}
                      </span>

                      <span className="text-[11px] font-mono font-bold uppercase bg-black/25 px-2 py-0.5 tracking-wider">
                        {demo.bpm}
                      </span>
                    </div>

                    {/* Bottom row: Genre & Demo Track Title */}
                    <div className="z-10 mt-3">
                      <div className="font-sans font-extrabold text-base sm:text-lg leading-tight tracking-wide truncate">
                        {demo.genre}
                      </div>
                      <div className="font-sans text-xs text-white/85 truncate mt-0.5">
                        {demo.track}
                      </div>
                    </div>

                    {/* Subtle live progress bar along bottom edge of active Metro tile */}
                    {isThisPlaying && (
                      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/30">
                        <div
                          className="h-full bg-white transition-all duration-100"
                          style={{ width: `${demoProgress}%` }}
                        />
                      </div>
                    )}

                    <MusicNote224Filled
                      aria-hidden="true"
                      className="absolute -right-2 -bottom-2 text-6xl text-white/10 pointer-events-none"
                    />
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT SIDE (Desktop) / BOTTOM (Mobile): Exact 4x6 Screenshot Mosaic */}
        <section
          ref={mosaicWrapRef}
          className="w-full md:flex-1 min-w-0 md:h-full flex items-center justify-center shrink-0 md:shrink pb-4 md:pb-0"
        >
          <div className="relative shrink-0" style={{ width: gridWidth, height: gridHeight }}>
            {SCREENSHOT_TILES.map((tile) => {
              const style = {
                top: tile.r * (unitSize + GAP),
                left: tile.c * (unitSize + GAP),
                width: tile.w * unitSize + (tile.w - 1) * GAP,
                height: tile.h * unitSize + (tile.h - 1) * GAP,
              };

              return (
                <Tile
                  key={tile.id}
                  color={tile.color}
                  title={tile.label}
                  image={tile.image}
                  style={style}
                  onClick={() => setActiveTile(tile)}
                  caption={tile.w * tile.h > 1}
                  accent={bgColor}
                />
              );
            })}
          </div>
        </section>
      </main>

      {/* White Top Titlebar (Mobile) / White Right Sidebar Rail (Desktop) */}
      <aside className="order-1 md:order-2 shrink-0 z-30 flex items-center justify-between bg-white px-6 py-3 md:flex-col md:justify-between md:w-24 lg:w-28 md:py-6 md:px-0">
        <div className="flex items-center gap-4 md:flex-col md:gap-4">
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
            className="font-signpainter tracking-wider leading-none select-none text-3xl md:text-5xl transition-colors duration-300"
            style={{
              color: bgColor,
              writingMode: isDesktop ? 'vertical-rl' : undefined,
            }}
          >
            Music
          </h1>
        </div>

        <div className="flex items-center md:flex-col gap-3 md:gap-4">
          <RoundButton
            onClick={() => setIsPickerOpen(true)}
            accent={bgColor}
            label="Change Background Color"
            style={railBtnStyle}
            className="w-11 h-11 md:w-12 md:h-12"
          >
            <Color24Regular className="text-xl" />
          </RoundButton>

          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="hidden md:block absolute right-full mr-9 lg:mr-11 font-print text-lg lg:text-xl tracking-wider uppercase text-white/95 drop-shadow select-none pointer-events-none whitespace-nowrap"
            >
              PLAYER --&gt;
            </span>
            <RoundButton
              onClick={onNextSection}
              accent={bgColor}
              label="Open Full Music Player"
              style={railBtnStyle}
              className="w-11 h-11 md:w-12 md:h-12 group"
            >
              <ChevronDown24Regular className="text-xl group-hover:translate-y-0.5 transition-transform" />
            </RoundButton>
          </div>
        </div>
      </aside>

      {activeTile && (
        <ImageViewer
          tile={activeTile}
          bgColor={bgColor}
          onClose={() => setActiveTile(null)}
        />
      )}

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