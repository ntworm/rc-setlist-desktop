// Copyright (c) 2026 Gabriel Worm
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Source: https://github.com/ntworm/ableton-rc-setlist

/*
 * What every press does: the table of actions, the listeners that call it and
 * the start-up of the window.
 *
 * The table is split per page and merged into one, so a later layer can
 * replace the actions of a page without touching the drawing.
 */
(function appActions() {
  'use strict';

  const {
    state,
    $,
    t,
    esc,
    toast,
    openMenu,
    openPopover,
    openSheet,
    closeMenu,
    closeSheet,
    saveSheet,
    render,
    statusPanel,
    setlistById,
    ICON,
    RAINBOW,
    setLang,
  } = globalThis.RcApp;

  const show = globalThis.RcApp.show;
  const setlists = globalThis.RcApp.setlists;
  const settings = globalThis.RcApp.settings;
  const network = globalThis.RcApp.network;

  const HOLD_MS = 450;

  // ===== What the bar and the sheet do =====

  const BAR_ACTIONS = {
    tab(arg) {
      state.tab = arg;
      render();
    },
    lock() {
      state.locked = !state.locked;
      render();
    },
    fullscreen() {
      // Runs inside the click: the browser refuses it after an await.
      const doc = document;
      const root = doc.documentElement;
      const on = doc.fullscreenElement || doc.webkitFullscreenElement;
      const ask = on
        ? (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc)
        : (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      // A refused request is not an error of the page.
      if (ask && typeof ask.catch === 'function') ask.catch(() => {});
    },
    mode(arg) {
      state.mode = arg;
      render();
    },
    noop() {},
    status(arg, element) {
      openPopover(element, statusPanel());
    },
    pick(arg, element) {
      for (const other of element.parentElement.children)
        other.setAttribute('aria-pressed', 'false');
      element.setAttribute('aria-pressed', 'true');
    },
    'sheet-close': closeSheet,
    'sheet-save'() {
      saveSheet();
      show.invalidate();
      render();
    },
    swatch(arg, element) {
      for (const swatch of element.closest('.form-row').querySelectorAll('[data-color]'))
        swatch.setAttribute('aria-pressed', 'false');
      element.setAttribute('aria-pressed', 'true');
    },
  };

  // ===== What the Show page does =====

  const SHOW_ACTIONS = {
    jump(arg) {
      if (state.locked) return toast(t('show.locked'));
      if (show.isFollowing()) return toast(t('show.slave'));
      const [song, section] = arg.split(':').map(Number);
      return show.jumpTo(song, section);
    },
    fold(arg) {
      show.toggleFold(Number(arg));
    },
    click() {
      state.click = !state.click;
      show.render();
    },
    'count-in'() {
      state.countIn = !state.countIn;
      show.render();
    },
    refresh() {
      toast(t('show.reloaded'));
    },
    'edit-song'(arg) {
      show.openMarkerSheet(Number(arg), null);
    },
    'edit-section'(arg) {
      const [song, section] = arg.split(':').map(Number);
      show.openMarkerSheet(song, section);
    },
  };

  // ===== What the Setlists page does =====

  const SETLISTS_ACTIONS = {
    'pick-setlist'(arg, element) {
      openMenu(
        element,
        state.setlists.map((setlist) => ({
          label: setlist.name,
          act: 'use-setlist',
          arg: setlist.id,
          checked: setlist.id === state.activeSetlist,
        })),
      );
    },
    'use-setlist'(arg) {
      state.activeSetlist = arg;
      render();
    },
    'open-setlist'(arg) {
      setlists.open(arg);
    },
    'close-setlist'() {
      setlists.close();
    },
    'setlist-view'(arg) {
      setlists.view(arg);
    },
    'setlist-menu'(arg, element) {
      openMenu(element, [
        { label: t('set.use'), act: 'use-setlist', arg },
        { label: t('set.rename'), act: 'rename', arg },
        'rule',
        { label: t('set.export'), act: 'export', arg },
        { label: t('set.csv'), act: 'csv', arg },
        { label: t('set.rainbow'), act: 'rainbow', arg },
        'rule',
        { label: t('set.delete'), act: 'delete', arg, danger: true },
      ]);
    },
    rainbow() {
      // One colour per song, spread evenly from red to pink.
      const last = Math.max(1, state.songs.length - 1);
      state.songs.forEach((song, index) => {
        song.color = RAINBOW[Math.round((index * (RAINBOW.length - 1)) / last)];
      });
      toast(t('set.rainbow'));
      show.invalidate();
      render();
    },
    'new-setlist'() {
      openSheet(
        t('set.new'),
        `<div class="form-row"><label>${t('set.name')}</label><input class="field" type="text" id="sheetName" spellcheck="false" /></div><div class="form-row"></div>`,
        () => {
          const name = $('#sheetName').value.trim();
          if (name) state.setlists.push({ id: `new${Date.now()}`, name, songs: 0, seconds: 0 });
        },
      );
      $('#sheetName').focus();
    },
    rename(arg) {
      openSheet(
        t('set.rename'),
        `<div class="form-row"><label>${t('set.name')}</label><input class="field" type="text" id="sheetName" value="${esc(setlistById(arg).name)}" spellcheck="false" /></div><div class="form-row"></div>`,
        () => {
          const name = $('#sheetName').value.trim();
          if (name) setlistById(arg).name = name;
        },
      );
      $('#sheetName').select();
    },
    import() {
      const rows = state.packages
        .map(
          (pack) =>
            `<div class="item tap" data-act="sheet-close"><div class="item-main"><div class="item-title">${esc(pack.name)}</div><div class="item-sub">${pack.date}</div></div>${ICON.right}</div>`,
        )
        .join('');
      openSheet(
        t('set.importTitle'),
        `<p class="note" style="padding-bottom:10px">${t('set.importHint')}</p><div class="group">${rows}</div>
         <div class="qr-url" style="padding:12px;text-align:left">${esc(state.packagesDir)}</div>
         <div class="btn-row" style="padding-top:0"><button type="button" class="btn" data-act="copy-url">${t('set.copyPath')}</button></div>`,
        false,
      );
    },
    export() {
      toast(t('set.exported'));
    },
    csv() {
      toast(t('set.csvDone'));
    },
    delete(arg) {
      const index = state.setlists.findIndex((setlist) => setlist.id === arg);
      if (index < 0 || state.setlists.length === 1) return;
      const [gone] = state.setlists.splice(index, 1);
      state.deletedSetlists.push(gone);
      if (state.activeSetlist === arg) state.activeSetlist = state.setlists[0].id;
      setlists.reset();
      render();
    },
    restore(arg) {
      const index = state.deletedSetlists.findIndex((setlist) => setlist.id === arg);
      if (index < 0) return;
      state.setlists.push(...state.deletedSetlists.splice(index, 1));
      setlists.render();
    },
    'toggle-deleted'() {
      setlists.toggleDeleted();
    },
    pull() {
      toast(t('show.reloaded'));
    },
  };

  // ===== What the Settings page does =====

  const SETTINGS_ACTIONS = {
    'qr-target'(arg) {
      state.qrTarget = arg;
      settings.render();
    },
    'copy-url'() {
      toast(t('cfg.copied'));
    },
    'open-url'() {
      toast(settings.phoneUrl());
    },
    'cert-toggle'() {
      state.certOpen = !state.certOpen;
      settings.render();
    },
    'auto-start'() {
      state.autoStart = !state.autoStart;
      settings.render();
    },
    'write-tempo'() {
      state.writeTempo = !state.writeTempo;
      settings.render();
    },
    lang(arg) {
      setLang(arg);
      render();
    },
    midi() {
      settings.openMappingSheet('midi');
    },
    keyboard() {
      settings.openMappingSheet('keys');
    },
    help() {
      openSheet(
        t('cfg.help'),
        `<p class="note" style="padding-bottom:16px">${t('show.hold')}.</p>`,
        false,
      );
    },
    logs() {
      openSheet(
        t('cfg.logs'),
        `<p class="note" style="padding-bottom:16px;color:var(--ui-text)">11:16:02 RC Bridge 1.0.0 ${t('cfg.bridgeOk')}<br />11:16:02 https · ${t('cfg.port')} 4454<br />11:16:09 MacBook do Yuri ${t('net.paired')}</p>`,
        false,
      );
    },
    'bridge-test'() {
      toast(state.liveConnected ? t('cfg.tested') : t('cfg.bridgeDown'));
    },
    'server-stop'() {
      state.server.running = false;
      state.liveConnected = false;
      render();
    },
    'server-start'() {
      state.server.running = true;
      state.liveConnected = true;
      render();
    },
    'server-restart'() {
      toast(t('cfg.running'));
    },
    'mock-live'() {
      state.liveConnected = !state.liveConnected;
      render();
    },
    'mock-alert'() {
      state.peerAlert = !state.peerAlert;
      state.peers[1].ok = !state.peerAlert;
      render();
    },
  };

  // ===== What the Network page does =====

  const NETWORK_ACTIONS = {
    role(arg) {
      state.role = arg;
      render();
    },
    'follow-mode'(arg) {
      state.followMode = arg;
      render();
    },
    'peer-menu'(arg, element) {
      const peer = state.peers.find((entry) => entry.id === arg);
      openMenu(element, [
        {
          label: `${t('net.follows')} ${t('net.all').toLowerCase()}`,
          act: 'peer-mode',
          arg: `${arg}:all`,
          checked: peer.mode === 'all',
        },
        {
          label: `${t('net.follows')} ${t('net.transport').toLowerCase()}`,
          act: 'peer-mode',
          arg: `${arg}:transport`,
          checked: peer.mode === 'transport',
        },
        {
          label: t('net.independent'),
          act: 'peer-mode',
          arg: `${arg}:independent`,
          checked: peer.mode === 'independent',
        },
        'rule',
        { label: t('set.pull'), act: 'pull', arg },
        { label: t('net.makeMaster'), act: 'noop', arg },
        'rule',
        { label: t('net.unpair'), act: 'unpair', arg, danger: true },
      ]);
    },
    'peer-mode'(arg) {
      const [id, mode] = arg.split(':');
      state.peers.find((peer) => peer.id === id).mode = mode;
      network.render();
    },
    unpair(arg) {
      const index = state.peers.findIndex((peer) => peer.id === arg);
      const [gone] = state.peers.splice(index, 1);
      state.found.push({ id: gone.id, name: gone.name, ip: '192.168.0.20' });
      render();
    },
    'make-slave'(arg) {
      const index = state.found.findIndex((peer) => peer.id === arg);
      const [peer] = state.found.splice(index, 1);
      state.peers.push({
        id: peer.id,
        name: peer.name,
        role: 'slave',
        mode: 'all',
        ms: 5,
        ok: true,
      });
      network.render();
    },
    'pair-address'() {
      toast(t('net.pair'));
    },
    link() {
      state.link.on = !state.link.on;
      network.render();
    },
    'link-start-stop'() {
      if (state.link.on) state.link.startStop = !state.link.startStop;
      network.render();
    },
  };

  globalThis.RcApp.ACTIONS = Object.assign(
    {},
    BAR_ACTIONS,
    SHOW_ACTIONS,
    SETLISTS_ACTIONS,
    SETTINGS_ACTIONS,
    NETWORK_ACTIONS,
  );

  // ===== The listeners =====

  document.addEventListener('click', (event) => {
    const menuLayer = $('#menuLayer');
    const inMenu = menuLayer.contains(event.target);
    const target = event.target.closest('[data-act]');
    if (!menuLayer.hidden && (!target || !inMenu)) {
      closeMenu();
      if (!inMenu) return;
    }
    if (event.target === $('#sheetLayer')) {
      closeSheet();
      return;
    }
    if (!target || target.disabled) return;
    if (inMenu) closeMenu();
    const action = globalThis.RcApp.ACTIONS[target.dataset.act];
    if (action) action(target.dataset.arg, target);
  });

  // Edit mode: two clicks on a song or on a section open its editor.
  document.addEventListener('dblclick', (event) => {
    if (state.tab !== 'show' || state.mode !== 'edit' || state.locked) return;
    if (event.target.closest('.song-fold')) return;
    const target = event.target.closest('#songList [data-act="jump"]');
    if (!target) return;
    const [song, section] = target.dataset.arg.split(':').map(Number);
    state.queued = null;
    show.openMarkerSheet(song, target.classList.contains('section') ? section : null);
    show.update();
  });

  document.addEventListener('change', (event) => {
    if (event.target.id === 'addressSelect') {
      state.address = event.target.value;
      settings.render();
    }
  });

  window.addEventListener('resize', show.fitTitle);

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    closeMenu();
    closeSheet();
  });

  // Transport: Play answers at once; the others ask for a hold.
  let holdTimer = 0;
  let holdButton = null;

  /** Lets go of a held button without doing its action. */
  function releaseHold(sayHint) {
    if (!holdButton) return;
    clearTimeout(holdTimer);
    holdButton.classList.remove('holding');
    holdButton = null;
    if (sayHint) toast(t('show.hold'));
  }

  document.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('[data-transport]');
    if (!button || button.disabled) return;
    const name = button.dataset.transport;
    if (!button.hasAttribute('data-hold')) {
      show.transport(name);
      return;
    }
    holdButton = button;
    button.classList.add('holding');
    holdTimer = setTimeout(() => {
      button.classList.remove('holding');
      holdButton = null;
      show.transport(name);
    }, HOLD_MS);
  });
  document.addEventListener('pointerup', () => releaseHold(true));
  document.addEventListener('pointercancel', () => releaseHold(false));

  // Songs of an open setlist change place by dragging the grip.
  let dragFrom = -1;

  document.addEventListener('dragstart', (event) => {
    const row = event.target.closest?.('[data-drag]');
    if (!row) return;
    dragFrom = Number(row.dataset.drag);
    row.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
  });
  document.addEventListener('dragover', (event) => {
    const row = event.target.closest?.('[data-drag]');
    if (!row || dragFrom < 0) return;
    event.preventDefault();
    for (const other of document.querySelectorAll('.drop-before, .drop-after'))
      other.classList.remove('drop-before', 'drop-after');
    const box = row.getBoundingClientRect();
    row.classList.add(event.clientY < box.top + box.height / 2 ? 'drop-before' : 'drop-after');
  });
  document.addEventListener('drop', (event) => {
    const row = event.target.closest?.('[data-drag]');
    if (!row || dragFrom < 0) return;
    event.preventDefault();
    let to = Number(row.dataset.drag);
    if (row.classList.contains('drop-after')) to += 1;
    if (to > dragFrom) to -= 1;
    show.moveSong(dragFrom, to);
  });
  document.addEventListener('dragend', () => {
    dragFrom = -1;
    show.invalidate();
    render();
  });

  // ===== The start-up =====

  render();

  // The mock plays by itself only while no live layer took its place.
  if (!globalThis.RcLive) {
    setInterval(show.tick, 40);
    setInterval(network.tickLatency, 1000);
  }
})();
