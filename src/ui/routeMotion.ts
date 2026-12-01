import type { TabId } from '../i18n/translations';

const damping = 'cubic-bezier(0.22, 1, 0.36, 1)';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const tabOrder: TabId[] = ['home', 'hardware', 'dsp', 'app', 'sn1'];

const beats: Record<TabId, string[]> = {
  home: ['#hero-eyebrow,.hero-title,.hero-desc', '.hero-graphic-canvas', '.hero-metrics,.hero-actions,.hero-bottom-bar'],
  hardware: ['.gfx-kicker,#gfx-title,.gfx-lead', '.gfx-content', '.gfx-specs,.gfx-cta-row,.gfx-picker,.gfx-stage figcaption'],
  dsp: ['#sub-code,#sub-title,#sub-subtitle,#sub-desc', '.subpage-scope-box', '#sub-status,.subpage-actions'],
  app: ['.app-badge,.app-hero-title,.app-hero-sub', '.app-hero-product', '.app-platform-tags,.app-enter-studio'],
  sn1: ['#sub-code,#sub-title,#sub-subtitle', '.sn1-product-stage', '.sn1-selector,.subpage-actions'],
};

export function initTabRail(buttons: HTMLButtonElement[]) {
  const bar = document.querySelector<HTMLElement>('.tab-bar')!;
  const rail = bar.querySelector<HTMLElement>('.tab-indicator')!;
  const scan = document.querySelector<HTMLElement>('.nav-scan')!;
  const range = document.createRange();
  let pulse: Animation | undefined;

  function align() {
    const button = buttons.find(button => button.classList.contains('active'));
    if (!button) return;
    range.selectNodeContents(button);
    const label = range.getBoundingClientRect();
    if (!label.width) return;
    const x = label.left - bar.getBoundingClientRect().left + bar.scrollLeft;
    rail.style.transform = `translateX(${x}px) scaleX(${label.width})`;
    rail.dataset.ready = '';
    if (button.offsetLeft < bar.scrollLeft || button.offsetLeft + button.offsetWidth > bar.scrollLeft + bar.clientWidth) {
      bar.scrollLeft = button.offsetLeft - (bar.clientWidth - button.offsetWidth) / 2;
    }
  }
  const resize = new ResizeObserver(align);
  [bar, ...buttons].forEach(el => resize.observe(el));
  document.fonts.ready.then(align);
  document.fonts.addEventListener('loadingdone', align);
  reduced.addEventListener('change', () => { if (reduced.matches) pulse?.cancel(); });
  return { align, select(tab: TabId, animate: boolean) {
    buttons.forEach(button => {
      const active = button.dataset.tab === tab;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    align();
    pulse?.cancel();
    if (animate && !reduced.matches) pulse = scan.animate([
      { transform:'translateX(-100%)', opacity:0 },
      { opacity:1, offset:.12 },
      { transform:'translateX(400%)', opacity:0 }
    ], { duration:240, easing:damping });
  }};
}

// Each instrument gets one reveal per visit to the site, including across a language rerender.
const seenSignals = new Set<string>();
const signalTargets = new Map<string, Element>();
const signals = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const id = entry.target.id;
    if (!entry.isIntersecting || signalTargets.get(id) !== entry.target || seenSignals.has(id)) continue;
    seenSignals.add(id);
    signals.unobserve(entry.target);
    signalTargets.delete(id);
    if (reduced.matches) continue;
    const trace = entry.target.querySelector('.signal-draw');
    const draw = trace?.animate([{transform:'scaleX(0)'}, {transform:'scaleX(1)'}], {duration:420, easing:damping});
    if (draw) {
      const stop = () => { if (reduced.matches) draw.cancel(); };
      reduced.addEventListener('change', stop);
      draw.finished.catch(() => {}).finally(() => reduced.removeEventListener('change', stop));
    }
  }
}, {threshold:.12});

export function observeSignal(target: Element) {
  if (seenSignals.has(target.id)) return;
  const old = signalTargets.get(target.id);
  if (old) signals.unobserve(old);
  signalTargets.set(target.id, target);
  signals.observe(target);
}

export function initRouteMotion(setRunning: (running:boolean) => void) {
  let generation = 0;
  let native: ViewTransition | undefined;
  let settleNow: (() => void) | undefined;
  const effects = new Set<Animation>();

  function clear() {
    for (const animation of effects) animation.cancel();
    effects.clear();
    native?.skipTransition();
    native = undefined;
  }
  reduced.addEventListener('change', () => { if (reduced.matches) settleNow?.(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) settleNow?.(); });

  function animate(el: Element, frames: Keyframe[], duration: number, delay = 0) {
    const a = el.animate(frames, {duration, delay, easing:damping, fill:'backwards'});
    effects.add(a);
    return a.finished.catch(() => {}).finally(() => effects.delete(a));
  }

  return async function transition(tab:TabId, dir:number, initial:boolean, outgoing:HTMLElement, swap:()=>HTMLElement) {
    const token = ++generation;
    clear();
    let target: HTMLElement | undefined;
    const mount = () => { if (token === generation && !target) target = swap(); };
    const finish = () => {
      if (token !== generation) return;
      settleNow = undefined;
      delete document.documentElement.dataset.tabMotion;
      native = undefined;
      setRunning(true);
    };
    settleNow = () => { ++generation; clear(); if (!target) swap(); settleNow = undefined;
      delete document.documentElement.dataset.tabMotion; setRunning(true); };
    if (reduced.matches || document.hidden) { mount(); finish(); return; }

    setRunning(false);
    const root = document.documentElement;
    root.dataset.tabMotion = 'active';
    root.style.setProperty('--route-exit', `${-8*dir}px`);
    root.style.setProperty('--route-enter', `${14*dir}px`);

    function enterBeats(delay:number, budget=260) {
      return Promise.all(beats[tab].flatMap((selector,i) =>
        Array.from(target!.querySelectorAll(selector), el => animate(el, [
          {transform:i===1?'translateY(10px) scale(.992)':'translateY(10px)',opacity:0},
          {transform:'none',opacity:1},
        ], budget-i*60, delay+i*60))
      ));
    }

    try {
      if (!initial && typeof document.startViewTransition === 'function') {
        // Snapshot only the viewport. The shared hardware/DSP/SN-1 shell can now change
        // once, while the previous image completes its exit above the incoming view.
        const vt = document.startViewTransition(mount);
        native = vt;
        await vt.ready;
        if (token !== generation) return;
        await Promise.all([vt.finished, enterBeats(60)]);
      } else {
        if (!initial) {
          await animate(outgoing, [{opacity:1,transform:'none'}, {opacity:0,transform:`translateX(${-8*dir}px)`}],110);
          if (token !== generation) return;
        }
        mount();
        const duration = initial ? 260 : 210;
        await Promise.all([
          animate(target!, [{opacity:0,transform:`translateX(${14*dir}px)`}, {opacity:1,transform:'none'}],duration),
          enterBeats(0, duration),
        ]);
      }
    } catch {
      // A hidden document or an interrupted snapshot still commits the latest route.
      mount();
    } finally { finish(); }
  };
}
