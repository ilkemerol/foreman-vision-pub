import type { AlertRef } from './logic/alerts.ts';
import { t } from './logic/i18n.ts';
import { drawIcon, iconRows, ICON_PX } from './logic/icon.ts';

let lastDot: boolean | null = null;

/** A dot on the favicon while someone waits. */
export function setFavicon(dot: boolean) {
  if (dot === lastDot) return;
  lastDot = dot;
  const c = document.createElement('canvas');
  c.width = c.height = ICON_PX * 2;
  drawIcon(c.getContext('2d')!, iconRows({ dot }), 2);
  (document.getElementById('favicon') as HTMLLinkElement).href = c.toDataURL();
}

/** A click brings the tab forward and selects the agent; without permission only title + favicon remain. */
export function desktopNotify(a: AlertRef, onClick: () => void) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    // No tag: a tag would silently replace a still-open notice when the same agent waits again
    const n = new Notification(`${a.project}: ${a.label}`, { body: a.reason || t('wait.you') });
    n.onclick = () => { window.focus(); onClick(); n.close(); };
  } catch { /* some environments throw on construction; title + favicon still carry the alert */ }
}

let audio: AudioContext | null = null;
let room: GainNode | null = null;

/** The dry path plus a short noise tail, the small room around the notes. */
function makeRoom(ctx: AudioContext) {
  const dry = ctx.createGain();
  const wet = ctx.createConvolver();
  const wetGain = ctx.createGain();
  const ir = ctx.createBuffer(2, ctx.sampleRate * 0.9, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.16));
  }
  wet.buffer = ir;
  wetGain.gain.value = 0.15;
  dry.gain.value = 0.3;
  dry.connect(ctx.destination);
  dry.connect(wet).connect(wetGain).connect(ctx.destination);
  return dry;
}

/** One short triangle tick whose pitch drops fast to 70 Hz, a small wooden "tok". */
function tick(ctx: AudioContext, out: AudioNode, t: number, freq: number) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(70, t + 0.041);
  g.gain.setValueAtTime(0.8, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.06);
}

/** Two rising ticks, 1040 Hz then 1300 Hz; peak 0.8 into the room's 0.3 dry gain. */
export function beep() {
  try {
    audio ??= new AudioContext();
    room ??= makeRoom(audio);
    void audio.resume(); // created before a user gesture it starts suspended
    const t = audio.currentTime + 0.01;
    for (const [f, at] of [[1040, 0], [1300, 0.11]]) tick(audio, room, t + at, f);
  } catch { /* no audio available: stay silent */ }
}
