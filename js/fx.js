// Optional polish loaded from esm.sh: click sounds (button-sounds) and the metal medal ring (metal-fx from libraries.dev).
// Both fail silently: the lesson works without them.

// ---------- click sounds ----------
const SOUND = 'hi75-soft';
let sfx = null;
import('https://esm.sh/button-sounds@1.0.0')
  .then((m) => { m.setPath('assets/sfx/'); m.load(SOUND); sfx = m; })
  .catch(() => {});

export const muted = () => sessionStorage.getItem('ma-muted') === '1';
export const setMuted = (v) => sessionStorage.setItem('ma-muted', v ? '1' : '0');

const CLICKABLE = 'button, .btn, .station a, .backlink, .hud-rank';
addEventListener('pointerdown', (e) => {
  if (!sfx || muted() || !e.target.closest(CLICKABLE) || e.target.closest(':disabled')) return;
  sfx.press(SOUND, { volume: 0.4 });
  addEventListener('pointerup', () => sfx.release(SOUND, { volume: 0.4 }), { once: true });
});
// Keyboard activation (Enter/Space) gets the press sound too.
addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && sfx && !muted() && e.target.closest?.(CLICKABLE)) sfx.press(SOUND, { volume: 0.4 });
});

// ---------- metal medal ring ----------
let lib = null;
const roots = [];
const load = () => (lib ??= Promise.all([
  import('https://esm.sh/react@19.1.0'),
  import('https://esm.sh/react-dom@19.1.0/client'),
  import('https://esm.sh/metal-fx@2.0.11?deps=react@19.1.0,react-dom@19.1.0'),
]).catch(() => null));

// Wraps every `.medal[data-metal]` in a live metal ring (preset = 'silver' | 'gold').
export async function metalize(scope = document) {
  const nodes = [...scope.querySelectorAll('.medal[data-metal]')];
  if (!nodes.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const m = await load();
  if (!m) return;
  const [{ createElement: h }, { createRoot }, { MetalFx, isMetalFxSupported }] = m;
  if (!isMetalFxSupported()) return;
  for (const el of nodes) {
    if (!el.isConnected) continue;
    const host = document.createElement('span');
    host.className = 'medal-fx';
    el.replaceWith(host);
    const root = createRoot(host);
    root.render(h(MetalFx, { variant: 'circle', preset: el.dataset.metal, theme: 'light' },
      h('span', { className: el.className, dangerouslySetInnerHTML: { __html: el.innerHTML } })));
    roots.push(root);
  }
}

// Call before replacing page content so WebGL instances are released.
export function unmetalize() {
  while (roots.length) roots.pop().unmount();
}

// ---------- promotion fanfare (synthesised, so no audio file to ship) ----------
export function fanfare() {
  if (muted()) return;
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { // C5 E5 G5 C6
    const t = ctx.currentTime + i * 0.13, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (i === 3 ? 0.7 : 0.18));
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + 0.75);
  });
  setTimeout(() => ctx.close(), 1500);
}
