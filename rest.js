// Edzés közbeni segítség: ébren tartott képernyő és hangjelzés
let lock = null, wanted = false;
export async function awake(on) {
  wanted = on;
  if (!on) { const l = lock; lock = null; await l?.release().catch(() => {}); return; }
  if (lock || !navigator.wakeLock || document.hidden) return;
  try {
    const l = await navigator.wakeLock.request('screen');
    if (!wanted || lock) { l.release(); return; }
    lock = l;
    l.addEventListener('release', () => { if (lock === l) lock = null; });
  } catch { /* pl. energiatakarékos módban a rendszer nem engedi */ }
}
// A rendszer háttérbe kerüléskor elengedi, visszatéréskor újra kérjük
document.addEventListener('visibilitychange', () => { if (!document.hidden && wanted) awake(true); });
export const isAwake = () => !!lock;

let ctx = null, pending = [];
/* A hangot előre időzítjük, így akkor is megszólal, ha közben más app van elöl. Koppintásból kell hívni. */
export function beepIn(sec) {
  cancelBeep();
  try {
    ctx ??= new AudioContext();
    ctx.resume();
    for (const [dt, hz] of [[0, 880], [0.25, 880], [0.5, 1175]]) {
      const t = ctx.currentTime + sec + dt, o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = hz;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.22);
      pending.push(o);
    }
  } catch { /* nincs hang ezen az eszközön */ }
}
export function cancelBeep() { pending.forEach(o => { try { o.stop(); o.disconnect(); } catch { /* már lejárt */ } }); pending = []; }
