// Copyright (c) 2026 Gabriel Worm
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Source: https://github.com/ntworm/ableton-rc-setlist

/*
 * The Show page: what plays now, the songs of the set, the sheet that edits a
 * marker and the mock playback that moves the show by itself.
 */
(function appShow() {
  'use strict';

  const {
    state,
    BEATS_PER_BAR,
    $,
    esc,
    clock,
    fmtTempo,
    songSeconds,
    secondsAt,
    ICON,
    LIVE_COLORS,
    t,
    seg,
    locate,
    totalBeats,
    nextSectionOf,
    openSheet,
    renderBar,
  } = globalThis.RcApp;

  let shownPlace = '';
  let loopIter = 1;
  let currentClosed = false;
  let counting = 0;
  let countTotal = 0;
  let countTimer;
  let beatFlash = null;
  let barFlash = null;
  let lastBeat = -1;
  let lastTick = performance.now();

  // ===== The frame of the page =====

  /** Whether the sections of a song are on screen. */
  function isSongOpen(index, currentIndex) {
    // Show mode: the sections of the song that plays, and only those.
    if (state.mode === 'show') return index === currentIndex;
    if (index === currentIndex) return !currentClosed;
    return state.openSongs.has(index);
  }

  /** Whether this computer is a slave that follows the master. */
  const isFollowing = () => state.role === 'slave' && state.followMode !== 'independent';

  /**
   * The Guide button: lit while the guide track sounds. Without a guide track
   * it is dim, and a tap says where to choose one.
   */
  function guideAttrs() {
    const guide = state.guide || {};
    const ready = Boolean(guide.track) && guide.found;
    const title = ready ? t('show.guideHint') : t('show.guideNone');
    return `aria-pressed="${String(ready && guide.on === true)}" data-ready="${String(ready)}" title="${title}"`;
  }

  /** The buttons of the transport, in the order they sit. */
  function transportButtons() {
    return [
      ['prevSong', 'tr', true],
      ['prevSection', 'tr', true],
      ['play', 'tr play', false],
      ['stop', 'tr stop', true],
      ['nextSection', 'tr', true],
      ['nextSong', 'tr', true],
    ]
      .map(
        ([name, cls, hold]) =>
          `<button type="button" class="${cls}" data-transport="${name}" ${hold ? 'data-hold' : ''} title="${t(`show.${name}`)}" aria-label="${t(`show.${name}`)}" ${state.locked || isFollowing() ? 'disabled' : ''}>${hold ? '<span class="hold"></span>' : ''}${ICON[name]}</button>`,
      )
      .join('');
  }

  /** The whole Show page as one string of markup. */
  function showFrame() {
    const off = state.locked ? 'disabled' : '';
    return `
      <section class="now" aria-live="off">
        <div class="now-main">
          <div class="now-top">
            <div class="now-song" id="nowSong"></div>
            <div class="now-clock" title="${t('show.songClock')}"><b id="roTime"></b><span id="roTotal"></span></div>
          </div>
          <div class="now-bottom">
            <div class="now-section" id="nowSection"></div>
            <div class="now-show" title="${t('show.setClock')}"><b id="setTime"></b><span id="setTotal"></span></div>
          </div>
        </div>
        <div class="readouts">
          <div class="ro" id="bpmCell"><b id="roBpm"></b><span>BPM</span></div>
          <div class="ro" title="${t('show.bar')}"><b id="roBar"></b><span class="beats" id="roBeats"><i></i><i></i><i></i><i></i></span></div>
        </div>
      </section>
      <div class="progress" id="progress"><i id="nowProgress"></i><div id="progressTicks"></div></div>
      <div class="scroll" id="songList"></div>
      <div id="showAlert"></div>
      ${showControls(off)}`;
  }

  /** The options row and the transport: always at the foot of Show. */
  function showControls(off) {
    return `<div class="options">
        <button type="button" class="opt" data-act="guide" ${guideAttrs()} ${off}>${t('show.guide')}</button>
        <button type="button" class="opt" data-act="click" aria-pressed="${String(state.click)}" ${off}>${t('show.click')}</button>
        <button type="button" class="opt" data-act="count-in" aria-pressed="${String(state.countIn)}" ${off}>${t('show.countIn')}</button>
        <button type="button" class="opt icon" data-act="refresh" title="${t('show.refresh')}" aria-label="${t('show.refresh')}" ${off}>${ICON.refresh}</button>
      </div>
      <nav class="transport">${transportButtons()}</nav>`;
  }

  /**
   * What the window shows until Live answers: the three steps that connect
   * it, with the RC Bridge one button away in the app window.
   */
  function firstSteps() {
    const install = globalThis.rcDesktop
      ? `<button type="button" class="btn" data-act="install-bridge">${t('cfg.bridgeInstall')}</button>`
      : '';
    return `<div class="empty steps-empty"><h2>${t('show.noLive.title')}</h2>
      <ol class="first-steps">
        <li><b>${t('show.step1')}</b>${install}</li>
        <li><b>${t('show.step2')}</b><span>${t('show.step2sub')}</span></li>
        <li><b>${t('show.step3')}</b><span>${t('show.step3sub')}</span></li>
      </ol>
      <p>${t('show.noLive.body')}</p></div>`;
  }

  /** Draws the frame of the Show page; the parts that move are filled after. */
  function renderShow() {
    const view = $('#view-show');
    document.body.classList.toggle('mode-show', state.mode === 'show');
    document.body.classList.toggle('mode-edit', state.mode === 'edit');
    // Until the server's first answer (licence, Live), nothing flashes by.
    if (globalThis.RcLive && !globalThis.RcLive.appKnown) {
      view.innerHTML = '';
      return;
    }
    if (!state.liveConnected) {
      view.innerHTML = firstSteps();
      return;
    }
    if (!state.songs.length) {
      // A set with no markers still plays: the transport stays where it always is.
      view.innerHTML = `<div class="scroll"><div class="empty"><h2>${t('show.noSongs.title')}</h2><p>${t('show.noSongs.body')}</p></div></div>${showControls(state.locked ? 'disabled' : '')}`;
      return;
    }
    view.innerHTML = showFrame();
    shownPlace = '';
    renderAlert();
    updateShow(true);
  }

  /** The one line of trouble above the controls, when there is trouble. */
  function renderAlert() {
    const box = $('#showAlert');
    if (!box) return;
    const down = state.peers.find((peer) => !peer.ok);
    if (down) {
      box.innerHTML = `<button type="button" class="alert danger" data-act="tab" data-arg="network"><span class="dot"></span><span>${esc(down.name)} ${t('show.peerDown')}</span>${ICON.right}</button>`;
    } else if (isFollowing()) {
      box.innerHTML = `<button type="button" class="alert" data-act="tab" data-arg="network"><span class="dot warn"></span><span>${t('show.slave')}</span>${ICON.right}</button>`;
    } else {
      box.innerHTML = '';
    }
  }

  // ===== The songs of the set =====

  /** The marks a section carries on its cell: loop, click, stop, skip. */
  function sectionTags(section) {
    let tag = '';
    if (section.loop) {
      const times = section.loop === 'inf' ? '∞' : section.loop;
      tag += `<span class="loop" title="${t('show.loop')}">${ICON.loop}${times}</span>`;
    }
    if (section.click) tag += ICON.clickTag;
    if (section.skip) tag += ICON.skipTag;
    if (section.stop) tag += ICON.stopTag;
    return tag ? `<span class="tag">${tag}</span>` : '';
  }

  /** The loop of the section that plays, as "2/4" or forever. */
  function loopNow(section) {
    if (!section.loop) return '';
    const count = section.loop === 'inf' ? '∞' : `${loopIter}/${section.loop}`;
    return `<em class="loop">${ICON.loop}${count}</em>`;
  }

  /** Marks where each section of the song starts on the progress bar. */
  function renderTicks(song) {
    const ticks = song.sections
      .slice(1)
      .map(
        (section) => `<i style="left:${((section.start - song.start) / song.beats) * 100}%"></i>`,
      )
      .join('');
    $('#progressTicks').innerHTML = ticks;
  }

  /** Whether the cell of a section is the one that plays. */
  function isHere(index, sectionIndex, place) {
    return index === place.songIndex && sectionIndex === place.sectionIndex;
  }

  /** Whether the cell of a section is already past. */
  function isPast(index, sectionIndex, place) {
    if (index < place.songIndex) return true;
    return index === place.songIndex && sectionIndex < place.sectionIndex;
  }

  /** Whether a jump waits for this section. */
  function isQueued(index, sectionIndex) {
    const queued = state.queued;
    return Boolean(queued) && queued.song === index && queued.section === sectionIndex;
  }

  /** The class of a section cell: where it is, and what it carries. */
  function sectionClasses(section, index, sectionIndex, place) {
    const cls = ['section'];
    if (isHere(index, sectionIndex, place)) cls.push('here');
    else if (isPast(index, sectionIndex, place)) cls.push('past');
    if (isQueued(index, sectionIndex)) cls.push('queued');
    if (section.skip) cls.push('skip');
    if (section.color) cls.push('tinted');
    return cls.join(' ');
  }

  /** One section of a song, as a button with its marks. */
  function sectionRow(section, index, sectionIndex, place) {
    const tag = sectionTags(section);
    const tint = section.color ? `style="--c:${section.color}"` : '';
    const cls = sectionClasses(section, index, sectionIndex, place);
    return `<button type="button" class="${cls}" ${tint} data-act="jump" data-arg="${index}:${sectionIndex}"><span>${esc(section.name)}</span>${tag}</button>`;
  }

  /** The sections of a song, when they are open. */
  function sectionsBlock(song, index, place) {
    const rows = song.sections
      .map((section, sectionIndex) => sectionRow(section, index, sectionIndex, place))
      .join('');
    return `<div class="sections">${rows}</div>`;
  }

  /** The line of a song: number, name, tempo, time and the grip. */
  function songLine(song, index, open, isEdit) {
    const grip = isEdit
      ? `<span class="song-grip" title="${t('set.drag')}">${ICON.dots}</span>`
      : '';
    const fold = isEdit
      ? `<button type="button" class="song-fold" data-act="fold" data-arg="${index}" title="${t('show.sections')}" aria-label="${t('show.sections')}" aria-expanded="${String(open)}">${ICON.down}</button>`
      : '';
    return `
          <div class="song-row" data-act="jump" data-arg="${index}:0" ${isEdit ? `draggable="true" data-drag="${index}"` : ''}>
            ${grip}
            <span class="song-n">${String(index + 1).padStart(2, '0')}</span>
            <span class="song-name">${esc(song.name)}</span>
            ${isEdit ? `<span class="song-bpm">${fmtTempo(song.tempo)}</span>` : ''}
            <span class="song-time">${clock(songSeconds(song))}</span>
            ${fold}
          </div>`;
  }

  /** One song of the set: its line, and the sections when they are open. */
  function songRow(song, index, place) {
    const open = isSongOpen(index, place.songIndex);
    const classes = ['song'];
    if (index === place.songIndex) classes.push('current');
    if (index < place.songIndex) classes.push('done');
    if (open) classes.push('open');
    const sections = open ? sectionsBlock(song, index, place) : '';
    const isEdit = state.mode === 'edit';
    if (song.color) classes.push('tinted');
    const tint = song.color ? `style="--c:${song.color}"` : '';
    return `<div class="${classes.join(' ')}" ${tint} data-song="${index}">${songLine(song, index, open, isEdit)}${sections}</div>`;
  }

  /** Draws the songs and the sections of the open ones. */
  function renderSongs(place) {
    const list = $('#songList');
    if (!list) return;
    list.innerHTML = state.songs.map((song, index) => songRow(song, index, place)).join('');
  }

  // ===== What moves on the page =====

  /** The bar and beat readout, and the dot of the beat that sounds. */
  /** With Live, the bar and beat are Live's own, not the place in the setlist. */
  function liveBeat() {
    const real = globalThis.RcLive?.realBeat?.();
    return {
      isLive: typeof real === 'number',
      beatNow: typeof real === 'number' ? real : state.beat,
      perBar: globalThis.RcLive?.server?.signatureNumerator || BEATS_PER_BAR,
    };
  }

  /** With Live, the cells flash when Live's playhead crosses a beat. */
  function flashLiveBeat(beatNow, beatInBar) {
    const whole = Math.floor(beatNow);
    if (whole === lastBeat) return;
    lastBeat = whole;
    flashBeat(beatInBar === 0);
  }

  function updateBeat() {
    const isCounting = counting > 0;
    const { isLive, beatNow, perBar } = liveBeat();
    // The count starts on a bar line, so its beats sit in the bar by index.
    const beatInBar = isCounting ? (countTotal - counting) % perBar : Math.floor(beatNow % perBar);
    const bar = Math.floor(beatNow / perBar) + 1;
    if (isLive && state.playing && !isCounting) flashLiveBeat(beatNow, beatInBar);
    const roBar = $('#roBar');
    roBar.textContent = isCounting ? `-${counting}` : `${bar}.${beatInBar + 1}`;
    roBar.classList.toggle('count', isCounting);
    [...$('#roBeats').children].forEach((dot, index) => {
      dot.classList.toggle('on', (state.playing || isCounting) && index === beatInBar);
    });
  }

  /** Fills the cell of the section that plays as the section goes by. */
  function updateSectionFill() {
    const here = document.querySelector('#songList .section.here');
    if (!here) return;
    const section = locate(state.beat).section;
    here.style.setProperty('--p', `${((state.beat - section.start) / section.beats) * 100}%`);
  }

  /**
   * Makes the name of the song fit its line: a long name gets smaller
   * letters, down to 16 px, and is never cut.
   */
  /**
   * A long song name in the list shrinks to fit, down to 14 px, and then
   * takes a second line: a name is never cut.
   */
  function fitSongNames() {
    for (const name of document.querySelectorAll('#songList .song-name')) {
      name.style.fontSize = '';
      name.style.whiteSpace = '';
      let size = parseFloat(getComputedStyle(name).fontSize);
      while (name.scrollWidth > name.clientWidth && size > 14) {
        size -= 1;
        name.style.fontSize = `${size}px`;
      }
      if (name.scrollWidth > name.clientWidth) name.style.whiteSpace = 'normal';
    }
  }

  function fitTitle() {
    fitSongNames();
    const title = $('#nowSong');
    if (!title) return;
    title.style.fontSize = '';
    let size = parseFloat(getComputedStyle(title).fontSize);
    while (title.scrollWidth > title.clientWidth && size > 16) {
      size -= 1;
      title.style.fontSize = `${size}px`;
    }
  }

  /** The section that plays, and the one that comes after it. */
  function playedSection(place) {
    const queued = state.queued;
    if (!queued) return { queued: null, next: nextSectionOf(place) };
    const section = state.songs[queued.song].sections[queued.section];
    return { queued: section, next: section };
  }

  /** The line that says the section that plays and the one that comes next. */
  function sectionLine(place, queued, next) {
    return `<b>${esc(place.section.name)}</b>${loopNow(place.section)}<i>›</i><span class="${queued ? 'queued' : ''}">${esc(next ? next.name : t('show.end'))}</span>`;
  }

  /** Fills the name of the song that plays, and fits it to its line. */
  function updateTitle(place) {
    const title = $('#nowSong');
    if (title.textContent === place.song.name) return;
    title.textContent = place.song.name;
    fitTitle();
  }

  /** Fills the readouts of the song that plays. */
  function updateReadouts(place, intoSong) {
    $('#roTime').textContent = clock((intoSong * 60) / place.song.tempo);
    $('#roTotal').textContent = `/ ${clock(songSeconds(place.song))}`;
    $('#roBpm').textContent = fmtTempo(state.liveTempo || place.song.tempo);
    updateBeat();
    const progress = $('#progress');
    progress.classList.toggle('last', place.sectionIndex === place.song.sections.length - 1);
    progress.classList.toggle('end', place.song.beats - intoSong <= 2 * BEATS_PER_BAR);
    progress.classList.toggle('loop', Boolean(place.section.loop));
    $('#nowProgress').style.width = `${Math.min(100, (intoSong / place.song.beats) * 100)}%`;
    $('#setTime').textContent = clock(secondsAt(state.beat));
    $('#setTotal').textContent = `/ ${clock(secondsAt(Infinity))}`;
  }

  /** The key that says what the list of songs shows now. */
  function shownKey(place) {
    const queuedKey = state.queued ? `${state.queued.song}:${state.queued.section}` : '';
    return `${place.songIndex}:${place.sectionIndex}:${loopIter}:${queuedKey}:${state.mode}:${currentClosed}:${[...state.openSongs].join(',')}`;
  }

  /** Fills what moves on the Show page; redraws the list only on a change. */
  function updateShow(scrollToCurrent) {
    if (state.tab !== 'show' || !state.liveConnected || !state.songs.length || !$('#nowSong'))
      return;
    const place = locate(state.beat);
    const { queued, next } = playedSection(place);
    updateTitle(place);
    $('#nowSection').innerHTML = sectionLine(place, queued, next);
    updateReadouts(place, state.beat - place.song.start);
    const key = shownKey(place);
    if (key === shownPlace) {
      updateSectionFill();
      return;
    }
    const songChanged = !shownPlace.startsWith(`${place.songIndex}:`);
    shownPlace = key;
    const list = $('#songList');
    const keep = list.scrollTop;
    renderSongs(place);
    fitSongNames();
    if (songChanged) renderTicks(place.song);
    list.scrollTop = keep;
    if (songChanged || scrollToCurrent) bringCurrentSong(list);
  }

  /**
   * Puts the song that plays where the mode wants it: at the top of the list
   * in Show mode, so the songs already played leave the screen; just in sight
   * in Edit mode, so the list does not move under the hand.
   */
  function bringCurrentSong(list) {
    const current = list.querySelector('.song.current');
    if (!current) return;
    if (state.mode === 'show') {
      list.scrollTop += current.getBoundingClientRect().top - list.getBoundingClientRect().top;
    } else {
      current.scrollIntoView({ block: 'nearest' });
    }
  }

  /**
   * Flashes the tempo cell on the beat: green on the first beat of the bar,
   * white on the others, as the stage page of the extension does.
   */
  function flashBeat(isDownbeat) {
    const cell = $('#bpmCell');
    if (!cell || typeof cell.animate !== 'function') return;
    if (beatFlash) beatFlash.cancel();
    if (barFlash) barFlash.cancel();
    const from = isDownbeat
      ? {
          boxShadow: 'inset 0 0 0 2px rgb(48, 209, 88)',
          backgroundColor: 'rgba(48, 209, 88, 0.28)',
        }
      : {
          boxShadow: 'inset 0 0 0 2px rgba(255, 255, 255, 0.8)',
          backgroundColor: 'rgba(255, 255, 255, 0.14)',
        };
    const frames = [
      from,
      { boxShadow: 'inset 0 0 0 2px transparent', backgroundColor: 'transparent' },
    ];
    beatFlash = cell.animate(frames, { duration: 200, easing: 'ease-out' });
    // The whole bar cell flashes with it: the eye sees the click.
    const barCell = $('#roBar')?.closest('.ro');
    barFlash = barCell ? barCell.animate(frames, { duration: 200, easing: 'ease-out' }) : null;
  }

  /** Flashes once when the show crosses into a new beat. */
  function followBeat() {
    const beat = Math.floor(state.beat);
    if (beat === lastBeat) return;
    lastBeat = beat;
    flashBeat(beat % BEATS_PER_BAR === 0);
  }

  // ===== The show that plays by itself =====

  /** Takes a queued jump when the grid of the quantization is crossed. */
  function takeQueuedJump(before, after) {
    if (!state.queued) return false;
    const quantBeats = Number(state.quantization) * BEATS_PER_BAR;
    const crossed =
      quantBeats === 0 || Math.floor(after / quantBeats) > Math.floor(before / quantBeats);
    if (!crossed) return false;
    state.beat = state.songs[state.queued.song].sections[state.queued.section].start;
    state.queued = null;
    loopIter = 1;
    return true;
  }

  /** What the end of a section does: loop again, stop, or go on. */
  function passSectionEnd(section, after) {
    const end = section.start + section.beats;
    const loopsAgain = section.loop === 'inf' || loopIter < section.loop;
    if (section.loop && loopsAgain) {
      loopIter += 1;
      state.beat = section.start + (after - end);
      return;
    }
    loopIter = 1;
    if (section.stop || after >= totalBeats()) {
      state.playing = false;
      state.beat = end - 0.001;
      renderBar();
      return;
    }
    const next = locate(after).section;
    state.beat = next.skip ? next.start + next.beats : after;
  }

  /** Moves the show forward: the clock, a queued jump, loops and stops. */
  function tick() {
    const now = performance.now();
    const elapsed = Math.min(0.5, (now - lastTick) / 1000);
    lastTick = now;
    if (!state.playing || counting > 0) return;
    const before = state.beat;
    const placeBefore = locate(before);
    state.tempo = placeBefore.song.tempo;
    const after = before + (elapsed * state.tempo) / 60;
    if (!takeQueuedJump(before, after)) {
      const section = placeBefore.section;
      if (after >= section.start + section.beats) passSectionEnd(section, after);
      else state.beat = after;
    }
    if (locate(state.beat).songIndex !== placeBefore.songIndex) currentClosed = false;
    followBeat();
    updateShow();
  }

  /** Starts the show, after one bar of count-in when it is on. */
  function play() {
    if (state.playing || counting > 0) return;
    if (!state.countIn) {
      state.playing = true;
      renderBar();
      return;
    }
    countDown(BEATS_PER_BAR, 60000 / state.tempo);
  }

  /**
   * Counts a bar in on the readout, then the show plays. Each beat is timed
   * from `startAt` (a `performance.now()` moment, now when absent), not from
   * the beat before it, so the readout does not drift from the click.
   */
  function countDown(beats, beatMs, startAt, timeline) {
    if (counting > 0) return;
    const start = Number.isFinite(startAt) ? startAt : performance.now();
    counting = beats;
    countTotal = beats;
    updateShow();
    const beatAt = (index) => {
      const mark = timeline?.beats[index];
      const at = mark?.at ?? (timeline ? timeline.downbeat : start + index * beatMs);
      const wait = Math.max(0, at - performance.now());
      countTimer = setTimeout(() => {
        if (index < beats) {
          counting = beats - index;
          flashBeat(mark?.accent ?? index % BEATS_PER_BAR === 0);
          updateShow();
          beatAt(index + 1);
          return;
        }
        cancelCount();
        // The live adapter waits for Live to report playback. Only the mock
        // transport starts itself once the display reaches the downbeat.
        if (!globalThis.RcLive) {
          state.playing = true;
          lastTick = performance.now();
          renderBar();
          updateShow();
        }
      }, wait);
    };
    beatAt(0);
  }

  function cancelCount() {
    clearTimeout(countTimer);
    countTimer = undefined;
    counting = 0;
    countTotal = 0;
    updateShow();
  }

  /** Goes to a section: at once when stopped, on the grid when playing. */
  function jumpTo(songIndex, sectionIndex) {
    const song = state.songs[songIndex];
    if (!song || !song.sections[sectionIndex]) return;
    if (state.playing && state.quantization !== '0') {
      state.queued = { song: songIndex, section: sectionIndex };
    } else {
      state.beat = song.sections[sectionIndex].start;
      state.queued = null;
      loopIter = 1;
      currentClosed = false;
    }
    updateShow();
  }

  /** What each transport button does. */
  function transport(name) {
    const place = locate(state.beat);
    if (name === 'play') play();
    if (name === 'stop') {
      state.playing = false;
      state.queued = null;
      renderBar();
      updateShow();
    }
    if (name === 'nextSection') {
      const next = place.song.sections[place.sectionIndex + 1];
      if (next) jumpTo(place.songIndex, place.sectionIndex + 1);
      else jumpTo(place.songIndex + 1, 0);
    }
    if (name === 'prevSection') {
      if (place.sectionIndex > 0) jumpTo(place.songIndex, place.sectionIndex - 1);
      else if (place.songIndex > 0)
        jumpTo(place.songIndex - 1, state.songs[place.songIndex - 1].sections.length - 1);
    }
    if (name === 'nextSong') jumpTo(place.songIndex + 1, 0);
    if (name === 'prevSong') jumpTo(Math.max(0, place.songIndex - 1), 0);
  }

  /** Opens or closes the sections of a song of the set. */
  function toggleFold(index) {
    if (index === locate(state.beat).songIndex) currentClosed = !currentClosed;
    else if (state.openSongs.has(index)) state.openSongs.delete(index);
    else state.openSongs.add(index);
    updateShow();
  }

  // ===== The sheet that edits a marker =====

  /** The loop a marker carries, as the sheet shows it. */
  function loopModeOf(target) {
    if (!target.loop) return 'off';
    return target.loop === 'inf' ? 'infinite' : 'count';
  }

  /** What happens at the end of a marker. */
  function afterEndOf(target) {
    if (target.stop) return 'stop';
    if (target.skip) return 'skip';
    return 'go';
  }

  /** The seg that says what happens at the end of a marker. */
  function afterEndBlock(afterEnd) {
    return seg(
      'pick',
      [
        ['go', t('mk.go')],
        ['stop', t('mk.stop')],
        ['skip', t('mk.skip')],
      ],
      afterEnd,
      'g-after',
    );
  }

  /** The rows that edit the loop of a section. */
  function loopBlock(loopMode, afterEnd, target, jumpOptions) {
    return `<div class="form-row"><span class="label">${t('mk.loop')}</span>${seg(
      'pick',
      [
        ['off', t('mk.loopOff')],
        ['infinite', t('mk.loopInf')],
        ['count', t('mk.loopN')],
      ],
      loopMode,
      'g-loop',
    )}</div>
      <div class="form-row"><div class="form-pair form-pair-jump">
        <div class="form-row" style="padding:0"><label>${t('mk.times')}</label><input class="field" type="number" data-field="times" min="1" value="${Number(target.loop) || 2}" /></div>
        <div class="form-row" style="padding:0"><label>${t('mk.jump')}</label><select class="field" data-field="jump"><option value="">${t('mk.jumpNone')}</option>${jumpOptions}</select></div>
      </div></div>
      <div class="form-row"><span class="label">${t('mk.after')}</span>${afterEndBlock(afterEnd)}</div>`;
  }

  /**
   * The tags a locator name carries, read the way the live layer reads them:
   * the tempo of the section and the section it jumps to.
   */
  function tagsOf(rawName) {
    return globalThis.RcApp.readTags?.(rawName || '') || {};
  }

  /**
   * The sections a section may jump to: the sections of its own song, except
   * the section itself. The one the section already jumps to is chosen.
   */
  function jumpOptionsOf(song, target, current) {
    const names = song.sections
      .filter((section) => section !== target)
      .map((section) => section.name);
    // A jump that is not one of the song's sections is kept as it is, so that
    // a save does not throw the tag away.
    if (current && !names.includes(current)) names.push(current);
    return names
      .map(
        (name) =>
          `<option value="${esc(name)}"${name === current ? ' selected' : ''}>${esc(name)}</option>`,
      )
      .join('');
  }

  /** The list of the sections of a song, in the sheet of the song. */
  function sectionRows(song, songIndex) {
    return `<div class="form-row"><span class="label">${t('mk.sections')}</span></div><div class="group" style="margin-top:8px">${song.sections
      .map(
        (section, index) =>
          `<div class="item tap" style="min-height:48px" data-act="edit-section" data-arg="${songIndex}:${index}"><div class="item-main"><div class="item-title">${esc(section.name)}</div></div>${sectionTags(section)}${ICON.right}</div>`,
      )
      .join('')}</div>`;
  }

  /** The body of the sheet that edits a song or one of its sections. */
  function markerBody(song, songIndex, target, isSection, loopMode, afterEnd, tags) {
    const jumpOptions = isSection ? jumpOptionsOf(song, target, tags.jump) : '';
    const rows = isSection ? '' : sectionRows(song, songIndex);
    // A section has a tempo of its own when its name carries one; without it
    // the section plays at the tempo of the song.
    const tempo = tags.bpm || song.tempo;
    return `
      <div class="form-row"><label>${t('mk.name')}</label><input class="field" type="text" data-field="name" value="${esc(target.name)}" spellcheck="false" /></div>
      <div class="form-row"><span class="label">${t('mk.color')}</span><div class="swatches">${LIVE_COLORS.map(
        (color) =>
          `<button type="button" class="swatch" style="--c:${color}" data-act="swatch" data-color="${color}" aria-pressed="${String(color === target.color)}" aria-label="${color}"></button>`,
      ).join('')}</div>
      <button type="button" class="btn swatch-clear" data-act="swatch" data-color="" aria-pressed="${String(!target.color)}">${t('mk.noColor')}</button></div>
      <div class="form-row"><div class="form-pair">
        <div class="form-row" style="padding:0"><label>${t('mk.bpm')}</label><input class="field" type="number" data-field="bpm" value="${tempo}" step="0.1" /></div>
        <div class="form-row" style="padding:0"><label>${t('mk.click')}</label><select class="field" data-field="click"><option value="inherit">${t('mk.inherit')}</option><option value="on" ${target.click ? 'selected' : ''}>${t('mk.on')}</option><option value="off">${t('mk.off')}</option></select></div>
      </div></div>
      ${
        isSection
          ? loopBlock(loopMode, afterEnd, target, jumpOptions)
          : `<div class="form-row"><span class="label">${t('mk.after')}</span>${afterEndBlock(afterEnd)}</div>`
      }
      ${isSection ? '' : `<div class="form-row"><label>${t('mk.notes')}</label><input class="field" type="text" data-field="notes" maxlength="200" value="${esc(target.notes || '')}" /></div>`}
      ${isSection ? '' : `<div class="form-row"><button type="button" class="btn" data-act="lyrics" data-arg="${songIndex}">${t('mk.lyrics')}${ICON.right}</button></div>`}
      ${rows}<div class="form-row"></div>`;
  }

  /** The sheet that edits a song or one of its sections. */
  function openMarkerSheet(songIndex, sectionIndex) {
    const song = state.songs[songIndex];
    const isSection = sectionIndex !== null;
    const target = isSection ? song.sections[sectionIndex] : song;
    const loopMode = loopModeOf(target);
    const afterEnd = afterEndOf(target);
    // The tags the locator of a section carries: its own tempo and the
    // section it jumps to.
    const tags = isSection ? tagsOf(target.rawName) : {};
    const body = markerBody(song, songIndex, target, isSection, loopMode, afterEnd, tags);
    const before = { tempo: tags.bpm || song.tempo, color: target.color };
    openSheet(`${t(isSection ? 'mk.section' : 'mk.song')} · ${target.name}`, body, () => {
      saveMarker(target, isSection);
      globalThis.RcLive?.saveMarker?.(target, isSection, songIndex, before);
    });
  }

  /** The loop a section keeps, read from the sheet: 0, a number or 'inf'. */
  function readLoop(sheet) {
    const mode = sheet.querySelector('.g-loop [aria-pressed="true"]')?.dataset.arg;
    if (mode === 'infinite') return 'inf';
    if (mode !== 'count') return 0;
    return Math.max(1, Number(sheet.querySelector('[data-field="times"]')?.value) || 2);
  }

  /** Writes the name, the colour and the marks the sheet says into a marker. */
  function saveMarkerMarks(target, sheet) {
    const name = (sheet.querySelector('[data-field="name"]')?.value || '').trim();
    if (name) target.name = name;
    target.color = sheet.querySelector('[data-color][aria-pressed="true"]')?.dataset.color || '';
    const after = sheet.querySelector('.g-after [aria-pressed="true"]')?.dataset.arg;
    target.stop = after === 'stop';
    target.skip = after === 'skip';
    target.click = sheet.querySelector('[data-field="click"]')?.value === 'on';
  }

  /** Writes what the sheet says into the song or the section it edits. */
  function saveMarker(target, isSection) {
    const sheet = $('#sheetLayer');
    saveMarkerMarks(target, sheet);
    if (isSection) {
      target.loop = readLoop(sheet);
      // The tempo of a section is its own; without a change it keeps the one
      // the sheet showed.
      const tempo = Number(sheet.querySelector('[data-field="bpm"]')?.value);
      if (tempo > 0) target.tempo = tempo;
      return;
    }
    target.notes = (sheet.querySelector('[data-field="notes"]')?.value || '').slice(0, 200);
    const tempo = Number(sheet.querySelector('[data-field="bpm"]')?.value);
    if (tempo > 0) target.tempo = tempo;
  }

  // ===== The set that the drag changes =====

  /** Moves a song to another place of the set; the show stays where it plays. */
  function moveSong(from, to) {
    const place = locate(state.beat);
    const offset = state.beat - place.song.start;
    const [song] = state.songs.splice(from, 1);
    state.songs.splice(to, 0, song);
    let beat = 0;
    for (const entry of state.songs) {
      entry.start = beat;
      for (const section of entry.sections) {
        section.start = beat;
        beat += section.beats;
      }
    }
    state.beat = place.song.start + offset;
    state.queued = null;
    state.openSongs.clear();
  }

  // ===== What the pages and the actions use =====

  globalThis.RcApp.renderShow = renderShow;
  globalThis.RcApp.updateShow = updateShow;
  globalThis.RcApp.pages.show = renderShow;
  globalThis.RcApp.show = {
    render: renderShow,
    update: updateShow,
    fitTitle,
    isFollowing,
    jumpTo,
    transport,
    countDown,
    cancelCount,
    isCounting: () => counting > 0,
    tick,
    toggleFold,
    openMarkerSheet,
    moveSong,
    invalidate() {
      shownPlace = '';
    },
  };
})();
