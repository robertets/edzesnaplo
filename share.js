// Edzésterv megosztása: a terv teljes tartalma a link # utáni részében van, ezt a böngésző nem küldi el a szervernek.
import { EXERCISES } from './data.js';
const clean = (s, n) => String(s).replace(/[|:,\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

export function encodePlan(name, days) {
  const text = ['1', clean(name, 40), ...days.map(([n, ids]) => `${clean(n, 30)}:${ids.join(',')}`)].join('|');
  return btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
// Idegen adat: csak ismert gyakorlatokat és ésszerű méretet fogadunk el
export function decodePlan(code) {
  try {
    if (code.length > 3000) return null;
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const [v, name, ...rest] = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, c => c.charCodeAt(0))).split('|');
    if (v !== '1' || rest.length < 2 || rest.length > 6) return null;
    const days = rest.map((r, i) => {
      const [n, ids = ''] = r.split(':');
      const ok = [...new Set(ids.split(','))].filter(id => EXERCISES.some(e => e.id === id && !e.old)).slice(0, 10);
      return [clean(n, 30) || `${i + 1}. nap`, ok];
    });
    if (days.some(d => !d[1].length)) return null;
    return { name: clean(name, 40) || 'Kapott terv', days };
  } catch { return null; }
}
