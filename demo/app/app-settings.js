// Copyright (c) 2026 Gabriel Worm
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Source: https://github.com/ntworm/ableton-rc-setlist

/*
 * The Settings page: Live, the options, the shortcuts, the licence and help.
 * It also draws the phone and the server blocks that the Network page shows.
 */
(function appSettings() {
  'use strict';

  const { state, $, esc, t, seg, switchOf, ICON, getLang, openSheet } = globalThis.RcApp;

  /** The address a phone opens for the chosen page. */
  function phoneUrl() {
    return state.phone?.control ? (state.phone[state.qrTarget] ?? '') : '';
  }

  /** Paints a QR code into an element. */
  function drawQr(element, text) {
    if (!element || !text || typeof globalThis.QRCode !== 'function') return;
    element.innerHTML = '';
    new globalThis.QRCode(element, {
      text,
      width: 384,
      height: 384,
      colorDark: '#000000',
      colorLight: '#ffffff',
      correctLevel: globalThis.QRCode.CorrectLevel.M,
    });
  }

  const linkRow = (label, act, value = '') =>
    `<div class="item tap" style="min-height:52px" data-act="${act}"><div class="item-main"><div class="item-title">${esc(label)}</div></div>${value ? `<span class="item-value muted">${esc(value)}</span>` : ''}${ICON.right}</div>`;

  /** The options of the box of the address. */
  function addressOptions() {
    return state.addresses
      .map(
        (address) =>
          `<option value="${address.ip}" ${address.ip === state.address ? 'selected' : ''}>${address.ip} · ${esc(address.label)}</option>`,
      )
      .join('');
  }

  /** The block that shows the certificate, when it is open. */
  function certBlock(certUrl) {
    if (!state.certOpen) return '';
    return `<div class="qr-block"><div class="qr" id="qrCert"></div><div class="qr-url">${esc(certUrl)}</div></div>
         <ol class="steps"><li>${t('cfg.cert1')}</li><li>${t('cfg.cert2')}</li><li>${t('cfg.cert3')}</li></ol>`;
  }

  /** The RC Bridge in Live: whether it answers, and which one is installed. */
  function liveBlock(server) {
    return `
      <h2 class="group-title">${t('cfg.live')}</h2>
      <div class="group">
        <div class="item"><span class="dot ${state.liveConnected ? 'ok' : 'down'}"></span><div class="item-main"><div class="item-title">${esc(server.bridge || 'RC Bridge')}</div><div class="item-sub ${state.liveConnected ? '' : 'down'}">${t(state.liveConnected ? 'cfg.bridgeOk' : 'cfg.bridgeDown')}</div></div><button type="button" class="btn" data-act="bridge-test">${t('cfg.test')}</button></div>
        ${bridgeInstallRow()}
      </div>
      ${state.bridgeOld ? `<p class="note warn">${esc(t('cfg.bridgeOld'))}</p>` : ''}`;
  }

  /** The row that puts the RC Bridge of the app into Live, in the app window only. */
  function bridgeInstallRow() {
    if (!state.bridgeBundled) return '';
    const bundled = state.bridgeBundled;
    const installed = state.bridgeInstalled;
    const current = Boolean(installed) && installed === bundled;
    let sub = t('cfg.bridgeNone').replace('{v}', bundled);
    if (current) sub = t('cfg.bridgeSame').replace('{v}', installed);
    else if (installed)
      sub = t('cfg.bridgeOlder').replace('{old}', installed).replace('{v}', bundled);
    const stale = Boolean(installed) && !current;
    return `<div class="item"><div class="item-main"><div class="item-title wrap">${t('cfg.bridgeRow')}</div><div class="item-sub ${stale ? 'down' : ''}">${esc(sub)}</div></div><button type="button" class="btn ${current ? '' : 'primary'}" data-act="install-bridge">${t(current ? 'cfg.reinstall' : 'cfg.install')}</button></div>`;
  }

  /** The line under Link: who is on it, or that it is off. */
  function linkSub(link) {
    if (!link.on) return t('net.linkOff');
    const who = link.peers == null ? t('net.linkLive') : `${link.peers} ${t('net.linkPeers')}`;
    return `${who} · ${state.tempo.toFixed(1)} BPM`;
  }

  /** The guide track: chosen by name among the tracks of the set. */
  function guideRow() {
    const guide = state.guide || { track: '', tracks: [], found: false };
    const names = [...new Set(guide.tracks.filter(Boolean))];
    const options = names.map(
      (name) =>
        `<option value="${esc(name)}" ${name === guide.track ? 'selected' : ''}>${esc(name)}</option>`,
    );
    if (guide.track && !names.includes(guide.track)) {
      options.unshift(
        `<option value="${esc(guide.track)}" selected>${esc(guide.track)} (${t('cfg.guideGone')})</option>`,
      );
    }
    options.unshift(
      `<option value="" ${guide.track ? '' : 'selected'}>${t('cfg.guideNone')}</option>`,
    );
    return `<div class="item"><div class="item-main"><div class="item-title">${t('cfg.guide')}</div><div class="item-sub">${t('cfg.guideHint')}</div></div>
      <select class="field" id="guideSelect" aria-label="${t('cfg.guide')}" style="width:42%;flex:0 0 42%;font-size:14px">${options.join('')}</select></div>`;
  }

  /** The switches of this computer: how it moves Live, and Link. */
  function optionsBlock() {
    const link = state.link || {};
    return `
      <h2 class="group-title">${t('cfg.options')}</h2>
      <div class="group">
        ${guideRow()}
        <div class="item"><div class="item-main"><div class="item-title wrap">${t('cfg.writeTempo')}</div><div class="item-sub">${t('cfg.writeTempoHint')}</div></div>${switchOf('write-tempo', state.writeTempo, t('cfg.writeTempo'))}</div>
        ${linkRow(t('cfg.clickSound'), 'click-sound', globalThis.RcApp.click?.summary() || '')}
        <div class="item"><span class="dot ${link.on ? 'ok' : ''}"></span><div class="item-main"><div class="item-title">${t('net.link')}</div><div class="item-sub">${linkSub(link)}</div></div>${switchOf('link', link.on, t('net.link'))}</div>
        <div class="item"><div class="item-main"><div class="item-title wrap">${t('net.startStop')}</div></div>${switchOf('link-start-stop', link.on && link.startStop, t('net.startStop'))}</div>
        <div class="item"><div class="item-main"><div class="item-title wrap">${t('cfg.autoReport')}</div><div class="item-sub">${t('cfg.autoReportHint')}</div></div>${switchOf('auto-report-toggle', Boolean(globalThis.RcApp.report?.autoOn()), t('cfg.autoReport'))}</div>
        <div class="item"><div class="item-main"><div class="item-title">${t('cfg.language')}</div></div>${seg(
          'lang',
          [
            ['pt', 'PT'],
            ['en', 'EN'],
          ],
          getLang(),
        )}</div>
      </div>`;
  }

  /** Live, the options, the shortcuts, the licence and help, the most used first. */
  function settingsBody(server) {
    const license = state.license || { status: 'none' };
    return `
      ${liveBlock(server)}
      ${optionsBlock()}

      <h2 class="group-title">${t('cfg.shortcuts')}</h2>
      <div class="group">${linkRow(t('cfg.midi'), 'midi')}${linkRow(t('cfg.keyboard'), 'keyboard')}</div>

      <h2 class="group-title">${t('cfg.license')}</h2>
      <div class="group">${linkRow(t('cfg.license'), 'license', t(`lic.${license.status}`))}</div>

      <h2 class="group-title">${t('cfg.info')}</h2>
      <div class="group">${state.update ? linkRow(t('cfg.update'), 'update', state.update.version) : ''}${globalThis.rcDesktop ? linkRow(t('cfg.setup'), 'setup') : ''}${linkRow(t('cfg.help'), 'help')}${linkRow(t('cfg.report'), 'report')}${linkRow(t('cfg.logs'), 'logs')}${linkRow(t('cfg.about'), 'about', `RC Setlist ${state.version || ''}`.trim())}</div>

      <div class="mock-box">
        <h2 class="group-title">${t('cfg.mock')}</h2>
        <div class="item"><div class="item-main"><div class="item-title">${t('cfg.mockLive')}</div></div>${switchOf('mock-live', state.liveConnected, t('cfg.mockLive'))}</div>
        <div class="item"><div class="item-main"><div class="item-title">${t('cfg.mockAlert')}</div></div>${switchOf('mock-alert', state.peerAlert, t('cfg.mockAlert'))}</div>
      </div>`;
  }

  // ===== The parts the Network page draws: the phone and the server =====

  /** The buttons that start, stop and restart the server. */
  function serverButtons(server) {
    if (!server.running) {
      return `<button type="button" class="btn primary" data-act="server-start">${t('cfg.start')}</button>`;
    }
    return `<button type="button" class="btn danger" data-act="server-stop">${t('cfg.stop')}</button><button type="button" class="btn" data-act="server-restart">${t('cfg.restart')}</button>`;
  }

  /** The QR a phone opens. */
  function phoneBlock() {
    if (!state.phone?.control) {
      return `<h2 class="group-title">${t('cfg.phone')}</h2><p class="note">${t('cfg.phoneUnavailable')}</p>`;
    }
    return `
      <h2 class="group-title">${t('cfg.phone')}</h2>
      ${seg(
        'qr-target',
        [
          ['control', t('cfg.control')],
          ['display', t('cfg.display')],
        ],
        state.qrTarget,
        'wide',
      )}
      <div class="qr-block"><div class="qr" id="qrPhone"></div><div class="qr-url">${esc(phoneUrl())}</div></div>
      <div class="btn-row">
        <button type="button" class="btn" data-act="copy-url">${t('cfg.copy')}</button>
        <button type="button" class="btn" data-act="open-url">${t('cfg.open')}</button>
      </div>
      <p class="note">${t('cfg.sameWifi')}</p>`;
  }

  /** The server of this computer: whether it runs, with its buttons beside it. */
  function serverBlock() {
    const server = state.server;
    return `
      <h2 class="group-title">${t('cfg.server')}</h2>
      <div class="group">
        <div class="item"><span class="dot ${server.running ? 'ok' : 'down'}"></span><div class="item-main"><div class="item-title">${t(server.running ? 'cfg.running' : 'cfg.stopped')}</div><div class="item-sub">${t('cfg.port')} ${server.port}</div></div>${serverButtons(server)}</div>
      </div>`;
  }

  /** The address the phones use and the certificate, at the bottom of Network. */
  function connectionBlock() {
    if (!state.phone?.control) return '';
    const server = state.server;
    const certUrl = `http://${state.address}:${server.caPort}/`;
    return `
      <h2 class="group-title">${t('cfg.connection')}</h2>
      <div class="group">
        <div class="item"><div class="item-main"><div class="item-title">${t('cfg.address')}</div></div>
          <select class="field" id="addressSelect" style="width:auto;max-width:62%;font-size:14px">${addressOptions()}</select></div>
        <div class="item tap" data-act="cert-toggle"><div class="item-main"><div class="item-title">${t('cfg.certRow')}</div><div class="item-sub">${t('cfg.cert')} · ${t('cfg.certSub')} · ${t('cfg.port')} ${server.caPort}</div></div>${state.certOpen ? ICON.down : ICON.right}</div>
        ${certBlock(certUrl)}
      </div>`;
  }

  /** Paints the QR codes of the phone and of the certificate, when on screen. */
  function drawQrs() {
    if (document.getElementById('qrPhone')) drawQr($('#qrPhone'), phoneUrl());
    if (state.certOpen && document.getElementById('qrCert'))
      drawQr($('#qrCert'), `http://${state.address}:${state.server.caPort}/`);
  }

  /** Draws the Settings page. */
  function renderSettings() {
    const view = $('#view-settings');
    const keep = $('.scroll', view)?.scrollTop ?? 0;
    view.innerHTML = `<div class="scroll"><div class="page">${settingsBody(state.server)}
    </div></div>`;
    $('.scroll', view).scrollTop = keep;
  }

  /** The sheet that lists the MIDI notes or the keys of each action. */
  function openMappingSheet(kind) {
    const rows = state[kind]
      .map(
        ([key, value]) =>
          `<div class="item"><div class="item-main"><div class="item-title">${esc(t(key).replace(/ \(.*\)$/, ''))}</div><div class="item-sub">${esc(value || t('cfg.none'))}</div></div><button type="button" class="btn" data-act="noop">${t('cfg.learn')}</button></div>`,
      )
      .join('');
    openSheet(t(kind === 'midi' ? 'cfg.midi' : 'cfg.keyboard'), rows, false);
  }

  globalThis.RcApp.renderSettings = renderSettings;
  globalThis.RcApp.pages.settings = renderSettings;
  globalThis.RcApp.settings = {
    // The phone and the server are on the Network page: redraw the page on screen.
    render: () => globalThis.RcApp.render(),
    phoneUrl,
    phoneBlock,
    serverBlock,
    connectionBlock,
    drawQrs,
    openMappingSheet,
  };
})();
