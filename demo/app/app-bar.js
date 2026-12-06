// Copyright (c) 2026 Gabriel Worm
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Source: https://github.com/ntworm/ableton-rc-setlist

/*
 * The top bar of the window: the tabs, the lock, the pencil of the Edit mode
 * and the dot of the connection, with the panel that dot opens.
 */
(function appBar() {
  'use strict';

  const { state, TABS, ICON, t, $, esc } = globalThis.RcApp;

  /**
   * Puts new markup in an element only when it changed: a button rebuilt
   * between the press and the release of a click loses the click.
   */
  function setMarkup(element, html) {
    if (element.dataset.markup === html) return;
    element.dataset.markup = html;
    element.innerHTML = html;
  }

  /** True on a phone whose browser can take one element to full screen. */
  function canFullscreen() {
    if (!globalThis.RcApp.IS_PHONE) return false;
    if (document.fullscreenEnabled === false) return false;
    const root = document.documentElement;
    return Boolean(root.requestFullscreen || root.webkitRequestFullscreen);
  }

  /** The button of full screen, or nothing where the browser has none (iPhone). */
  function fullscreenButton() {
    if (!canFullscreen()) return '';
    const on = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const label = t(on ? 'bar.fullscreenExit' : 'bar.fullscreen');
    return `<button type="button" class="icon-btn mode-pencil" data-act="fullscreen" aria-pressed="${String(on)}" title="${label}" aria-label="${label}">${on ? ICON.fullscreenExit : ICON.fullscreen}</button>`;
  }

  /** Draws the tabs, the lock and the connection dot. */
  function renderBar() {
    const tabs = TABS.map(
      (tab) =>
        `<button type="button" class="tab" role="tab" data-act="tab" data-arg="${tab}" aria-selected="${String(tab === state.tab)}">${t(`tab.${tab}`)}</button>`,
    ).join('');
    setMarkup($('#tabs'), tabs);
    const lock = $('#btnLock');
    setMarkup(lock, state.locked ? ICON.lock : ICON.unlock);
    lock.setAttribute('aria-pressed', String(state.locked));
    lock.dataset.act = 'lock';
    const lockLabel = t(state.locked ? 'bar.unlock' : 'bar.lock');
    lock.title = lockLabel;
    lock.setAttribute('aria-label', lockLabel);
    // Edit mode is one pencil: lit when on. It sits left of the lock and is
    // gone on the other pages, so the lock and the dot keep the corner.
    setMarkup(
      $('#modeSwitch'),
      `<button type="button" class="icon-btn mode-pencil" data-act="mode" data-arg="${state.mode === 'edit' ? 'show' : 'edit'}" aria-pressed="${String(state.mode === 'edit')}" title="${t('show.modeEdit')}" aria-label="${t('show.modeEdit')}" ${state.tab === 'show' ? '' : 'hidden'}>${ICON.pencil}</button>${fullscreenButton()}`,
    );
    const peerDown = state.peers.some((peer) => !peer.ok);
    let dotClass = 'down';
    if (state.liveConnected) dotClass = peerDown ? 'warn' : 'ok';
    $('#statusDot').className = `dot ${dotClass}`;
    // The dot says it all while Live answers; the words come when it does not.
    $('#statusText').textContent = state.liveConnected ? '' : t('bar.noLive');
    const status = $('#btnStatus');
    status.dataset.act = 'status';
    status.title = t(state.liveConnected ? 'bar.live' : 'bar.noLive');
    for (const view of document.querySelectorAll('.view')) {
      view.classList.toggle('on', view.dataset.view === state.tab);
    }
    document.body.classList.toggle('is-playing', state.playing);
    document.body.classList.toggle('is-stopped', !state.playing);
  }

  /** What the dot of the bar opens: who is connected, and how well. */
  function statusPanel() {
    const row = (dot, label, value, latency = '') =>
      `<div class="st-row"><span class="dot ${dot}"></span><span class="st-l">${esc(label)}</span><span class="st-v" ${latency}>${esc(value)}</span></div>`;
    const server = state.server;
    const address = state.addresses.find((entry) => entry.ip === state.address);
    const peers = state.peers
      .map((peer, index) => {
        const isMaster = state.role === 'slave' && index === 0;
        const role = t(isMaster ? 'net.master' : 'net.slave');
        if (!peer.ok) return row('down', `${peer.name} · ${role}`, t('st.down'));
        return row(
          'ok',
          `${peer.name} · ${role}`,
          `${peer.ms} ms`,
          `data-latency="${esc(peer.id)}"`,
        );
      })
      .join('');
    return `${row(state.liveConnected ? 'ok' : 'down', 'Live', state.liveConnected ? server.bridge : t('cfg.bridgeDown'))}
      ${row(server.running ? 'ok' : 'down', t('st.server'), `https · ${t('cfg.port')} ${server.port}`)}
      ${row('', t('st.network'), `${state.address} · ${address ? address.label : ''}`)}
      <hr />
      ${row(server.running ? 'ok' : 'down', `${t('net.this')} · ${t(state.role === 'master' ? 'net.master' : 'net.slave')}`, '')}
      ${peers}
      ${row(state.link.on ? 'ok' : '', 'Link', state.link.on ? (state.link.peers == null ? t('net.linkLive') : `${state.link.peers} ${t('net.linkPeers')}`) : t('net.linkOff'))}
      <hr />
      <button type="button" data-act="tab" data-arg="network"><span>${t('tab.network')}</span>${ICON.right}</button>`;
  }

  for (const name of ['fullscreenchange', 'webkitfullscreenchange']) {
    document.addEventListener(name, () => renderBar());
  }

  globalThis.RcApp.renderBar = renderBar;
  globalThis.RcApp.statusPanel = statusPanel;
})();
