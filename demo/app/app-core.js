// Copyright (c) 2026 Gabriel Worm
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Source: https://github.com/ntworm/ableton-rc-setlist

/*
 * The parts every page of the app window shares: the state the pages draw
 * from, the small helpers, the toast, the menu, the sheet and the redraw.
 *
 * The pages live in files of their own and hang themselves on this namespace,
 * so a later layer can replace the mock state and the mock actions without
 * touching the drawing.
 */
(function appCore() {
  'use strict';

  const { t, getLang, setLang } = globalThis.RcStrings;
  const { state } = globalThis.RcMock;

  // In the window of the app: four tabs. On a phone, that opens the same page
  // from the QR, the host's own settings stay on the computer.
  const IS_PHONE = !globalThis.rcDesktop;
  const TABS = IS_PHONE
    ? ['show', 'setlists', 'network']
    : ['show', 'setlists', 'settings', 'network'];
  if (IS_PHONE) document.body.classList.add('rc-phone');
  const BEATS_PER_BAR = 4;

  const $ = (selector, root = document) => root.querySelector(selector);

  /** Text made safe to sit inside markup. */
  function esc(value) {
    return String(value).replace(
      /[&<>"']/g,
      (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
    );
  }

  /** Seconds as m:ss. */
  function clock(seconds) {
    const whole = Math.max(0, Math.floor(seconds));
    const two = (value) => String(value).padStart(2, '0');
    const minutes = Math.floor(whole / 60);
    if (minutes < 60) return `${minutes}:${two(whole % 60)}`;
    return `${Math.floor(minutes / 60)}:${two(minutes % 60)}:${two(whole % 60)}`;
  }

  /** A tempo without a decimal it does not need: 103, not 103.0. */
  const fmtTempo = (tempo) => (Number.isInteger(tempo) ? String(tempo) : tempo.toFixed(1));

  /** How long a song lasts at its own tempo. */
  const songSeconds = (song) => (song.beats * 60) / song.tempo;

  /** The seconds of show before a beat, each song at its own tempo. */
  function secondsAt(beat) {
    let seconds = 0;
    for (const song of state.songs) {
      if (beat < song.start + song.beats) {
        return seconds + ((Math.max(beat, song.start) - song.start) * 60) / song.tempo;
      }
      seconds += songSeconds(song);
    }
    return seconds;
  }

  const svg = (body, filled) =>
    filled
      ? `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${body}</svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" aria-hidden="true">${body}</svg>`;

  // The colours a song or a section can take: fourteen hues that follow the
  // spectrum, each beside its neighbour, from red through green and blue to
  // pink. The light ones above, the vivid ones below.
  const PALETTE_LIGHT =
    'fc9292 fcae92 fcca92 fce792 eafc92 acfc92 92fcbe 92fcea 92eafc 92cafc 92a7fc b992fc ee92fc fc92ca'
      .split(' ')
      .map((hex) => `#${hex}`);
  const PALETTE_VIVID =
    'fa2e2e fa642e fa9b2e fad12e d8fa2e 61fa2e 2efa83 2efad8 2ed8fa 2e9bfa 2e57fa 792efa df2efa fa2e9b'
      .split(' ')
      .map((hex) => `#${hex}`);
  const LIVE_COLORS = [...PALETTE_LIGHT, ...PALETTE_VIVID];
  const RAINBOW = PALETTE_VIVID;

  // Every song comes with a colour: the light row, spread along the set.
  state.songs.forEach((song, index) => {
    const last = Math.max(1, state.songs.length - 1);
    song.color ??= PALETTE_LIGHT[Math.round((index * (PALETTE_LIGHT.length - 1)) / last)];
  });

  const ICON = {
    lock: svg('<rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    unlock: svg('<rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 7.6-1.6"/>'),
    down: svg('<path d="M6 9l6 6 6-6"/>'),
    right: svg('<path d="M9 6l6 6-6 6"/>'),
    left: svg('<path d="M15 6l-6 6 6 6"/>'),
    more: svg(
      '<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>',
      true,
    ),
    refresh: svg('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4v5h-5"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    dots: svg(
      '<circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/>',
      true,
    ),
    fullscreen: svg('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'),
    fullscreenExit: svg('<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>'),
    pencil: svg('<path d="M4 20l1-4.5L15.5 5l3.5 3.5L8.5 19z"/><path d="M13 7.5l3.5 3.5"/>'),
    loop: svg(
      '<path d="M17 3l3 3-3 3"/><path d="M20 6H7a3 3 0 0 0-3 3v2"/><path d="M7 21l-3-3 3-3"/><path d="M4 18h13a3 3 0 0 0 3-3v-2"/>',
    ),
    stopTag: svg('<rect x="6" y="6" width="12" height="12"/>', true),
    clickTag: svg('<path d="M9 4h6l4 16H5z"/><path d="M12 15l5-8"/>'),
    skipTag: svg('<path d="M5 5l9 7-9 7z"/><rect x="16" y="5" width="3" height="14"/>', true),
    prevSong: svg(
      '<rect x="3" y="5" width="2.5" height="14"/><path d="M13.5 5v14l-7-7zM21 5v14l-7-7z"/>',
      true,
    ),
    prevSection: svg(
      '<rect x="6" y="5" width="2.5" height="14"/><path d="M18 5v14l-8.5-7z"/>',
      true,
    ),
    play: svg('<path d="M7 4l13 8-13 8z"/>', true),
    stop: svg('<rect x="6" y="6" width="12" height="12"/>', true),
    nextSection: svg(
      '<rect x="15.5" y="5" width="2.5" height="14"/><path d="M6 5v14l8.5-7z"/>',
      true,
    ),
    nextSong: svg(
      '<rect x="18.5" y="5" width="2.5" height="14"/><path d="M10.5 5v14l7-7zM3 5v14l7-7z"/>',
      true,
    ),
  };

  // ===== Where the show is =====

  /** The song and section under a beat, and how far into each. */
  function locate(beat) {
    const songs = state.songs;
    let songIndex = songs.findIndex((song) => beat < song.start + song.beats);
    if (songIndex < 0) songIndex = songs.length - 1;
    const song = songs[songIndex];
    let sectionIndex = song.sections.findIndex((section) => beat < section.start + section.beats);
    if (sectionIndex < 0) sectionIndex = song.sections.length - 1;
    return { songIndex, sectionIndex, song, section: song.sections[sectionIndex] };
  }

  const totalBeats = () => {
    const last = state.songs[state.songs.length - 1];
    return last.start + last.beats;
  };

  /** The section that follows a place in the set, or null at the end. */
  function nextSectionOf(place) {
    const next = place.song.sections[place.sectionIndex + 1];
    if (next) return next;
    const nextSong = state.songs[place.songIndex + 1];
    return nextSong ? nextSong.sections[0] : null;
  }

  // ===== Toast, menu, sheet =====

  let toastTimer = 0;

  /** Says one line at the foot of the window for a moment. */
  function toast(message) {
    const element = $('#toast');
    element.textContent = message;
    element.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      element.hidden = true;
    }, 1800);
  }

  /** Closes the menu that is open, if one is. */
  function closeMenu() {
    const layer = $('#menuLayer');
    layer.hidden = true;
    layer.innerHTML = '';
  }

  /** Opens a small panel under the button that asked for it. */
  function openPopover(anchor, html) {
    const layer = $('#menuLayer');
    layer.innerHTML = `<div class="menu" role="menu">${html}</div>`;
    layer.hidden = false;
    const menu = layer.firstElementChild;
    const box = anchor.getBoundingClientRect();
    const width = menu.offsetWidth;
    const height = menu.offsetHeight;
    const left = Math.max(8, Math.min(box.right - width, window.innerWidth - width - 8));
    const below = box.bottom + 4;
    const top = below + height > window.innerHeight - 8 ? Math.max(8, box.top - height - 4) : below;
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  /**
   * Opens a menu under the button that asked for it.
   * Each entry is { label, act, arg, checked, danger } or 'rule'.
   */
  function openMenu(anchor, entries) {
    const hasChecks = entries.some((entry) => entry !== 'rule' && entry.checked !== undefined);
    const rows = entries
      .map((entry) => {
        if (entry === 'rule') return '<hr />';
        let mark = '';
        if (hasChecks) mark = entry.checked ? ICON.check : '<span class="gap"></span>';
        return `<button type="button" class="${entry.danger ? 'danger' : ''}" data-act="${entry.act}" data-arg="${esc(entry.arg ?? '')}">${mark}<span>${esc(entry.label)}</span></button>`;
      })
      .join('');
    openPopover(anchor, rows);
  }

  /** Closes the sheet that is open, if one is. */
  function closeSheet() {
    const layer = $('#sheetLayer');
    layer.hidden = true;
    layer.innerHTML = '';
  }

  let onSheetSave = null;

  /**
   * Opens a sheet over the window with a title and a body. With a function as
   * the third argument the sheet gets Cancel and Save, and Save calls it.
   */
  function openSheet(title, body, withSave) {
    const layer = $('#sheetLayer');
    onSheetSave = typeof withSave === 'function' ? withSave : null;
    const foot = withSave
      ? `<div class="sheet-foot"><button type="button" class="btn" data-act="sheet-close">${t('common.cancel')}</button><button type="button" class="btn primary" data-act="sheet-save">${t('common.save')}</button></div>`
      : '';
    layer.innerHTML = `<section class="sheet" role="dialog" aria-modal="true">
      <header class="sheet-head"><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-act="sheet-close" title="${t('common.close')}" aria-label="${t('common.close')}">${ICON.close}</button></header>
      <div class="sheet-body">${body}</div>${foot}</section>`;
    layer.hidden = false;
  }

  /**
   * Saves the sheet that is open, when it has something to save, and closes
   * it. A save that answers false keeps the sheet open.
   */
  function saveSheet() {
    if (onSheetSave && onSheetSave() === false) return;
    closeSheet();
  }

  // ===== Small pieces =====

  const seg = (act, options, current, extraClass = '') =>
    `<div class="seg ${extraClass}" role="group">${options
      .map(
        ([value, label]) =>
          `<button type="button" data-act="${act}" data-arg="${value}" aria-pressed="${String(value === current)}">${esc(label)}</button>`,
      )
      .join('')}</div>`;

  const switchOf = (act, on, label) =>
    `<button type="button" class="switch" role="switch" aria-checked="${String(on)}" aria-label="${esc(label)}" data-act="${act}"></button>`;

  const moreButton = (act, arg) =>
    `<button type="button" class="icon-btn" data-act="${act}" data-arg="${esc(arg)}" title="${t('common.more')}" aria-label="${t('common.more')}">${ICON.more}</button>`;

  const setlistMeta = (setlist) =>
    `${setlist.songs} ${t('set.songs')} · ${clock(setlist.id === 'main' ? secondsAt(Infinity) : setlist.seconds)}`;

  const setlistById = (id) => state.setlists.find((setlist) => setlist.id === id);

  // ===== The namespace the pages share =====

  const RcApp = {
    state,
    TABS,
    IS_PHONE,
    BEATS_PER_BAR,
    $,
    esc,
    clock,
    fmtTempo,
    songSeconds,
    secondsAt,
    svg,
    ICON,
    PALETTE_LIGHT,
    PALETTE_VIVID,
    LIVE_COLORS,
    RAINBOW,
    locate,
    totalBeats,
    nextSectionOf,
    seg,
    switchOf,
    moreButton,
    setlistMeta,
    setlistById,
    toast,
    closeMenu,
    openPopover,
    openMenu,
    closeSheet,
    openSheet,
    saveSheet,
    t,
    getLang,
    setLang,
    pages: {},
    ACTIONS: {},
  };

  globalThis.RcApp = RcApp;

  /** Redraws the bar and the page on screen. */
  function render() {
    document.documentElement.lang = getLang() === 'en' ? 'en' : 'pt-BR';
    RcApp.renderBar();
    RcApp.pages[state.tab]();
  }

  RcApp.render = render;
})();
