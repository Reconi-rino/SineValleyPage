import alignment from './alignment.json';
import type { Lang } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';

type Radio = 'ble' | 'oled';
type Module = keyof typeof alignment.modules;
const svgNS = 'http://www.w3.org/2000/svg';

export function initWorkbench(root: HTMLElement) {
  const scene = root.querySelector('svg')!;
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('button[data-unit]'));
  const handles = new Map<Module, SVGGElement>();
  const [ox, oy] = alignment.originPx;
  const [dx, dy] = alignment.slidePerMmPx;
  const [w, h] = alignment.canvasPx;
  let radio: Radio = 'oled';
  let attached = true;
  let language: Lang = 'zh';

  function select(unit: Module) {
    if (unit === 'control') attached = !attached;
    if (unit === 'ble' || unit === 'oled') radio = unit;
    sync();
  }

  // Paint far-to-near. The PNG canvas origin is the front left foot of each housing.
  for (const unit of ['control', 'ble', 'oled', 'basic'] as const) {
    const spec = alignment.modules[unit];
    const anchor = document.createElementNS(svgNS, 'g');
    anchor.setAttribute('transform', `translate(${spec.assembledOffsetMm * dx} ${spec.assembledOffsetMm * dy})`);
    const moving = document.createElementNS(svgNS, 'g');
    moving.classList.add('sn1-piece');
    moving.dataset.unit = unit;
    const image = document.createElementNS(svgNS, 'image');
    image.setAttribute('href', new URL(`./${unit}.png`, import.meta.url).href);
    image.setAttribute('x', String(-ox));
    image.setAttribute('y', String(-oy));
    image.setAttribute('width', String(w));
    image.setAttribute('height', String(h));
    moving.append(image);
    if (unit !== 'basic') {
      // Hit only the projected enclosure; transparent PNG padding must pass clicks through.
      const x = dx * spec.widthMm, y = dy * spec.widthMm;
      const backX = -dx * alignment.depthMm, backY = dy * alignment.depthMm;
      const top = -alignment.enclosureHeightMm * alignment.pixelsPerMm *
        Math.cos(alignment.cameraElevationDeg * Math.PI / 180);
      const hit = document.createElementNS(svgNS, 'polygon');
      hit.setAttribute('points', [[0,0],[x,y],[x,y+top],[x+backX,y+backY+top],
        [backX,backY+top],[backX,backY]].map(p => p.join(',')).join(' '));
      hit.setAttribute('fill','transparent');
      hit.addEventListener('click', () => select(unit === 'control' ? unit : radio === 'ble' ? 'oled' : 'ble'));
      moving.append(hit);
    }
    anchor.append(moving);
    scene.append(anchor);
    handles.set(unit,moving);
  }
  const control = handles.get('control')!;
  control.style.setProperty('--undock-x', `${dx * 36}px`);
  control.style.setProperty('--undock-y', `${dy * 36}px`);
  buttons.forEach(b => b.addEventListener('click', () => select(b.dataset.unit as Module)));
  function sync() {
    const s = TRANSLATIONS[language].sn1;
    for (const unit of ['ble','oled'] as const) {
      handles.get(unit)!.classList.toggle('is-away', radio !== unit);
    }
    control.classList.toggle('is-undocked', !attached);
    buttons.forEach(b => {
      const unit = b.dataset.unit!;
      b.setAttribute('aria-pressed', String(unit === 'control' ? attached : unit === radio));
      b.querySelector('strong')!.textContent = unit === 'ble' ? s.bleTitle : unit === 'oled' ? s.oledTitle : s.knobTitle;
    });
    root.querySelector('[data-connection]')!.textContent = attached ? s.attached : s.detached;
    root.querySelector('[data-selection]')!.textContent = `Basic + ${radio === 'ble' ? '2A' : '2B'}${attached ? ' + 3' : ''}`;
    root.querySelector('[data-label]')!.textContent = s.stageHead;
    scene.setAttribute('aria-label', s.stageHead);
  }
  sync();
  return (lang: Lang) => { language = lang; sync(); };
}

