// Copyright (c) 2026 Gabriel Worm
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Source: https://github.com/ntworm/ableton-rc-setlist

/*
 * The Network page: the server of this computer, the phone, the computers of
 * the show and the ones ready to pair, then the address and the certificate.
 */
(function appNetwork() {
  'use strict';

  const { state, $, esc, t, seg, switchOf, moreButton } = globalThis.RcApp;

  const MODE_KEY = { all: 'net.all', transport: 'net.transport', independent: 'net.independent' };

  /** The second line of a computer: its role, or how long it is silent. */
  function peerSub(peer, index) {
    if (!peer.ok) return `<div class="item-sub down">${t('net.down')} 12 s</div>`;
    // When this computer is a slave, the first of the others is its master.
    const isMaster = state.role === 'slave' && index === 0;
    const role = t(isMaster ? 'net.master' : 'net.slave');
    const mode = !isMaster
      ? ` · ${t('net.follows').toLowerCase()} ${t(MODE_KEY[peer.mode]).toLowerCase()}`
      : '';
    return `<div class="item-sub">${role}${mode}</div>`;
  }

  /** One computer that is on the network. */
  function peerRow(peer, index) {
    return `<div class="item"><span class="dot ${peer.ok ? 'ok' : 'down'}"></span>
          <div class="item-main"><div class="item-title">${esc(peer.name)}</div>${peerSub(peer, index)}</div>
          <span class="item-value" data-latency="${esc(peer.id)}">${peer.ok ? `${peer.ms} ms` : '—'}</span>
          ${moreButton('peer-menu', peer.id)}</div>`;
  }

  /** The computers that are ready to pair. */
  function foundRows() {
    return state.found
      .map(
        (peer) =>
          `<div class="item"><div class="item-main"><div class="item-title">${esc(peer.name)}</div><div class="item-sub">${esc(peer.ip)}</div></div><button type="button" class="btn" data-act="make-slave" data-arg="${esc(peer.id)}">${t('net.makeSlave')}</button></div>`,
      )
      .join('');
  }

  /** What a slave follows: everything, the transport, or nothing. */
  function followBlock() {
    if (state.role !== 'slave') return '';
    return `<div class="item"><div class="item-main"><div class="item-title">${t('net.follows')}</div></div></div>
           <div style="padding:0 0 12px">${seg(
             'follow-mode',
             [
               ['all', t('net.all')],
               ['transport', t('net.transport')],
               ['independent', t('net.independent')],
             ],
             state.followMode,
             'wide',
           )}</div>`;
  }

  /** The top of the page: the computers of the show and the ones to pair. */
  function networkTop(peers, found, follow) {
    return `
      <h2 class="group-title">${t('net.computers')}</h2>
      <div class="group">
        <div class="item"><span class="dot ${state.server.running ? 'ok' : 'down'}"></span>
          <div class="item-main"><div class="item-title">${t('net.this')}</div><div class="item-sub">${state.address}</div></div>
          ${seg(
            'role',
            [
              ['master', t('net.master')],
              ['slave', t('net.slave')],
            ],
            state.role,
          )}</div>
        ${follow}
        ${peers}
      </div>

      <h2 class="group-title">${t('net.ready')}</h2>
      <div class="group">${found}</div>
      <div class="inline-form">
        <input id="networkPairAddress" class="field" type="text" placeholder="${t('net.address')}" aria-label="${t('net.address')}" spellcheck="false" />
        <button type="button" class="btn" data-act="pair-address">${t('net.pair')}</button>
      </div>`;
  }

  /** Draws the Network page. */
  function renderNetwork() {
    const view = $('#view-network');
    const keep = $('.scroll', view)?.scrollTop ?? 0;
    const oldAddress = $('#networkPairAddress', view);
    const hadFocus = oldAddress && document.activeElement === oldAddress;
    const peers = state.peers.map((peer, index) => peerRow(peer, index)).join('');
    const found = foundRows();
    const follow = followBlock();
    const { phoneBlock, serverBlock, connectionBlock, drawQrs } = globalThis.RcApp.settings;
    const host = !globalThis.RcApp.IS_PHONE;
    view.innerHTML = `<div class="scroll"><div class="page">${host ? serverBlock() + phoneBlock() : ''}${networkTop(peers, found, follow)}${host ? connectionBlock() : ''}
    </div></div>`;
    drawQrs();
    if (oldAddress) {
      const address = $('#networkPairAddress', view);
      address.value = oldAddress.value;
      if (hadFocus) {
        address.focus({ preventScroll: true });
        address.setSelectionRange(
          oldAddress.selectionStart,
          oldAddress.selectionEnd,
          oldAddress.selectionDirection,
        );
      }
    }
    $('.scroll', view).scrollTop = keep;
  }

  /** Lets the latency of each computer breathe, as a live reading does. */
  function tickLatency() {
    for (const peer of state.peers) {
      if (!peer.ok) continue;
      peer.ms = Math.max(1, Math.min(18, peer.ms + Math.round(Math.random() * 4 - 2)));
      for (const cell of document.querySelectorAll(`[data-latency="${CSS.escape(peer.id)}"]`))
        cell.textContent = `${peer.ms} ms`;
    }
  }

  globalThis.RcApp.renderNetwork = renderNetwork;
  globalThis.RcApp.pages.network = renderNetwork;
  globalThis.RcApp.network = {
    render: () => globalThis.RcApp.render(),
    tickLatency,
  };
})();
