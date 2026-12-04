// src/data/playlist.js
// Audio files go in:  public/audio/<id>.mp3
// Cover images go in: public/covers/<id>.png

export const TRACKS = [
  { id: 'BARBARA', title: 'Barbara', artist: 'liteshake', genre: 'Future Garage', duration: '1:14' },
  { id: 'CIRCUS', title: 'Circus', artist: 'liteshake', genre: 'Orchestral Trance', duration: '2:59' },
  { id: 'COLORFUL', title: 'Colorful !', artist: 'liteshake', genre: 'Color Bass', duration: '3:05' },
  { id: 'PONGGAME', title: 'Pong Game', artist: 'liteshake', genre: 'Trance', duration: '2:25' },
  { id: 'STARS', title: 'Stars', artist: 'liteshake', genre: 'Electronic', duration: '2:00' },
  { id: 'SUNSHINE', title: 'Sunshine', artist: 'liteshake', genre: 'Electro House', duration: '1:55' },
  { id: 'SUNSHINECAFFEINATED', title: 'Sunshine Caffeinated', artist: 'liteshake', genre: 'Complextro', duration: '1:55' },
];

export const getAudioUrl = (id) => `/audio/${id}.mp3`;
export const getCoverUrl = (id) => `/covers/${id}.jpg`;