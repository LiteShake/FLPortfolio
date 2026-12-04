import React, { useRef, useEffect, useState } from 'react';
import Tile from '../components/Tile';
import { TILES, pack } from '../data/gallery';
import { ArrowLeft24Regular, ChevronDown24Regular, Color24Regular } from '@fluentui/react-icons';
import RoundButton from '../components/RoundButton';
import ColorPicker from '../components/ColorPicker';
import ImageViewer from '../components/ImageViewer';

const GAP = 10;
const GAP_COMPACT = 6;
const ROWS = 6; // desktop gallery is 8 unit tiles tall
const MOBILE_COLS = 6;
const COMPACT_BELOW = 560;

export default function PageOne({ bgColor, setBgColor, onNextSection, onBack }) {
  const [viewport, setViewport] = useState({ width: 1280, height: 800, mainW: 1100, mainH: 720 });
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [activeTile, setActiveTile] = useState(null);
  const scrollRef = useRef(null);
  const mainRef = useRef(null);
  const isDesktopRef = useRef(false);

  const isDesktop = viewport.width >= 768;
  isDesktopRef.current = isDesktop;

  const compact = viewport.height < COMPACT_BELOW;
  const gap = compact ? GAP_COMPACT : GAP;
  const padY = compact ? 24 : 56;
  const padX = compact ? 20 : 32;

  const unitSize = isDesktop
    ? Math.max(12, (viewport.mainH - padY * 2 - gap * (ROWS - 1)) / ROWS)
    : Math.max(24, (viewport.mainW - padX * 2 - gap * (MOBILE_COLS - 1)) / MOBILE_COLS);

  // Desktop: ROWS fixed rows, tiles flow right. Mobile: MOBILE_COLS fixed cols, tiles flow down.
  const { pos, cols, rows } = pack(TILES, isDesktop ? ROWS : MOBILE_COLS, isDesktop);

  useEffect(() => {
    const measure = () =>
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
        mainW: mainRef.current?.clientWidth ?? window.innerWidth,
        mainH: mainRef.current?.clientHeight ?? window.innerHeight,
      });

    measure();
    const ro = new ResizeObserver(measure);
    if (mainRef.current) ro.observe(mainRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Smooth horizontal scroll on desktop — lerp-based easing
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const state = { target: el.scrollLeft, rafId: null };
    const EASE = 0.14;

    const step = () => {
      const diff = state.target - el.scrollLeft;
      if (Math.abs(diff) < 0.5) {
        el.scrollLeft = state.target;
        state.rafId = null;
        return;
      }
      el.scrollLeft = el.scrollLeft + diff * EASE;
      state.rafId = requestAnimationFrame(step);
    };

    const onWheel = (e) => {
      if (!isDesktopRef.current) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (el.scrollWidth <= el.clientWidth) return;
      e.preventDefault();
      const max = el.scrollWidth - el.clientWidth;
      state.target = Math.max(0, Math.min(max, state.target + e.deltaY));
      if (!state.rafId) state.rafId = requestAnimationFrame(step);
    };

    const onScroll = () => {
      if (state.rafId) return;
      state.target = el.scrollLeft;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', onScroll);
      if (state.rafId) cancelAnimationFrame(state.rafId);
    };
  }, []);

  const gridWidth = Math.max(0, cols * unitSize + (cols - 1) * gap);
  const gridHeight = Math.max(0, rows * unitSize + (rows - 1) * gap);

  // Solid accent circle with crisp white symbol (matches both mobile white titlebar and desktop white rail)
  const railBtnStyle = {
    backgroundColor: bgColor,
    color: '#ffffff',
    boxShadow: 'none',
  };

  return (
    <div className="h-screen w-full flex flex-col md:flex-row overflow-hidden text-white relative">
      <style>{`
        .hide-scrollbar {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        @keyframes metroPanIn {
          from { opacity: 0; transform: translateX(36px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .metro-grid-enter {
          animation: metroPanIn 420ms cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>

      {/* Gallery Canvas */}
      <main ref={mainRef} className="flex-1 min-w-0 min-h-0 relative overflow-hidden order-2 md:order-1">
        <div
          ref={scrollRef}
          className={`hide-scrollbar h-full w-full overflow-y-auto md:overflow-x-auto md:overflow-y-hidden flex ${
            compact ? 'px-5 py-6 md:px-10 md:py-6' : 'px-8 py-10 md:px-14 md:py-14'
          }`}
        >
          <div className="metro-grid-enter relative shrink-0 my-auto" style={{ width: gridWidth, height: gridHeight }}>
            {TILES.map((tile, i) => {
              const p = pos[i];
              if (!p) return null;

              const style = {
                top: p.r * (unitSize + gap),
                left: p.c * (unitSize + gap),
                width: p.w * unitSize + (p.w - 1) * gap,
                height: p.h * unitSize + (p.h - 1) * gap,
              };

              return (
                <Tile
                  key={`${tile.id}-${i}`}
                  color={tile.color}
                  title={tile.label}
                  image={tile.image}
                  style={style}
                  onClick={() => setActiveTile(tile)}
                  caption={p.w * p.h > 1}
                  isNew={!!tile.isNew}
                  accent={bgColor}
                />
              );
            })}
          </div>
        </div>
      </main>

      {/* White Top Titlebar on Mobile -> White Right Sidebar Rail on Desktop */}
      <aside
        className={`order-1 md:order-2 shrink-0 z-30 flex items-center justify-between
          bg-white px-6 py-3
          md:flex-col md:justify-between
          ${compact ? 'md:w-16 md:py-4 md:px-0' : 'md:w-24 lg:w-28 md:py-8 md:px-0'}`}
      >
        <div className="flex items-center gap-4 md:flex-col md:gap-6">
          <RoundButton
            onClick={onBack}
            accent={bgColor}
            label="Back to Name"
            style={railBtnStyle}
            className={compact ? 'w-10 h-10' : 'w-11 h-11 md:w-12 md:h-12'}
          >
            <ArrowLeft24Regular className="text-xl" />
          </RoundButton>

          <h1
            className={`font-signpainter tracking-wider leading-none select-none transition-colors duration-300
              text-4xl
              ${compact ? 'md:text-4xl' : 'md:text-6xl'}`}
            style={{
              color: bgColor,
              writingMode: isDesktop ? 'vertical-rl' : undefined,
            }}
          >
            Gallery
          </h1>
        </div>

        <div className={`flex items-center md:flex-col ${compact ? 'gap-2.5' : 'gap-3 md:gap-4'}`}>
          <RoundButton
            onClick={() => setIsPickerOpen(true)}
            accent={bgColor}
            label="Change Background Color"
            style={railBtnStyle}
            className={compact ? 'w-10 h-10' : 'w-11 h-11 md:w-12 md:h-12'}
          >
            <Color24Regular className="text-xl" />
          </RoundButton>

          <RoundButton
            onClick={onNextSection}
            accent={bgColor}
            label="Next Section"
            style={railBtnStyle}
            className={`${compact ? 'w-10 h-10' : 'w-11 h-11 md:w-12 md:h-12'} group`}
          >
            <ChevronDown24Regular className="text-xl group-hover:translate-y-0.5 transition-transform" />
          </RoundButton>
        </div>
      </aside>

      {activeTile && <ImageViewer tile={activeTile} bgColor={bgColor} onClose={() => setActiveTile(null)} />}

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