/*
 * Landing page demo only. The screens are the app's own files; this file is
 * the only addition to them.
 *
 * One frame on the page plays the show (the window in the hero). Every other
 * frame is a mirror of it: a phone, the section editor, the computers of the
 * Network part. A mirror shows the show of the main frame and sends back what
 * the visitor does in it, so the whole page is one show.
 */
(function demoBridge() {
  'use strict';
  const app = globalThis.RcApp;
  const { state } = app;
  const params = new URLSearchParams(location.search);
  const isMirror = params.has('mirror') || params.has('phone');
  const framed = parent !== globalThis;
  const send = (message) => parent.postMessage({ rcDemo: true, ...message }, '*');
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const signature = () => JSON.stringify(state.songs);

  // The Guide button belongs to the live layer in the app.
  app.ACTIONS.guide = () => {
    state.guide.on = !state.guide.on;
    app.show.render();
  };

  if (params.get('role') === 'slave') {
    state.role = 'slave';
    state.followMode = 'all';
    state.peers = [{ id: 'main', name: 'Main rig', role: 'master', mode: 'all', ms: 4, ok: true }];
    state.found = [];
  }
  if (params.get('tab') && app.TABS.includes(params.get('tab'))) state.tab = params.get('tab');
  if (params.has('marker')) state.mode = 'edit';
  app.render();

  if (!framed) return;

  /** Takes the songs another frame sent in place of the ones here. */
  function takeSongs(songs) {
    state.songs.splice(0, state.songs.length, ...copy(songs));
    state.openSongs.clear();
    app.show.invalidate();
    if (state.tab === 'show') app.show.render();
  }

  /** The loop count on screen ("2/4"): only the main frame counts it. */
  const loopText = () => document.querySelector('#view-show em.loop')?.textContent || '';

  // ===== The main frame =====

  if (!isMirror) {
    let sent = '';
    let rev = 0;
    setInterval(() => {
      const place = app.locate(state.beat);
      const message = {
        type: 'state',
        beat: state.beat,
        playing: state.playing,
        counting: app.show.isCounting(),
        tempo: place.song.tempo,
        queued: state.queued,
        click: state.click,
        countIn: state.countIn,
        guideOn: state.guide.on,
        songIndex: place.songIndex,
        sectionIndex: place.sectionIndex,
        loop: loopText(),
      };
      // The songs travel only when they change: a rename, a loop, a new order.
      const now = signature();
      if (now !== sent) {
        sent = now;
        rev += 1;
        message.songs = copy(state.songs);
      }
      message.rev = rev;
      send(message);
    }, 60);

    addEventListener('message', (event) => {
      const data = event.data;
      if (!data || data.rcDemo !== true) return;
      if (data.type === 'hello') sent = '';
      if (data.type !== 'cmd') return;
      if (data.cmd === 'transport') app.show.transport(data.name);
      if (data.cmd === 'jump') app.show.jumpTo(data.song, data.section);
      if (data.cmd === 'act' && app.ACTIONS[data.name]) app.ACTIONS[data.name]();
      if (data.cmd === 'toggle')
        app.show.transport(state.playing || app.show.isCounting() ? 'stop' : 'play');
      if (data.cmd === 'songs') {
        takeSongs(data.songs);
        if (Number.isFinite(data.beat)) state.beat = data.beat;
        state.queued = null;
        app.show.update();
      }
    });
    return;
  }

  // ===== A mirror =====

  // What is asked here is done in the main frame.
  app.show.transport = (name) => send({ type: 'cmd', cmd: 'transport', name });
  app.show.jumpTo = (song, section) => send({ type: 'cmd', cmd: 'jump', song, section });
  for (const name of ['click', 'count-in', 'guide'])
    app.ACTIONS[name] = () => send({ type: 'cmd', cmd: 'act', name });

  let rev = -1;
  let synced = signature();
  let shown = '';
  let place = '';
  let touched = false;
  addEventListener('pointerdown', () => (touched = true), true);
  addEventListener('keydown', () => (touched = true), true);

  /** The Markers part: the editor of the section that plays, until touched. */
  function followWithEditor(data) {
    if (!params.has('marker') || touched) return;
    const key = `${data.songIndex}:${data.sectionIndex}`;
    if (key === place) return;
    place = key;
    app.show.openMarkerSheet(data.songIndex, data.sectionIndex);
  }

  addEventListener('message', (event) => {
    const data = event.data;
    if (!data || data.rcDemo !== true || data.type !== 'state') return;
    if (data.songs && data.rev !== rev) {
      rev = data.rev;
      takeSongs(data.songs);
      synced = signature();
    }
    const wasPlaying = state.playing;
    state.beat = data.beat;
    state.playing = data.playing;
    state.tempo = data.tempo;
    state.queued = data.queued;
    state.click = data.click;
    state.countIn = data.countIn;
    state.guide.on = data.guideOn;
    const key = `${data.click}${data.countIn}${data.guideOn}${data.playing}`;
    if (state.tab === 'show' && key !== shown) app.show.render();
    else if (wasPlaying !== data.playing) app.renderBar();
    shown = key;
    if (state.tab === 'show') {
      app.show.update();
      const loop = document.querySelector('#view-show em.loop');
      if (loop && data.loop && loop.textContent !== data.loop) {
        loop.lastChild.textContent = data.loop;
      }
    }
    followWithEditor(data);
  });

  // What is changed here (a marker saved, a song dragged) goes to the main
  // frame, and from there to every other mirror.
  setInterval(() => {
    const now = signature();
    if (now === synced) return;
    synced = now;
    send({ type: 'cmd', cmd: 'songs', songs: copy(state.songs), beat: state.beat });
  }, 150);

  send({ type: 'hello' });
})();
