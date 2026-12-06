/*
 * Count-in — the one bar you hear before the transport starts.
 *
 * This used to be done by rewinding Live's playhead one bar and starting
 * there, which had three consequences the operator felt on stage: the bar
 * belonged to the previous song, so the count was heard at that song's tempo;
 * that bar's audio played; and making the count audible meant switching Live's
 * metronome on, overriding a click the operator had deliberately turned off.
 *
 * So the count is produced here instead, in the browser, and Live is started at
 * the beat it was already sitting on. Live's transport and metronome are never
 * touched to produce it.
 *
 * The planning is pure and returns offsets in milliseconds from the moment the
 * count begins. The caller converts those to whatever clock it schedules on —
 * the Web Audio clock for the sound, so the beats do not drift with the main
 * thread, and a timer for the Play command.
 */
(function countInModule(globalScope) {
  'use strict';

  /** Beats per bar outside this range are a misread signature, not a count. */
  const MIN_BEATS = 1;
  const MAX_BEATS = 16;
  const MIN_BPM = 20;
  const MAX_BPM = 999;

  /**
   * The tempo to count at.
   *
   * `declaredTempo` is what the setlist declares for the playhead — the last
   * `[bpm]` at or before it. `tempo` is whatever Live is sitting at, which in a
   * set with arrangement automation is whatever the previous song left behind.
   * Counting at the declared tempo is the whole point of moving the count here,
   * so Live's tempo is only the fallback for a set that declares nothing.
   */
  function countInTempo(state) {
    const usable = (value) =>
      typeof value === 'number' && Number.isFinite(value) && value >= MIN_BPM && value <= MAX_BPM
        ? value
        : null;
    if (!state) return null;
    const declared = usable(state.declaredTempo);
    return declared !== null ? declared : usable(state.tempo);
  }

  /**
   * Lay out one bar of clicks and decide when to send Play.
   *
   * Returns null when the inputs cannot describe a bar, and the caller then
   * starts playback with no count rather than inventing one.
   *
   * `latencyMs` is how long Play takes to travel to Live and be heard: the
   * WebSocket hop, the OSC hop and Live's own scheduling. Play is therefore
   * sent that far ahead of the downbeat, so the transport arrives on it rather
   * than after it. It is never sent before the count begins — with a very slow
   * tempo or an implausible latency, an early send would start playback under
   * the count instead of after it.
   */
  function planCountIn(options) {
    const opts = options || {};
    const bpm = opts.bpm;
    if (typeof bpm !== 'number' || !Number.isFinite(bpm) || bpm < MIN_BPM || bpm > MAX_BPM) {
      return null;
    }

    const raw = opts.beatsPerBar;
    if (typeof raw !== 'number' || !Number.isFinite(raw)) return null;
    const beatsPerBar = raw;
    if (beatsPerBar < MIN_BEATS || beatsPerBar > MAX_BEATS) return null;

    const latencyMs =
      typeof opts.latencyMs === 'number' && Number.isFinite(opts.latencyMs) && opts.latencyMs >= 0
        ? opts.latencyMs
        : 0;

    const intervalMs = 60000 / bpm;
    const beats = [];
    for (let index = 0; index < beatsPerBar; index++) {
      beats.push({ index, offsetMs: index * intervalMs, accent: index === 0 });
    }

    const downbeatOffsetMs = beatsPerBar * intervalMs;
    const sendPlayOffsetMs = Math.max(0, downbeatOffsetMs - latencyMs);

    return { bpm, beatsPerBar, intervalMs, beats, downbeatOffsetMs, sendPlayOffsetMs };
  }

  /**
   * The count the server announced, on this page's clock.
   *
   * The server fixes the bar in its own `Date.now()` time (`startAt`,
   * `downbeatAt`) and says what its clock read when it sent it
   * (`serverNow`). Only the differences are used, so a phone whose clock
   * is off still counts right; the hop of the message is the only error, and
   * on the computer that runs Live it is none. Returns `performance.now()`
   * moments, or null for a server that sends only `sendPlayOffsetMs` (the
   * caller then plans the bar itself, as before).
   */
  function timelineOf(payload, receivedAt) {
    const p = payload || {};
    const finite = (value) => typeof value === 'number' && Number.isFinite(value);
    if (![p.serverNow, p.startAt, p.downbeatAt, p.beatMs, p.beats].every(finite)) return null;
    // A count into a pickup is a bar plus the beats before the locator.
    if (p.beatMs <= 0 || p.beats < 1 || p.beats > MAX_BEATS * 2) return null;
    const bar = finite(p.barBeats) && p.barBeats >= 1 ? p.barBeats : p.beats;
    const start = receivedAt + (p.startAt - p.serverNow);
    const beats = [];
    for (let barStart = 0; barStart < p.beats; barStart += bar) {
      const length = Math.min(bar, p.beats - barStart);
      for (let beat = 0; beat < length; beat++) {
        beats.push({
          index: beats.length,
          at: start + (barStart + beat) * p.beatMs,
          accent: beat === 0,
        });
      }
    }
    return {
      beats,
      beatMs: p.beatMs,
      start,
      downbeat: receivedAt + (p.downbeatAt - p.serverNow),
    };
  }

  /**
   * The audio-clock time at which a sound is heard at the `performance.now()`
   * moment `at`. `getOutputTimestamp` pairs the two clocks at the output, so
   * the output's own delay is already in it; without it the reported
   * latencies are taken off by hand.
   */
  function audioTimeAt(ctx, at, perfNow) {
    const stamp = typeof ctx.getOutputTimestamp === 'function' ? ctx.getOutputTimestamp() : null;
    if (stamp && stamp.performanceTime > 0 && Number.isFinite(stamp.contextTime)) {
      return stamp.contextTime + (at - stamp.performanceTime) / 1000;
    }
    const lag = ctx.outputLatency || ctx.baseLatency || 0;
    return ctx.currentTime + (at - perfNow) / 1000 - lag;
  }

  const AUDIO_STORAGE_KEY = 'rc-setlist.count-in-audio';
  function browserCountInAudioEnabled(storage) {
    if (!storage) return true;
    try {
      const val = storage.getItem(AUDIO_STORAGE_KEY);
      // Default ON; only disabled when explicitly set to 'false'
      return val !== 'false';
    } catch (e) {
      return true;
    }
  }

  globalScope.RcCountIn = {
    countInTempo,
    planCountIn,
    timelineOf,
    audioTimeAt,
    MIN_BPM,
    MAX_BPM,
    AUDIO_STORAGE_KEY,
    browserCountInAudioEnabled,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
