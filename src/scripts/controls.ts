const THEME_KEY = 'noriumx-tema';
const LANG_KEY = 'noriumx-idioma';

/** Angle of the logo's diagonal stroke, in radians. Keep in sync with --slash-angle. */
const ANGLE = (44.2 * Math.PI) / 180;
/** Centre of the stroke inside the logo, as fractions of its box. */
const STROKE_CENTRE = { x: 0.496, y: 0.507 };

const root = document.documentElement;

function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable: the choice lasts only for this page */
  }
}

function reducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Remember the language a visitor picks, so the home page respects it next time. */
export function initLanguageLinks(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[data-lang]').forEach((link) => {
    link.addEventListener('click', () => {
      if (link.dataset.lang) store(LANG_KEY, link.dataset.lang);
    });
  });
}

/**
 * Theme switch. A frozen copy of the screen is cut in two along the logo's
 * stroke; the halves slide apart and reveal the new theme underneath.
 */
export function initThemeToggle(): void {
  const toggle = document.querySelector<HTMLButtonElement>('#cambiar-tema');
  const stage = document.querySelector<HTMLElement>('.stage');
  const mark = document.querySelector<HTMLElement>('.mark');
  if (!toggle || !stage || !mark) return;

  let busy = false;
  const isLight = () => root.dataset.tema === 'claro';

  const updateLabel = () => {
    const label = isLight() ? toggle.dataset.toDark : toggle.dataset.toLight;
    if (label) toggle.setAttribute('aria-label', label);
  };

  const applyTheme = (light: boolean) => {
    if (light) root.dataset.tema = 'claro';
    else delete root.dataset.tema;
    store(THEME_KEY, light ? 'claro' : 'oscuro');
    updateLabel();
  };

  // A half-plane bounded by the line through p along the stroke.
  // side -1 keeps the upper-left half, +1 the lower-right half.
  const half = (p: { x: number; y: number }, side: -1 | 1): string => {
    const reach = 3 * (innerWidth + innerHeight);
    const d = { x: Math.cos(ANGLE), y: -Math.sin(ANGLE) };
    const n = { x: Math.sin(ANGLE), y: Math.cos(ANGLE) };
    const corners = [
      [p.x - d.x * reach, p.y - d.y * reach],
      [p.x + d.x * reach, p.y + d.y * reach],
      [p.x + d.x * reach + side * n.x * reach, p.y + d.y * reach + side * n.y * reach],
      [p.x - d.x * reach + side * n.x * reach, p.y - d.y * reach + side * n.y * reach],
    ];
    return `polygon(${corners.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  };

  // A copy of the screen as it looks now, in the current theme.
  const snapshot = (clip: string): HTMLElement => {
    const piece = document.createElement('div');
    piece.className = `slice ${isLight() ? 'tema-claro' : 'tema-oscuro'}`;
    piece.setAttribute('aria-hidden', 'true');
    piece.inert = true;
    piece.style.clipPath = clip;
    const copy = stage.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    copy.style.transform = `translateY(${-scrollY}px)`;
    piece.append(copy);
    return piece;
  };

  updateLabel();

  toggle.addEventListener('click', () => {
    if (busy) return;
    const toLight = !isLight();
    if (reducedMotion() || typeof Element.prototype.animate !== 'function') {
      applyTheme(toLight);
      return;
    }
    busy = true;

    const box = mark.getBoundingClientRect();
    const p = { x: box.left + box.width * STROKE_CENTRE.x, y: box.top + box.height * STROKE_CENTRE.y };
    const d = { x: Math.cos(ANGLE), y: -Math.sin(ANGLE) };
    const n = { x: Math.sin(ANGLE), y: Math.cos(ANGLE) };

    const layer = document.createElement('div');
    layer.className = 'cut-layer';
    const upper = snapshot(half(p, -1));
    const lower = snapshot(half(p, 1));
    const blade = document.createElement('div');
    blade.className = `blade ${isLight() ? 'tema-claro' : 'tema-oscuro'}`;
    blade.style.left = `${p.x}px`;
    blade.style.top = `${p.y}px`;
    layer.append(upper, lower, blade);
    document.body.append(layer);

    // The real page switches underneath the frozen copy.
    applyTheme(toLight);

    // 1. The stroke runs the length of the screen.
    const turn = 'translate(-50%, -50%) rotate(-44.2deg)';
    blade.animate(
      [
        { transform: `${turn} scaleX(0)`, opacity: 1 },
        { transform: `${turn} scaleX(1)`, opacity: 1, offset: 0.55 },
        { transform: `${turn} scaleX(1)`, opacity: 0 },
      ],
      { duration: 760, easing: 'cubic-bezier(0.6, 0, 0.2, 1)', fill: 'forwards' },
    );

    // 2. The halves slip along the cut, then drift apart.
    const far = Math.max(innerWidth, innerHeight) * 0.9;
    const frames = (sign: -1 | 1): Keyframe[] => {
      const at = (along: number, across: number) =>
        `translate(${(sign * (d.x * along + n.x * across)).toFixed(1)}px, ${(sign * (d.y * along + n.y * across)).toFixed(1)}px)`;
      return [
        { transform: at(0, 0), opacity: 1 },
        { transform: at(0, 0), opacity: 1, offset: 0.32 },
        { transform: at(26, 6), opacity: 1, offset: 0.5, easing: 'cubic-bezier(0.5, 0, 0.9, 0.4)' },
        { transform: at(140, far), opacity: 0 },
      ];
    };
    const timing: KeyframeAnimationOptions = {
      duration: 1500,
      fill: 'forwards',
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    };
    upper.animate(frames(-1), timing);
    lower
      .animate(frames(1), timing)
      .finished.catch(() => undefined)
      .finally(() => {
        layer.remove();
        busy = false;
      });
  });
}
