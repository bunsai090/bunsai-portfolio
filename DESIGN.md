# Design System — Architectural Atelier

## Concept
Synthesizes asymmetric Swiss editorial scannability (`1.55fr / 1fr` desktop bento split, hairline structural grid, progressive disclosure) with a tactile Craft Lab (`/lab`) and restrained floating bottom dock—expressed through an original warm material palette (*Smoked Studio* dark default + *Drafting Paper* light mode).

## Color Tokens
### Dark Mode (`html.dark`, default)
- `--canvas`: `#10100F`
- `--surface`: `#171715`
- `--surface-raised`: `#1F1F1C`
- `--border`: `#2A2925`
- `--border-strong`: `#3E3C36`
- `--ink`: `#F3F1EC`
- `--ink-secondary`: `#B9B4A8`
- `--ink-muted`: `#9E998E`
- `--accent`: `#D4A359` (Brushed Brass — active indicators, focus rings, slider thumbs, live status)
- `--accent-ink`: `#10100F`
- `--status-live`: `#58B87C`

### Light Mode (`html.light`)
- `--canvas`: `#F6F3EC`
- `--surface`: `#ECE8DF`
- `--surface-raised`: `#E2DDD2`
- `--border`: `#D5CFC2`
- `--border-strong`: `#B8B0A0`
- `--ink`: `#171614`
- `--ink-secondary`: `#434039`
- `--ink-muted`: `#615C53`
- `--accent`: `#8F5E1A` (Deep Oxidized Bronze)
- `--accent-ink`: `#F6F3EC`
- `--status-live`: `#2A7D4A`

## Typography
- **Display / Headings:** `'Bricolage Grotesque'`, weights `500–700`, `letter-spacing: -0.025em`, `text-wrap: balance`
- **Body / UI:** `'Onest'`, weights `400–600`, `15px` base, `1.6` line-height, `< 72ch` measure
- **Data / Time / Code:** `'Spline Sans Mono'`, `font-variant-numeric: tabular-nums` — reserved strictly for dates, clock, prop readouts, and code snippets

## Motion & Craft Rules
- Explicit transitions only (`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`); zero `transition: all`.
- Instant `⌘K` Command Palette open/close (no open/close delay on keyboard-triggered UI).
- Circular `clip-path` View-Transition theme reveal anchored at trigger coordinates, automatically bypassed under `prefers-reduced-motion: reduce`.
- Pressable controls scale to `0.97` on `:active`; hover lifts gated behind `@media (hover: hover) and (pointer: fine)`.
- Zero eyebrow/kicker labels above headings, zero decorative section numbering, zero gradient text, zero emoji UI icons.
