/*
 * Landing page demo only. The display is the app's own page; it expects a
 * WebSocket to the computer that runs the show. Here the socket is a stand-in
 * that takes the show from the page around the frame.
 */
(function demoSocket() {
  'use strict';
  // The page around the frame says which language it is in.
  const portuguese = new URLSearchParams(location.search).get('lang') === 'pt';
  globalThis.RcSetlistI18n.setLocale(portuguese ? 'pt-BR' : 'en');
  document.documentElement.lang = portuguese ? 'pt-BR' : 'en';

  let socket = null;
  let songs = null;
  let latest = null;

  const seconds = (beats, tempo) => (beats * 60) / tempo;

  function serverState(data) {
    return {
      songs: songs.map((song) => ({
        title: song.name,
        time: song.start,
        durationSeconds: seconds(song.beats, song.tempo),
        loopCount: null,
        autoStop: false,
        autoNext: false,
        sections: song.sections.map((section) => ({
          name: section.name,
          time: section.start,
          loopCount: null,
          autoStop: false,
          autoNext: false,
        })),
      })),
      activeSongIndex: data.songIndex,
      activeSectionIndex: data.sectionIndex,
      currentSongTime: data.beat,
      isPlaying: data.playing,
      tempo: data.tempo,
      metronome: data.click,
      totalDurationSeconds: songs.reduce((sum, song) => sum + seconds(song.beats, song.tempo), 0),
      signatureNumerator: 4,
      signatureDenominator: 4,
      loopActive: false,
    };
  }

  function lyricsOf(song) {
    const words = (globalThis.RcDemoLyrics || {})[song.name] || {};
    const lines = [];
    // Timed words: seconds from the first section of the song.
    if (words.lrc) {
      for (const [time, text] of words.lrc) lines.push({ time, text });
      return { type: 'lyrics', song: song.name, format: 'lrc', lines };
    }
    const seen = {};
    for (const section of song.sections) {
      // "NAME#n" is the nth section of that name; plain NAME is any of them.
      const nth = (seen[section.name] = (seen[section.name] ?? -1) + 1);
      const text = words[`${section.name}#${nth}`] || words[section.name];
      if (!text) continue;
      text.forEach((line, index) => {
        if (line) lines.push({ time: seconds(section.start - song.start + index * 4, song.tempo), text: line });
      });
    }
    return { type: 'lyrics', song: song.name, format: lines.length ? 'lrc' : 'none', lines };
  }

  class DemoSocket {
    constructor() {
      this.readyState = 1;
      socket = this;
      setTimeout(() => this.onopen?.(), 0);
    }
    send(raw) {
      const message = JSON.parse(raw);
      if (message.type === 'handshake') this.emit({ type: 'handshake_ack', stateVersion: 1, state: latest });
      if (message.type === 'get_lyrics' && latest) this.emit(lyricsOf(songs[latest.activeSongIndex]));
    }
    close() {}
    emit(payload) {
      setTimeout(() => this.onmessage?.({ data: JSON.stringify(payload) }), 0);
    }
  }
  DemoSocket.OPEN = 1;
  globalThis.WebSocket = DemoSocket;

  addEventListener('message', (event) => {
    const data = event.data;
    if (!data || data.rcDemo !== true || data.type !== 'state') return;
    if (data.songs) songs = data.songs;
    if (!songs) return;
    const first = latest === null;
    latest = serverState(data);
    if (!socket) return;
    socket.emit({ type: 'state', state: latest });
    if (first) socket.emit(lyricsOf(songs[latest.activeSongIndex]));
  });
})();
