import React, { useState } from 'react';
import { MusicNote224Filled } from '@fluentui/react-icons';
import ParallaxBackground from './components/ParallaxBackground';
import SplashArt from './components/SplashArt';
import SplashScreen from './components/SplashScreen';
import PageOne from './pages/PageOne';
import PageThree from './pages/PageThree';
import EmptySection from './pages/EmptySection';
import RoundButton from './components/RoundButton';
import PlaylistDrawer from './components/PlaylistDrawer';
import { MusicProvider, useMusic } from './context/MusicContext';

const VIEWS = ['splash', 'page1', 'page2', 'page3'];

function AppShell() {
  const [view, setView] = useState('splash');
  const [bgColor, setBgColor] = useState('#333333');
  const { isPlaying, setIsPlaylistOpen } = useMusic();

  const currentIdx = VIEWS.indexOf(view);
  const slideClass = (targetView) => {
    const idx = VIEWS.indexOf(targetView);
    if (idx === currentIdx) return 'translate-y-0';
    return idx < currentIdx ? '-translate-y-full' : 'translate-y-full';
  };

  return (
    <div className="w-full h-screen overflow-hidden text-white selection:bg-metro-teal relative">
      <ParallaxBackground bgColor={bgColor} />

      {/* Splash video + subtitle */}
      <div
        className={`absolute inset-0 w-full h-full pointer-events-none mix-blend-screen transition-transform duration-700 ease-in-out ${slideClass('splash')}`}
      >
        <SplashArt />
      </div>

      {/* Splash controls */}
      <div
        className={`absolute inset-0 w-full h-full transition-transform duration-700 ease-in-out ${slideClass('splash')}`}
      >
        <SplashScreen
          bgColor={bgColor}
          setBgColor={setBgColor}
          onEnter={() => setView('page1')}
        />
      </div>

      {/* Page 1: Gallery */}
      <div
        className={`absolute inset-0 w-full h-full transition-transform duration-700 ease-in-out ${slideClass('page1')}`}
      >
        <PageOne
          bgColor={bgColor}
          setBgColor={setBgColor}
          onNextSection={() => setView('page2')}
          onBack={() => setView('splash')}
        />
      </div>

      {/* Page 2: Music Player */}
      <div
        className={`absolute inset-0 w-full h-full transition-transform duration-700 ease-in-out ${slideClass('page2')}`}
      >
        <PageThree
          bgColor={bgColor}
          setBgColor={setBgColor}
          onBack={() => setView('page1')}
          onNextSection={() => setView('page3')}
        />
      </div>

      {/* Page 3: About / Contact */}
      <div
        className={`absolute inset-0 w-full h-full transition-transform duration-700 ease-in-out ${slideClass('page3')}`}
      >
        <EmptySection
          bgColor={bgColor}
          setBgColor={setBgColor}
          onBack={() => setView('page2')}
        />
      </div>

      {/* Global Quick-Access Music / Playlist Button when outside the Music page */}
      {view !== 'page2' && (
        <div className="fixed bottom-8 left-8 z-40 flex items-center gap-3">
          <RoundButton
            onClick={() => setIsPlaylistOpen(true)}
            accent={bgColor}
            label="Open Music Playlist"
            className="w-12 h-12 md:w-14 md:h-14 shrink-0"
          >
            <MusicNote224Filled className={`text-xl md:text-2xl ${isPlaying ? 'animate-bounce' : ''}`} />
          </RoundButton>
          {view === 'splash' && (
            <span
              aria-hidden="true"
              className="font-bold text-sm md:text-base tracking-wider uppercase text-white/90 drop-shadow select-none pointer-events-none whitespace-nowrap"
            >
              &lt;-- MUSIC
            </span>
          )}
        </div>
      )}

      {/* Global Playlist Slide-Out Panel */}
      <PlaylistDrawer
        bgColor={bgColor}
        onOpenMusicPlayer={() => {
          setIsPlaylistOpen(false);
          setView('page2');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <MusicProvider>
      <AppShell />
    </MusicProvider>
  );
}
