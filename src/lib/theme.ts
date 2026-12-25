/**
 * Color del sistema y modo claro/oscuro.
 *
 * Botones, encabezados, iconos y acentos usan las escalas `blue-*` y `sky-*`
 * de Tailwind. Aquí se cambian sus variables CSS en una hoja de estilo
 * (<style id="theme-vars">), así que todo el sistema cambia a la vez.
 * Las elecciones se guardan en este equipo.
 */

type Scale = Record<string, string>;

export interface ThemeOption {
  id: string;
  label: string;
  swatch: string;
  /** Botones y encabezados (familia blue). */
  blue: Scale;
  /** Iconos, enlaces y foco (familia sky). */
  sky: Scale;
}

const TAILWIND_SKY: Scale = {
  '50': '#f0f9ff', '100': '#e0f2fe', '200': '#bae6fd', '400': '#38bdf8',
  '500': '#0ea5e9', '600': '#0284c7', '700': '#0369a1',
};

export const THEMES: ThemeOption[] = [
  {
    id: 'azul',
    label: 'Azul marino',
    swatch: '#1e3a8a',
    blue: { '50': '#eff6ff', '100': '#dbeafe', '200': '#bfdbfe', '600': '#2563eb', '700': '#1d4ed8', '800': '#1e40af', '900': '#1e3a8a' },
    sky: TAILWIND_SKY,
  },
  {
    id: 'esmeralda',
    label: 'Verde esmeralda',
    swatch: '#064e3b',
    blue: { '50': '#ecfdf5', '100': '#d1fae5', '200': '#a7f3d0', '600': '#059669', '700': '#047857', '800': '#065f46', '900': '#064e3b' },
    sky: { '50': '#ecfdf5', '100': '#d1fae5', '200': '#a7f3d0', '400': '#34d399', '500': '#10b981', '600': '#059669', '700': '#047857' },
  },
  {
    id: 'vino',
    label: 'Vino',
    swatch: '#4c0519',
    blue: { '50': '#fdf2f4', '100': '#fce7ec', '200': '#fbcfd8', '600': '#be123c', '700': '#9f1239', '800': '#881337', '900': '#4c0519' },
    sky: { '50': '#fdf2f4', '100': '#fce7ec', '200': '#fbcfd8', '400': '#fb7185', '500': '#f43f5e', '600': '#be123c', '700': '#9f1239' },
  },
  {
    id: 'grafito',
    label: 'Grafito',
    swatch: '#0f172a',
    blue: { '50': '#f8fafc', '100': '#f1f5f9', '200': '#e2e8f0', '600': '#475569', '700': '#334155', '800': '#1e293b', '900': '#0f172a' },
    sky: { '50': '#f8fafc', '100': '#f1f5f9', '200': '#e2e8f0', '400': '#94a3b8', '500': '#64748b', '600': '#475569', '700': '#334155' },
  },
  {
    id: 'morado',
    label: 'Morado',
    swatch: '#3b0764',
    blue: { '50': '#faf5ff', '100': '#f3e8ff', '200': '#e9d5ff', '600': '#9333ea', '700': '#7e22ce', '800': '#6b21a8', '900': '#3b0764' },
    sky: { '50': '#faf5ff', '100': '#f3e8ff', '200': '#e9d5ff', '400': '#c084fc', '500': '#a855f7', '600': '#9333ea', '700': '#7e22ce' },
  },
];

export type Mode = 'claro' | 'oscuro';
export const MODES: { id: Mode; label: string }[] = [
  { id: 'claro', label: 'Claro' },
  { id: 'oscuro', label: 'Oscuro' },
];

const THEME_KEY = 'pos_theme';
const MODE_KEY = 'pos_mode';
const DEFAULT_THEME = 'azul';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Sin almacenamiento (modo privado): dura solo esta sesión.
  }
}

export function getSavedThemeId(): string {
  const saved = read(THEME_KEY);
  return THEMES.some(t => t.id === saved) ? saved! : DEFAULT_THEME;
}

export function getSavedMode(): Mode {
  return read(MODE_KEY) === 'oscuro' ? 'oscuro' : 'claro';
}

const cssVars = (prefix: string, scale: Scale) =>
  Object.entries(scale).map(([shade, value]) => `--color-${prefix}-${shade}: ${value};`).join(' ');

/** Escribe las variables del color elegido en una hoja de estilo (sin estilos en línea, para que el modo oscuro pueda sobrescribirlas). */
export function applyTheme(id: string): void {
  const theme = THEMES.find(t => t.id === id) ?? THEMES[0];
  let style = document.getElementById('theme-vars') as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = 'theme-vars';
    document.head.appendChild(style);
  }
  style.textContent = `:root { ${cssVars('blue', theme.blue)} ${cssVars('sky', theme.sky)} }`;
}

export function applyMode(mode: Mode): void {
  document.documentElement.classList.toggle('dark', mode === 'oscuro');
  document.documentElement.style.colorScheme = mode === 'oscuro' ? 'dark' : 'light';
}

export function saveTheme(id: string): void {
  write(THEME_KEY, id);
  applyTheme(id);
}

export function saveMode(mode: Mode): void {
  write(MODE_KEY, mode);
  applyMode(mode);
}
