// Copyright (c) 2026 Gabriel Worm
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Source: https://github.com/ntworm/ableton-rc-setlist

/*
 * The show the landing page demo plays: the Soprü Live set, read from the
 * locators of its Live set (tools/gen_sopru_set.py writes sopru-set.js). Every
 * section keeps the length between its locators and every song the tempo that
 * covers most of it. Same shape as app-mock.js of the app. The screens read
 * this object and nothing else, so the real state of the server replaces it
 * in one place.
 */
(function appMock(globalScope) {
  'use strict';

  const BEATS_PER_SECTION = 16;

  /** Builds the songs with the beat where each section starts. */
  function buildSongs() {
    let beat = 0;
    return globalScope.SopruSet.map(({ name, tempo, sections: parts }) => {
      const start = beat;
      const sections = parts.map(({ name: sectionName, beats, ...flags }) => {
        const section = { name: sectionName, start: beat, beats, ...flags };
        beat += beats;
        return section;
      });
      return { name, tempo, start, beats: beat - start, sections };
    });
  }

  const songs = buildSongs();
  const seconds = (list) => Math.round(list.reduce((sum, song) => sum + (song.beats * 60) / song.tempo, 0));
  // Loops (a number of times or forever), a stop, a click and a skipped
  // section are in the set where its markers say so (tools/gen_sopru_set.py).
  const opening = songs.slice(0, 8);
  const startSong = songs[1];

  const state = {
    tab: 'show',
    // The app opens in Edit mode; Show keeps the song that plays on top.
    mode: 'show',
    locked: false,
    liveConnected: true,
    peerAlert: false,
    playing: false,
    tempo: startSong.tempo,
    beat: startSong.sections[1].start,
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
      { id: 'main', name: 'Soprü live set', songs: songs.length, seconds: seconds(songs) },
      { id: 'short', name: 'Short set', songs: opening.length, seconds: seconds(opening) },
    ],
    deletedSetlists: [],
    packages: [
      { name: 'Soprü live set.rcsetlist', date: '2026-12-04' },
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
