/*
 * The page around the demo. The app in the hero plays a made-up show. Every
 * other app frame on the page mirrors it: this passes the show from the hero
 * to the mirrors, to the phone display, to the bar at the top, to the ribbon
 * and to the screens of the Network part, and passes back what the visitor
 * asks for anywhere.
 */
(function site() {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const main = $('frameApp');
  const display = $('frameDisplay');
  const mirrors = [...document.querySelectorAll('iframe.mirror')];
  const post = (frame, message) =>
    frame?.contentWindow?.postMessage({ rcDemo: true, ...message }, '*');
  const command = (message) => post(main, { type: 'cmd', ...message });

  const now = $('now');
  const nowSong = $('nowSong');
  const nowSection = $('nowSection');
  const nowBar = $('nowBar');
  const beatBlocks = [...now.querySelectorAll('.now-beats b')];
  const ribbon = $('ribbon');
  const ribbonScroll = $('ribbonScroll');
  const ribbonRead = $('ribbonRead');
  const liveWindows = [...document.querySelectorAll('.live')];

  // The Live drawing is laid out in its own pixels and scaled with its screen.
  const PX_PER_BEAT = 7;
  const HEAD_X = 220;
  const VIEW_PX = 766;
  const SLAVE_VIEW_PX = 549;
  const TRACKS = ['CLICK', 'CUES', 'DRUMS', 'PERC', 'BASS', 'KEYS', 'SYNTH', 'GTR', 'BGV', 'LTC'];

  let songs = null;
  let rev = -1;
  let total = 1;
  let head = null;
  let sectionButtons = [];
  let lives = [];
  let shownPlace = '';
  let autoStarted = false;

  // ===== The ribbon =====

  function buildRibbon() {
    const last = songs[songs.length - 1];
    total = last.start + last.beats;
    ribbon.innerHTML = '';
    sectionButtons = [];
    songs.forEach((song, songIndex) => {
      const block = document.createElement('div');
      block.className = 'song';
      block.style.setProperty('--c', song.color);
      // Wide enough to read the name; long songs get more.
      block.style.width = `${Math.max(song.beats * 1.1, 200)}px`;
      const name = document.createElement('div');
      name.className = 'song-name';
      name.innerHTML = `<i>${String(songIndex + 1).padStart(2, '0')}</i>`;
      const title = document.createElement('span');
      title.textContent = song.name;
      name.append(title);
      const sections = document.createElement('div');
      sections.className = 'sections';
      song.sections.forEach((section, sectionIndex) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.title = `${song.name} › ${section.name}`;
        button.setAttribute('aria-label', button.title);
        button.addEventListener('click', () =>
          command({ cmd: 'jump', song: songIndex, section: sectionIndex }),
        );
        button.addEventListener('pointerenter', () => {
          ribbonRead.textContent = button.title;
        });
        button.addEventListener('pointerleave', () => {
          ribbonRead.textContent = '';
        });
        sections.append(button);
        sectionButtons.push({ button, songIndex, sectionIndex, block });
      });
      block.append(name, sections);
      ribbon.append(block);
    });
    head = document.createElement('div');
    head.className = 'head';
    ribbon.append(head);
  }

  // The playhead sits inside the song it is in; songs are not drawn to scale.
  let userScrollAt = 0;
  function moveHead(beat) {
    const index = Math.max(0, songs.findIndex((s) => beat < s.start + s.beats));
    const song = songs[index === -1 ? songs.length - 1 : index];
    const block = ribbon.children[songs.indexOf(song)];
    if (!block || !head) return;
    const at = block.offsetLeft + Math.min(1, Math.max(0, (beat - song.start) / song.beats)) * block.offsetWidth;
    head.style.transform = `translateX(${at}px)`;
    // Follow the playhead, unless the visitor scrolled the strip a moment ago.
    if (performance.now() - userScrollAt > 5000) {
      const want = at - ribbonScroll.clientWidth * 0.3;
      if (Math.abs(ribbonScroll.scrollLeft - want) > ribbonScroll.clientWidth * 0.25 || at < ribbonScroll.scrollLeft)
        ribbonScroll.scrollTo({ left: Math.max(0, want), behavior: 'smooth' });
    }
  }
  const ribbonFrame = $('ribbonFrame');
  const edges = () => {
    const max = ribbonScroll.scrollWidth - ribbonScroll.clientWidth;
    ribbonFrame.classList.toggle('at-start', ribbonScroll.scrollLeft < 4);
    ribbonFrame.classList.toggle('at-end', ribbonScroll.scrollLeft > max - 4);
  };
  ribbonScroll.addEventListener('scroll', edges, { passive: true });
  window.addEventListener('resize', edges);
  setTimeout(edges, 300);
  const markUserScroll = () => { userScrollAt = performance.now(); };
  ribbonScroll.addEventListener('wheel', (event) => {
    markUserScroll();
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const max = ribbonScroll.scrollWidth - ribbonScroll.clientWidth;
    const next = ribbonScroll.scrollLeft + event.deltaY;
    if (next < 0 || next > max) return; // at the end: let the page scroll
    event.preventDefault();
    ribbonScroll.scrollLeft = next;
  }, { passive: false });
  ribbonScroll.addEventListener('touchstart', markUserScroll, { passive: true });
  // Drag with the mouse; a drag is not a click on a section.
  let drag = null;
  ribbonScroll.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { x: event.clientX, left: ribbonScroll.scrollLeft, moved: false };
  });
  window.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    drag.moved = true;
    markUserScroll();
    ribbonScroll.classList.add('dragging');
    ribbonScroll.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', () => {
    if (drag && drag.moved) {
      const stop = (e) => { e.stopPropagation(); e.preventDefault(); };
      ribbonScroll.addEventListener('click', stop, { capture: true, once: true });
    }
    drag = null;
    ribbonScroll.classList.remove('dragging');
  });

  // ===== Live on each screen of the Network part =====

  const clean = (text) =>
    String(text).replace(/[<>&"]/g, (sign) => `&#${sign.charCodeAt(0)};`);

  /** One waveform per track, four bars long, to repeat inside its clips. */
  const WAVES = (() => {
    let seed = 7;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const hit = (x, every, size, fade) => size * Math.exp(-(x % every) / fade);
    const shapes = {
      CLICK: (x) => (x % 7 < 1 ? (x % 28 < 1 ? 17 : 10) : x % 7 < 2 ? 4 : 0.4),
      CUES: (x) => (x >= 84 && x % 7 < 4 ? 6 + rnd() * 8 : 0.3),
      DRUMS: (x) =>
        Math.max(hit(x, 14, 18, 1.8), hit(x + 7, 14, 13, 2.4), hit(x, 3.5, 4, 1)) + rnd() * 1.5,
      PERC: (x) => hit(x, 1.75, 3 + rnd() * 6, 0.9) + 0.6,
      BASS: (x) => (x % 14 < 12 ? 12 - (x % 14) * 0.35 + rnd() * 2.5 : 1),
      KEYS: (x) => 7 + 4 * Math.sin(x / 9) + rnd() * 2.5,
      SYNTH: (x) => 5 + 3 * Math.sin(x / 18) + rnd(),
      GTR: (x) => hit(x, 3.5, 6 + rnd() * 9, 1.6) + 1,
      BGV: (x) => 0.5 + Math.sin((x / 56) * Math.PI) ** 2 * (8 + rnd() * 6),
      LTC: () => 11 + rnd() * 2,
    };
    const waves = {};
    for (const track of TRACKS) {
      let path = '';
      for (let x = 0; x < 112; x += 1) {
        const size = Math.min(19, shapes[track](x));
        path += `M${x + 0.5} ${(20 - size).toFixed(1)}V${(20 + size).toFixed(1)}`;
      }
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 112 40' preserveAspectRatio='none'><path d='${path}' stroke='#000'/></svg>`;
      waves[track] = `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
    }
    return waves;
  })();

  /** The sections of a song a track plays in, as [from, to) pairs. */
  function clipSpans(track, song, songIndex) {
    const count = song.sections.length;
    const span = (from, to) => (to > from ? [[from, to]] : []);
    if (track === 'DRUMS') return span(songIndex % 2 ? 1 : 0, count);
    if (track === 'PERC') return songIndex % 3 === 2 ? [] : span(1, count - 1);
    if (track === 'BASS') return span(songIndex % 2 ? 0 : 1, count);
    if (track === 'SYNTH') return span(songIndex % 2 ? 2 : 0, count);
    if (track === 'GTR') return span(songIndex % 3 ? 1 : 0, count);
    if (track === 'BGV')
      return song.sections.flatMap((section, index) =>
        /CHORUS/i.test(section.name) ? [[index, index + 1]] : [],
      );
    return [[0, count]];
  }

  /** Live's Arrangement with the set in it: locators on top, stems under. */
  function buildLives() {
    const px = (beats) => `${beats * PX_PER_BEAT}px`;
    const beatOf = (song, index) =>
      index < song.sections.length ? song.sections[index].start : song.start + song.beats;

    let ruler = '';
    for (let bar = 0; bar * 4 < total; bar += 4)
      ruler += `<span style="left:${px(bar * 4)}">${bar + 1}</span>`;

    // The names RC Setlist reads: "Song > Section", then "> Section".
    const locators = songs
      .map((song) =>
        song.sections
          .map((section, index) => {
            const name = index === 0 ? `${song.name} > ${section.name}` : `> ${section.name}`;
            return `<span class="${index === 0 ? 'song' : ''}" style="left:${px(section.start)};max-width:${px(section.beats)}">${clean(name)}</span>`;
          })
          .join(''),
      )
      .join('');

    const lanes = TRACKS.map((track) => {
      const clips = songs
        .map((song, songIndex) =>
          clipSpans(track, song, songIndex)
            .map(([from, to]) => {
              const start = beatOf(song, from);
              const width = (beatOf(song, to) - start) * PX_PER_BEAT - 1;
              return `<div class="l-clip" style="--c:${song.color || '#8a8a8a'};left:${px(start)};width:${width}px"><span>${clean(song.name)}_${track}</span><i></i></div>`;
            })
            .join(''),
        )
        .join('');
      return `<div class="l-lane" style='--w:${WAVES[track]}'>${clips}</div>`;
    }).join('');

    const names = TRACKS.map(
      (track, index) =>
        `<div class="l-th"><span>${track}</span><b>${index + 1}</b><em>S</em><u></u></div>`,
    ).join('');
    const overview = songs
      .map(
        (song) =>
          `<b style="--c:${song.color || '#8a8a8a'};flex:${song.beats} 1 0"></b>`,
      )
      .join('');

    lives = liveWindows.map((live) => {
      live.innerHTML = `
        <div class="window-bar"><i class="l-icon"></i><span>Tour 2027 - Ableton Live 12 Suite</span><span class="window-keys"><i></i><i></i><i></i></span></div>
        <div class="l-bar">
          <span class="l-box">Link</span><span class="l-box">Tap</span><span class="l-field" data-live="tempo"></span><span class="l-field">4 / 4</span>
          <span class="l-gap"></span>
          <span class="l-field l-pos" data-live="place"></span><span class="l-key l-play"></span><span class="l-key"></span><span class="l-key l-rec"></span>
          <span class="l-gap"></span>
          <span class="l-box">Key</span><span class="l-box">MIDI</span><span class="l-field">3 %</span>
        </div>
        <div class="l-over"><div class="l-over-set">${overview}</div><i></i></div>
        <div class="l-body">
          <div class="l-view">
            <div class="l-roll" style="width:${px(total)}">
              <div class="l-ruler">${ruler}</div>
              <div class="l-locs">${locators}</div>
              ${lanes}
              <div class="l-fill"></div>
              <div class="l-lane l-main"></div>
            </div>
            <i class="l-head"></i>
          </div>
          <div class="l-heads">
            <div class="l-set"><span class="l-box">Set</span><b></b><b></b></div>
            ${names}
            <div class="l-fill"></div>
            <div class="l-th l-main"><span>Main</span><em>1/2</em></div>
          </div>
        </div>
        <div class="l-foot"></div>`;
      return {
        live,
        roll: live.querySelector('.l-roll'),
        tempo: live.querySelector('[data-live="tempo"]'),
        place: live.querySelector('[data-live="place"]'),
        window: live.querySelector('.l-over > i'),
      };
    });
    for (const entry of lives) {
      const view = entry.live.closest('.master') ? VIEW_PX : SLAVE_VIEW_PX;
      entry.window.style.width = `${((view / PX_PER_BEAT / total) * 100).toFixed(2)}%`;
    }
  }

  /** Moves every Live window to where the show is. */
  function rollLives(data) {
    const tempo = Number(data.tempo).toFixed(2);
    const place = `${Math.floor(data.beat / 4) + 1}. ${Math.floor(data.beat % 4) + 1}. ${Math.floor((data.beat % 1) * 4) + 1}`;
    const left = `${Math.max(0, ((data.beat - HEAD_X / PX_PER_BEAT) / total) * 100).toFixed(2)}%`;
    const rolling = Boolean(data.playing || data.counting);
    for (const entry of lives) {
      entry.roll.style.transform = `translateX(${(HEAD_X - data.beat * PX_PER_BEAT).toFixed(1)}px)`;
      if (entry.tempo.textContent !== tempo) entry.tempo.textContent = tempo;
      if (entry.place.textContent !== place) entry.place.textContent = place;
      if (entry.window.style.left !== left) entry.window.style.left = left;
      entry.live.classList.toggle('rolling', rolling);
    }
  }

  function markPlace(data) {
    const key = `${rev}:${data.songIndex}:${data.sectionIndex}`;
    if (key === shownPlace) return;
    shownPlace = key;
    const song = songs[data.songIndex];
    nowSong.textContent = song.name;
    nowSection.textContent = song.sections[data.sectionIndex].name;
    document.documentElement.style.setProperty('--song', song.color || '#8a8a8a');
    for (const entry of sectionButtons) {
      const before =
        entry.songIndex < data.songIndex ||
        (entry.songIndex === data.songIndex && entry.sectionIndex < data.sectionIndex);
      const here = entry.songIndex === data.songIndex && entry.sectionIndex === data.sectionIndex;
      entry.button.classList.toggle('past', before);
      entry.button.classList.toggle('here', here);
      entry.block.classList.toggle('current', entry.songIndex === data.songIndex);
    }
  }

  // ===== What the app in the hero says =====

  function onState(data) {
    if (data.songs) {
      songs = data.songs;
      rev = data.rev;
      buildRibbon();
      buildLives();
    }
    if (!songs) return;
    markPlace(data);

    // Bars count from the top of the set, as in the app.
    const beatInBar = Math.floor(data.beat % 4);
    nowBar.textContent = `${Math.floor(data.beat / 4) + 1}.${beatInBar + 1}`;
    beatBlocks.forEach((block, index) => block.classList.toggle('on', index <= beatInBar));
    now.classList.toggle('playing', data.playing || data.counting);
    moveHead(data.beat);
    rollLives(data);

    // Every mirror gets the same show, with the songs as they are now.
    const forward = { ...data, songs, rev };
    post(display, forward);
    for (const mirror of mirrors) post(mirror, forward);

    // A page that sits still says nothing about a show: start it once.
    if (!autoStarted) {
      autoStarted = true;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!calm && !data.playing) setTimeout(() => command({ cmd: 'transport', name: 'play' }), 900);
    }
  }

  addEventListener('message', (event) => {
    const data = event.data;
    if (!data || data.rcDemo !== true) return;
    if (event.source === main.contentWindow) {
      if (data.type === 'state') onState(data);
      return;
    }
    // A mirror asks, the hero answers.
    if (data.type === 'cmd' && mirrors.some((mirror) => mirror.contentWindow === event.source))
      post(main, data);
  });

  // The hero sends its songs when they change; ask again if it loaded first.
  main.addEventListener('load', () => post(main, { type: 'hello' }));
  post(main, { type: 'hello' });

  now.addEventListener('click', () => command({ cmd: 'toggle' }));

  // ===== Which part of the page is on =====

  const links = [...document.querySelectorAll('[data-nav]')];
  const watch = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const link of links)
          link.setAttribute('aria-current', String(link.dataset.nav === entry.target.id));
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  links.forEach((link) => watch.observe($(link.dataset.nav)));

  // ===== Sizes =====

  // A window wider than the screen shrinks to fit it, the two windows beside
  // copy grow with the room, and what each monitor of the Network part shows
  // is scaled to the monitor.
  function fit() {
    const edge = parseFloat(getComputedStyle(document.querySelector('.part')).paddingLeft);
    const room = document.documentElement.clientWidth - 2 * edge;
    const root = document.documentElement.style;
    const whole = Math.min(1, room / 442);
    root.setProperty('--fit', String(whole));
    // Beside the copy, the hero shows the app in a 520px window, smaller than
    // life and a good deal taller than wide; where there is no room for that
    // it stays the narrow window at its own size. The editor in Markers
    // takes close to half of the column.
    let heroWide = 442;
    let heroZoom = whole;
    let heroTall = 560;
    let markZoom = whole;
    if (matchMedia('(min-width: 961px)').matches) {
      const tall = innerHeight - 135;
      const wide = Math.min(416, room * 0.36);
      if (wide >= 380) {
        heroWide = 520;
        heroZoom = wide / 520;
        heroTall = Math.round(Math.max(700, Math.min(920, tall / heroZoom - 32)));
      } else {
        heroZoom = 1;
        heroTall = Math.round(Math.max(560, Math.min(680, tall - 32)));
      }
      markZoom = Math.max(1, Math.min(1.12, (room * 0.45) / 442));
    }
    root.setProperty('--hd', String(heroWide));
    root.setProperty('--hz', heroZoom.toFixed(3));
    root.setProperty('--hh', `${heroTall}px`);
    root.setProperty('--mz', markZoom.toFixed(3));
    for (const screen of document.querySelectorAll('.screen')) {
      const box = getComputedStyle(screen);
      const wide = screen.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight);
      const tall = screen.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom);
      const desk = Number(box.getPropertyValue('--dw')) || 1326;
      screen.style.setProperty('--s', String(Math.max(wide / desk, (tall * 16) / 9 / desk)));
    }
  }
  addEventListener('resize', fit);
  addEventListener('load', fit);
  new ResizeObserver(fit).observe(document.querySelector('.rigs'));
  fit();

  // The latency between the computers moves a little, as on a real stage.
  const delays = [...document.querySelectorAll('[data-ms]')];
  setInterval(() => {
    for (const delay of delays)
      delay.textContent = `${Number(delay.dataset.ms) + Math.floor(Math.random() * 3)} ms`;
  }, 1000);
})();
