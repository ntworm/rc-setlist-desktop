// Copyright (c) 2026 Gabriel Worm
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Source: https://github.com/ntworm/ableton-rc-setlist

/*
 * The Setlists page: the list of setlists and the one that is open, with the
 * songs of it in the order they play.
 */
(function appSetlists() {
  'use strict';

  const app = globalThis.RcApp;
  const { state, $, esc, t, clock, ICON, seg, moreButton, setlistMeta, songSeconds } = app;

  let openSetlist = null;
  let deletedOpen = false;
  // What the open setlist shows: its songs in order, or how far their lyrics are.
  let detailView = 'songs';

  /** Draws the list of setlists, or the one that is open. */
  function renderSetlists() {
    const view = $('#view-setlists');
    if (openSetlist) {
      renderSetlistDetail(view);
      return;
    }
    const rows = state.setlists
      .map((setlist) => {
        const isActive = setlist.id === state.activeSetlist;
        return `<div class="item tap ${isActive ? 'current' : ''}" data-act="open-setlist" data-arg="${setlist.id}">
          <div class="item-main"><div class="item-title">${esc(setlist.name)}</div>
          <div class="item-sub ${isActive ? 'here' : ''}">${isActive ? `${t('set.active')} · ` : ''}${setlistMeta(setlist)}</div></div>
          ${moreButton('setlist-menu', setlist.id)}</div>`;
      })
      .join('');
    const deleted = deletedOpen
      ? state.deletedSetlists
          .map(
            (setlist) =>
              `<div class="item"><div class="item-main"><div class="item-title">${esc(setlist.name)}</div><div class="item-sub">${setlistMeta(setlist)}</div></div><button type="button" class="btn" data-act="restore" data-arg="${setlist.id}">${t('set.restore')}</button></div>`,
          )
          .join('')
      : '';
    const pull =
      state.role === 'slave'
        ? `<div class="btn-row"><button type="button" class="btn" data-act="pull">${t('set.pull')}</button></div>`
        : '';
    const deletedBlock = state.deletedSetlists.length
      ? `<div class="item tap" data-act="toggle-deleted"><div class="item-main"><div class="item-sub">${t('set.deleted')} (${state.deletedSetlists.length})</div></div>${deletedOpen ? ICON.down : ICON.right}</div>${deleted}`
      : '';
    view.innerHTML = `<div class="scroll"><div class="page">
      <div class="btn-row">
        <button type="button" class="btn primary" data-act="new-setlist">${ICON.plus}${t('set.new')}</button>
        <button type="button" class="btn" data-act="import">${t('set.import')}</button>
      </div>
      <div class="group">${rows}</div>
      ${pull}
      ${deletedBlock}
      ${state.playing ? `<p class="note">${t('set.stoppedOnly')}</p>` : ''}
    </div></div>`;
  }

  /** Draws one setlist: its songs in order, or the lyrics of each. */
  function renderSetlistDetail(view) {
    const setlist = state.setlists.find((entry) => entry.id === openSetlist);
    const list = detailView === 'lyrics' ? lyricsRows() : songRows();
    view.innerHTML = `<div class="scroll"><div class="page">
      <div class="crumb">
        <button type="button" class="crumb-back" data-act="close-setlist">${ICON.left}${t('set.back')}</button>
        <div class="crumb-title">${esc(setlist.name)}</div>
        ${moreButton('setlist-menu', setlist.id)}
      </div>
      ${seg(
        'setlist-view',
        [
          ['songs', t('set.tabSongs')],
          ['lyrics', t('set.tabLyrics')],
        ],
        detailView,
        'wide set-view',
      )}
      ${detailView === 'lyrics' ? `<p class="note">${t('set.lyricsHint')}</p>` : ''}
      <div id="setlistRows">${list}</div>
    </div></div>`;
  }

  /** The songs in the order they play, to drag and to edit. */
  function songRows() {
    return state.songs
      .map(
        (
          song,
          index,
        ) => `<div class="item tap" draggable="true" data-drag="${index}" data-act="edit-song" data-arg="${index}">
          <span class="grip" title="${t('set.drag')}">${ICON.dots}</span>
          <div class="item-main"><div class="item-title">${esc(song.name)}</div></div>
          <span class="item-value muted">${clock(songSeconds(song))}</span>${ICON.right}</div>`,
      )
      .join('');
  }

  /** How far the lyrics of a song are, in a few words. */
  function lyricsState(song) {
    const known = state.lyrics?.[song.name] || { lines: -1, timed: 0 };
    const untimed = Math.max(0, known.lines - known.timed);
    const draft = Boolean(app.hasLyricsDraft?.(song.name));
    const text = lyricsWords(known.lines, untimed, draft) || '…';
    return { text, cls: untimed > 0 || draft ? 'here' : '' };
  }

  /** The words of a song's lyrics state: lines, lines without a time, a draft. */
  function lyricsWords(lines, untimed, draft) {
    return [
      lines === 0 && t('set.lyricsNone'),
      lines > 0 && `${lines} ${t('set.lyricsLines')}`,
      untimed > 0 && `${untimed} ${t('set.lyricsUntimed')}`,
      draft && t('set.lyricsDraft'),
    ]
      .filter(Boolean)
      .join(' · ');
  }

  /** Each song with how far its lyrics are; a tap opens the editor. */
  function lyricsRows() {
    return state.songs
      .map((song, index) => {
        const status = lyricsState(song);
        return `<div class="item tap" data-act="lyrics" data-arg="${index}">
          <div class="item-main"><div class="item-title">${esc(song.name)}</div>
          <div class="item-sub ${status.cls}">${esc(status.text)}</div></div>${ICON.right}</div>`;
      })
      .join('');
  }

  globalThis.RcApp.renderSetlists = renderSetlists;
  globalThis.RcApp.pages.setlists = renderSetlists;
  globalThis.RcApp.setlists = {
    render: renderSetlists,
    open(id) {
      openSetlist = id;
      if (detailView === 'lyrics') app.requestLyrics?.();
      renderSetlists();
    },
    view(which) {
      detailView = which === 'lyrics' ? 'lyrics' : 'songs';
      if (detailView === 'lyrics') app.requestLyrics?.();
      renderSetlists();
    },
    /** Redraws the lyrics of each song, when they are on screen. */
    refreshLyrics() {
      const rows = $('#setlistRows');
      if (rows && openSetlist && detailView === 'lyrics') rows.innerHTML = lyricsRows();
    },
    close() {
      openSetlist = null;
      renderSetlists();
    },
    toggleDeleted() {
      deletedOpen = !deletedOpen;
      renderSetlists();
    },
    reset() {
      openSetlist = null;
    },
  };
})();
