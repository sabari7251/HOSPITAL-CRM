/**
 * CRM design tokens — the foundation of the "world-class" CRM UI.
 *
 * These are derived from the active MUI theme so the whole CRM re-themes with
 * the host brand/mode switch. Every shell component (CrmDataGrid, RecordDetail,
 * KpiHeader, FilterToolbar) reads from here so spacing, radius, depth, and
 * motion stay consistent across every module — the Zoho/Linear-grade polish.
 */
import type { Theme } from '@mui/material';
import { alpha } from '@mui/material';

export type Tone = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'secondary' | 'neutral';

/** Rounded, soft, generous — the signature CRM surface language. */
export const crmTokens = (theme: Theme) => {
  const dark = theme.palette.mode === 'dark';
  return {
    radius: { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 },
    // Layered, low-opacity shadows for genuine depth (not the flat MUI default).
    shadow: {
      card: dark
        ? '0 1px 2px rgba(0,0,0,0.4), 0 8px 24px -12px rgba(0,0,0,0.6)'
        : '0 1px 2px rgba(16,24,40,0.04), 0 8px 24px -12px rgba(16,24,40,0.12)',
      hover: dark
        ? '0 2px 4px rgba(0,0,0,0.5), 0 18px 40px -16px rgba(0,0,0,0.7)'
        : '0 2px 6px rgba(16,24,40,0.06), 0 18px 40px -16px rgba(16,24,40,0.18)',
      pop: dark
        ? '0 24px 60px -20px rgba(0,0,0,0.8)'
        : '0 24px 60px -20px rgba(16,24,40,0.28)',
    },
    // Hairline borders that read as "structure" rather than "boxes".
    border: dark ? alpha('#fff', 0.09) : alpha('#101828', 0.08),
    borderStrong: dark ? alpha('#fff', 0.16) : alpha('#101828', 0.14),
    // Surface layering for the app frame.
    surface: {
      canvas: dark ? '#0b0f19' : '#f7f8fb',
      raised: theme.palette.background.paper,
      sunken: dark ? alpha('#000', 0.24) : alpha('#101828', 0.025),
      hover: dark ? alpha('#fff', 0.05) : alpha('#101828', 0.03),
      selected: alpha(theme.palette.primary.main, dark ? 0.22 : 0.1),
    },
    motion: {
      fast: '120ms cubic-bezier(0.4,0,0.2,1)',
      base: '200ms cubic-bezier(0.4,0,0.2,1)',
      spring: '320ms cubic-bezier(0.34,1.56,0.64,1)',
    },
    text: {
      strong: theme.palette.text.primary,
      muted: theme.palette.text.secondary,
      faint: alpha(theme.palette.text.secondary, 0.7),
    },
  };
};

/** Map a semantic tone to palette colors (with soft-tint background). */
export const toneColor = (theme: Theme, tone: Tone) => {
  if (tone === 'neutral') {
    return {
      main: theme.palette.text.secondary,
      soft: alpha(theme.palette.text.secondary, theme.palette.mode === 'dark' ? 0.18 : 0.1),
      contrast: theme.palette.text.primary,
    };
  }
  const p = theme.palette[tone];
  return {
    main: p.main,
    soft: alpha(p.main, theme.palette.mode === 'dark' ? 0.24 : 0.12),
    contrast: p.contrastText,
  };
};

/** Deterministic pleasant avatar color from a string (owner initials, etc.). */
export const stringToColor = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  const palette = ['#5B8DEF', '#00A76F', '#FFAB00', '#FF5630', '#7A5AF8', '#00B8D9', '#E14EBB', '#22A699'];
  return palette[Math.abs(hash) % palette.length];
};

export const initials = (name?: string): string => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
