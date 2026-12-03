import React, { useState } from 'react';
import {
  Dismiss24Regular,
  Speaker224Filled,
  SpeakerMute24Filled,
} from '@fluentui/react-icons';
import { useMusic } from '../context/MusicContext';

function TrackThumb({ src, alt, bgColor }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-hidden="true"
        className="w-14 h-14 shrink-0 flex items-center justify-center text-white font-sans font-bold text-lg tracking-wider select-none shadow-sm transition-colors duration-300"
        style={{ backgroundColor: bgColor }}
      >
        ID
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="w-14 h-14 object-cover shrink-0 shadow-sm"
    />
  );
}

export default function PlaylistDrawer({ bgColor }) {
  const {
    tracks,
    currentIndex,
    isPlaying,
    selectTrack,
    volume,
    setVolume,
    isPlaylistOpen,
    setIsPlaylistOpen,
    getCoverUrl,
  } = useMusic();

  const [prevVolume, setPrevVolume] = useState(1);

  const handleMuteToggle = () => {
    if (volume > 0) {
      setPrevVolume(volume);
      setVolume(0);
    } else {
      setVolume(prevVolume || 1);
    }
  };

  const volumePct = Math.round(volume * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden pointer-events-none">
      <style>{`
        .playlist-vol-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 24px;
          background: transparent;
          cursor: pointer;
        }
        .playlist-vol-slider:focus { outline: none; }
        .playlist-vol-slider::-webkit-slider-runnable-track {
          height: 4px;
          background: linear-gradient(
            to right,
            var(--accent, #262626) 0%,
            var(--accent, #262626) var(--fill, 100%),
            rgba(0, 0, 0, 0.16) var(--fill, 100%),
            rgba(0, 0, 0, 0.16) 100%
          );
        }
        .playlist-vol-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 15px;
          height: 15px;
          margin-top: -5.5px;
          border-radius: 9999px;
          background: #ffffff;
          border: 3.5px solid var(--accent, #262626);
        }
        .playlist-vol-slider::-moz-range-track {
          height: 4px;
          background: rgba(0, 0, 0, 0.16);
        }
        .playlist-vol-slider::-moz-range-progress {
          height: 4px;
          background: var(--accent, #262626);
        }
        .playlist-vol-slider::-moz-range-thumb {
          width: 15px;
          height: 15px;
          border-radius: 9999px;
          background: #ffffff;
          border: 3.5px solid var(--accent, #262626);
        }
      `}</style>

      {/* Backdrop */}
      <div
        onClick={() => setIsPlaylistOpen(false)}
        className={`absolute inset-0 bg-black/45 transition-opacity duration-300 ${
          isPlaylistOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Right Slide-Out Playlist Panel */}
      <aside
        className={`absolute top-0 right-0 h-full w-full sm:w-[360px] bg-[#ececec] text-[#1a1a1a] flex flex-col shadow-2xl pointer-events-auto transition-transform duration-300 ease-out ${
          isPlaylistOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-6 pt-7 pb-5 flex items-center justify-between border-b border-black/10 shrink-0">
          <h2 className="text-3xl font-bold tracking-wider uppercase text-[#1a1a1a] font-sans">
            PLAYLIST
          </h2>
          <button
            type="button"
            onClick={() => setIsPlaylistOpen(false)}
            aria-label="Close Playlist"
            className="w-10 h-10 rounded-full flex items-center justify-center text-white transition-transform hover:scale-105 cursor-pointer"
            style={{ backgroundColor: bgColor }}
          >
            <Dismiss24Regular className="text-xl" />
          </button>
        </div>

        {/* Track List */}
        <div className="flex-1 overflow-y-auto divide-y divide-black/5">
          {tracks.map((track, idx) => {
            const active = idx === currentIndex;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => selectTrack(idx)}
                className={`w-full px-5 py-3.5 flex items-center gap-3.5 text-left transition-colors cursor-pointer ${
                  active ? 'bg-black/10' : 'hover:bg-black/5'
                }`}
              >
                {/* Playing indicator */}
                <div className="w-5 flex items-center justify-center shrink-0" style={{ color: bgColor }}>
                  {active ? (
                    <Speaker224Filled className={`text-lg ${isPlaying ? 'animate-pulse' : 'opacity-60'}`} />
                  ) : (
                    <span className="text-xs font-mono text-black/40">{idx + 1}</span>
                  )}
                </div>

                {/* Cover Thumbnail or "ID" Accent Square */}
                <TrackThumb src={getCoverUrl(track.id)} alt={track.title} bgColor={bgColor} />

                {/* Title & Genre */}
                <div className="flex-1 min-w-0">
                  <div
                    className="font-sans font-bold text-base truncate"
                    style={active ? { color: bgColor } : undefined}
                  >
                    {track.title}
                  </div>
                  <div className="font-sans text-sm text-black/60 truncate">
                    {track.genre}
                  </div>
                </div>

                {/* Duration */}
                <span className="text-sm font-sans text-black/70 tabular-nums shrink-0">
                  {track.duration}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Volume Control Bar */}
        <div className="px-6 py-4 bg-white border-t border-black/10 flex items-center gap-3.5 shrink-0">
          <button
            type="button"
            onClick={handleMuteToggle}
            aria-label={volume === 0 ? 'Unmute' : 'Mute'}
            className="p-1.5 rounded-full transition-transform hover:scale-105 cursor-pointer shrink-0"
            style={{ color: bgColor }}
          >
            {volume === 0 ? (
              <SpeakerMute24Filled className="text-2xl" />
            ) : (
              <Speaker224Filled className="text-2xl" />
            )}
          </button>

          <input
            type="range"
            className="playlist-vol-slider"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            style={{ '--fill': `${volumePct}%`, '--accent': bgColor }}
            aria-label="Volume"
          />

          <span className="w-11 text-right text-sm font-sans font-semibold text-black/70 tabular-nums shrink-0">
            {volumePct}%
          </span>
        </div>
      </aside>
    </div>
  );
}