import React, { useState } from 'react';
import { Dismiss24Regular, Speaker224Filled } from '@fluentui/react-icons';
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
    isPlaylistOpen,
    setIsPlaylistOpen,
    getCoverUrl,
  } = useMusic();

  return (
    <div className="fixed inset-0 z-50 overflow-hidden pointer-events-none">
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
      </aside>
    </div>
  );
}