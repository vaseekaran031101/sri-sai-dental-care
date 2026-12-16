/**
 * SRI SAI DENTAL CARE theme — Astryx matcha, extended.
 *
 * Colour: matcha is Astryx's lightest green theme — a pale sage
 * page background with pearl-white surfaces and a soft
 * gold warning accent. No navy, no stone, no dark band anywhere.
 * The muted sections get a smooth light gradient (pale sage fading
 * into pearl white) through a theme component override, using only
 * theme tokens — no raw colours in the page code.
 *
 * Typography — the senior-designer fix (2026-12-15):
 * The matcha theme's own heading face is "Playwrite US Trad", a
 * casual handwriting font, and no webfont was ever loaded, so the
 * site was really rendering Georgia + system sans with weights
 * synthesised from a 700 face — that is why the text never felt
 * premium. The pairing is now real and self-hosted:
 *   Headings — Fraunces Variable, an elegant editorial serif with
 *     true 100–900 weight faces and optical sizing, so 800/900
 *     are real faces, not synthesised thickening.
 *   Body — Inter Variable, a clean humanist sans, normal 400.
 * Both are bundled from @fontsource-variable, so the page does
 * not depend on a font CDN at view time.
 *
 * Hierarchy (Vasee: headings VERY bold, body VERY normal):
 * every `weight="bold"` heading renders at 800, and the hero
 * display-1 (weight from its type token, no `weight` prop)
 * renders at 900, the heaviest on the page. Display leading is
 * tightened for an editorial, magazine feel; body leading is
 * opened up for calm reading. Form labels drop from their
 * medium (500) default to normal (400).
 */
import { defineTheme } from '@astryxdesign/core/theme'
import { themes } from './astryx-themes'

export const saiTheme = defineTheme({
  name: 'sai-matcha',
  extends: themes.matcha,
  tokens: {
    // Approved palette (Vasee's final design, 2026-12-16): light
    // pale-mint ground, deep-green headline/buttons, soft gold.
    // Plain string values apply to BOTH colour modes, so the site
    // can never render dark even if a visitor's system is in dark
    // mode — main.tsx also forces Theme mode="light".
    '--color-background-body': '#eaf4ec',
    '--color-background-muted': '#e0efe2',
    '--color-background-surface': '#fbfdf9',
    '--color-background-card': '#ffffff',
    '--color-background-popover': '#ffffff',
    '--color-background-inverted': '#2f5d46',
    '--color-accent': '#2f5d46',
    '--color-on-accent': '#ffffff',
    '--color-text-primary': '#1d4633',
    '--color-text-accent': '#2f5d46',
    '--color-text-secondary': '#4c6156',
    '--color-icon-accent': '#2f5d46',
    '--color-icon-primary': '#2f5d46',
    '--color-warning': '#c9a24b',
    '--color-text-warning': '#97742e',
    '--color-border': '#d7e6d8',
    '--font-family-heading':
      '"Fraunces Variable", "Fraunces", Georgia, "Times New Roman", serif',
    '--font-family-body':
      '"Inter Variable", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    '--font-weight-bold': '800',
    '--text-display-1-weight': '900',
    '--text-display-1-leading': '1.05',
    '--text-display-2-leading': '1.1',
    '--text-display-3-leading': '1.12',
    '--text-heading-1-leading': '1.2',
    '--text-heading-2-leading': '1.25',
    '--text-heading-3-leading': '1.3',
    '--text-body-leading': '1.65',
    '--text-large-leading': '1.5',
    '--text-label-weight': '400',
  },
  components: {
    section: {
      'variant:muted': {
        backgroundImage:
          'linear-gradient(180deg, var(--color-background-muted), var(--color-background-surface))',
      },
    },
  },
})
