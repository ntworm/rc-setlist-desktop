// Copyright (c) 2026 Gabriel Worm
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Source: https://github.com/ntworm/ableton-rc-setlist

/*
 * The show the landing page demo plays: twelve made-up songs, every section
 * 16 beats long. Same shape as app-mock.js of the app. The screens read this object and
 * nothing else, so the real state of the server replaces it in one place.
 */
(function appMock(globalScope) {
  'use strict';

  const BEATS_PER_SECTION = 16;
  // The tempo each song carries in its marker.
  const TEMPOS = [104, 96, 120, 112, 88, 128, 110, 100, 116, 84, 124, 92];

  const SONGS = [
    ['MILE NINE', ['INTRO', 'VERSE', 'CHORUS', 'VERSE II', 'CHORUS', 'OUTRO']],
    ['GLASS FERRY', ['INTRO', 'VERSE', 'PRE-CHORUS', 'CHORUS', 'GUITAR SOLO', 'END']],
    ['NORTH WINDOW', ['INTRO', 'VERSE', 'CHORUS', 'SYNTH', 'VAMP']],
    [
      'PAPER RADIO',
      ['INTRO', 'BAND IN', 'VERSE I', 'CHORUS I', 'KEYS', 'VERSE II', 'CHORUS II', 'SAX SOLO'],
    ],
    ['LOW TIDE CITY', ['INTRO', 'VERSE', 'CHORUS', 'BRIDGE', 'CHORUS']],
    ['COPPER SUN', ['INTRO', 'VERSE', 'CHORUS', 'SOLO']],
    ['SLOW ELEVATOR', ['INTRO', 'VERSE', 'CHORUS', 'OUTRO']],
    ['SECOND WIND', ['INTRO', 'VERSE', 'CHORUS', 'VERSE II', 'CHORUS', 'OUTRO']],
    ['QUIET MOTORS', ['INTRO', 'VERSE', 'CHORUS', 'BRIDGE', 'CHORUS']],
    ['HARBOUR LIGHTS', ['INTRO', 'VERSE', 'PRE-CHORUS', 'CHORUS', 'OUTRO']],
    ['NINE VOLT HEART', ['INTRO', 'VERSE', 'CHORUS', 'SOLO', 'CHORUS']],
    ['LAST BUS HOME', ['INTRO', 'VERSE', 'CHORUS']],
  ];

  /** Builds the songs with the beat where each section starts. */
  function buildSongs() {
    let beat = 0;
    return SONGS.map(([name, sectionNames], index) => {
      const start = beat;
      const sections = sectionNames.map((sectionName) => {
        const section = { name: sectionName, start: beat, beats: BEATS_PER_SECTION };
        beat += BEATS_PER_SECTION;
        return section;
      });
      return { name, tempo: TEMPOS[index], start, beats: beat - start, sections };
    });
  }

  const songs = buildSongs();
  // What the markers of the real set carry, to be seen: loops (a number of
  // times or forever), a stop, a click and a skipped section.
  songs[0].sections[5].loop = 4;
  songs[1].sections[0].click = true;
  songs[2].sections[4].loop = 4;
  songs[2].sections[4].stop = true;
  songs[3].sections[4].loop = 'inf';
  songs[3].sections[7].loop = 2;
  songs[3].sections[7].stop = true;
  songs[6].sections[3].skip = true;

  const state = {
    tab: 'show',
    // The app opens in Edit mode; Show keeps the song that plays on top.
    mode: 'show',
    locked: false,
    liveConnected: true,
    peerAlert: false,
    playing: false,
    tempo: TEMPOS[1],
    beat: songs[1].sections[1].start,
    queued: null,
    quantization: '1',
    // The guide track the Guide button mutes: chosen in Settings by name.
    guide: { track: 'GUIDE', tracks: ['DRUMS', 'BASS', 'GUIDE', 'CLICK'], found: true, on: true },
    click: false,
    countIn: true,
    openSongs: new Set(),
    songs,
    activeSetlist: 'main',
    setlists: [
      { id: 'main', name: 'Main Setlist', songs: 12, seconds: 596 },
      { id: 'festival', name: 'Festival 40 min', songs: 6, seconds: 322 },
      { id: 'acustico', name: 'Acoustic', songs: 4, seconds: 196 },
    ],
    deletedSetlists: [{ id: 'ensaio', name: 'November rehearsal', songs: 8, seconds: 401 }],
    packages: [
      { name: 'Main Setlist.rcsetlist', date: '2026-11-30' },
      { name: 'Festival 40 min.rcsetlist', date: '2026-11-21' },
    ],
    packagesDir: 'C:\\Users\\You\\AppData\\Roaming\\RC Setlist\\packages',
    server: { running: true, port: 4454, caPort: 4455, bridge: 'RC Bridge 1.0.0' },
    addresses: [
      { ip: '192.168.0.12', label: 'Wi-Fi' },
      { ip: '10.0.0.5', label: 'Ethernet' },
    ],
    address: '192.168.0.12',
    phone: {
      control: 'https://192.168.0.12:4454/setlist',
      display: 'https://192.168.0.12:4454/performance',
    },
    version: '1.0.0',
    qrTarget: 'control',
    certOpen: false,
    autoStart: true,
    writeTempo: false,
    role: 'master',
    followMode: 'all',
    peers: [
      { id: 'yuri', name: 'Keys rig', role: 'slave', mode: 'all', ms: 4, ok: true },
      { id: 'palco', name: 'Stage PC', role: 'slave', mode: 'transport', ms: 7, ok: true },
    ],
    found: [{ id: 'caio', name: 'FOH laptop', ip: '192.168.0.31' }],
    link: { on: true, peers: 2, startStop: true },
    midi: [
      ['show.play', 'C1 · channel 1'],
      ['show.stop', 'C#1 · channel 1'],
      ['show.nextSection', 'D1 · channel 1'],
      ['show.prevSection', ''],
      ['show.nextSong', 'E1 · channel 1'],
      ['show.prevSong', ''],
    ],
    keys: [
      ['show.play', 'Space'],
      ['show.stop', 'Esc'],
      ['show.nextSection', '→'],
      ['show.prevSection', '←'],
      ['show.nextSong', '↓'],
      ['show.prevSong', '↑'],
    ],
  };

  globalScope.RcMock = { state, BEATS_PER_SECTION };
})(globalThis);
