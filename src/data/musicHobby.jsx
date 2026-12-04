// src/data/musicHobby.js

export const GENRE_DEMOS = [
  {
    id: 'complextro',
    genre: 'COMPLEXTRO',
    track: 'SUNSHINECAFFEINATED (WIP)',
    bpm: '128 BPM',
    audio: '/demos/complextro.mp3',
    color: 'bg-metro-orange',
  },
  {
    id: 'color-bass',
    genre: 'Color Bass',
    track: 'COLORFUL (Chime Flip)',
    bpm: '150 BPM',
    audio: '/demos/color-bass.mp3',
    color: 'bg-metro-pink',
  },
  {
    id: 'electro-house',
    genre: 'Electro House',
    track: 'SUNSHINE (Club Mix)',
    bpm: '128 BPM',
    audio: '/demos/electro-house.mp3',
    color: 'bg-metro-red',
  },
  {
    id: 'techno',
    genre: 'Techno',
    track: 'ABYSS (Warehouse Dub)',
    bpm: '136 BPM',
    audio: '/demos/techno.mp3',
    color: 'bg-metro-purple',
  },
  {
    id: 'orchestral-trance',
    genre: 'Orchestral Trance',
    track: 'CIRCUS (Symphonic Edit)',
    bpm: '138 BPM',
    audio: '/demos/orchestral-trance.mp3',
    color: 'bg-metro-blue',
  },
  {
    id: 'future-garage',
    genre: 'Future Garage',
    track: 'BARBARA (2AM Demo)',
    bpm: '130 BPM',
    audio: '/demos/future-garage.mp3',
    color: 'bg-metro-teal',
  },
];

// Exact 4x6 Metro Mosaic matching your layout reference:
// Left 2 cols: three 2x2 tiles | Right 2 cols: one 2x2 tile + eight 1x1 tiles
export const SCREENSHOT_TILES = [
  // Left Column (2x2 stack)
  { id: 'ms1', label: 'FL Studio Patcher', c: 0, r: 0, w: 2, h: 2, color: 'bg-metro-red', image: '/music-shots/1.webp' },
  { id: 'ms2', label: 'Serum Sound Design', c: 0, r: 2, w: 2, h: 2, color: 'bg-metro-blue', image: '/music-shots/2.webp' },
  { id: 'ms3', label: 'Master Chain', c: 0, r: 4, w: 2, h: 2, color: 'bg-metro-orange', image: '/music-shots/3.webp' },

  // Right Top (2x2)
  { id: 'ms4', label: 'Arrangement View', c: 2, r: 0, w: 2, h: 2, color: 'bg-metro-green', image: '/music-shots/4.webp' },

  // Right Bottom (eight 1x1 tiles)
  { id: 'ms5', label: 'Bass Bus', c: 2, r: 2, w: 1, h: 1, color: 'bg-metro-purple', image: '/music-shots/5.webp' },
  { id: 'ms6', label: 'Vocal Chops', c: 3, r: 2, w: 1, h: 1, color: 'bg-metro-teal', image: '/music-shots/6.webp' },
  { id: 'ms7', label: 'Harmor Resynthesis', c: 2, r: 3, w: 1, h: 1, color: 'bg-metro-blue', image: '/music-shots/7.webp' },
  { id: 'ms8', label: 'Drum Rack', c: 3, r: 3, w: 1, h: 1, color: 'bg-metro-pink', image: '/music-shots/8.webp' },
  { id: 'ms9', label: 'OTT Stack', c: 2, r: 4, w: 1, h: 1, color: 'bg-metro-orange', image: '/music-shots/9.webp' },
  { id: 'ms10', label: 'Orchestral Strings', c: 3, r: 4, w: 1, h: 1, color: 'bg-metro-red', image: '/music-shots/10.webp' },
  { id: 'ms11', label: 'EQ Curve', c: 2, r: 5, w: 1, h: 1, color: 'bg-metro-teal', image: '/music-shots/11.webp' },
  { id: 'ms12', label: 'Stem Export', c: 3, r: 5, w: 1, h: 1, color: 'bg-metro-green', image: '/music-shots/12.webp' },
];