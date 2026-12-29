# Design System — RankHub

> **Status:** Draft v1.0 (Phase 0 — Pending Review)  
> **Direction:** Trustworthy, focused, high-clarity Indian EdTech — built for multi-hour study sessions and high-stakes CBT exams, **not** flashy SaaS templates.

---

## 1. Visual Principles

1. **Calm Authority:** Crisp white/off-white surfaces, deep royal blue structure, restrained amber highlights, and generous breathing room reduce cognitive fatigue during long mock tests.
2. **Data Over Decoration:** Every dashboard card, badge, and chart answers an aspirant's real question (*"How am I doing?"*, *"What should I fix next?"*). No meaningless gradient blobs or vanity sparklines.
3. **Bilingual Parity:** English (Latin) and Hindi (Devanagari) must look equally balanced, legible, and crisp at every heading, table cell, and question card.
4. **Exam-First Ergonomics:** Inside `/test/[testId]`, visual hierarchy strictly serves readability, clear answer states, timer awareness, and zero accidental clicks.

---

## 2. Color Tokens (Tailwind CSS / CSS Variables)

### Brand & Accent Palette
| Token | Hex | Usage |
|---|---|---|
| `--color-primary` | `#1E3A8A` | Deep Royal Blue — primary CTAs, active nav, brand anchors, key headings accent |
| `--color-primary-hover` | `#1E40AF` | Button/link hover state |
| `--color-primary-bright` | `#2563EB` | Active tab underline, interactive links, chart primary series |
| `--color-primary-soft` | `#EFF6FF` | Subtle selected card tint, info badge background |
| `--color-accent` | `#D97706` | Amber — highlights, streak badges, live test tags, important notices |
| `--color-accent-soft` | `#FFFBEB` | Amber tinted pill / banner background |

### Semantic Status Palette
| Token | Hex | Usage |
|---|---|---|
| `--color-success` | `#059669` | Emerald — correct answers, Answered palette state, strong topics, positive delta |
| `--color-success-soft` | `#ECFDF5` | Emerald soft badge/alert background |
| `--color-danger` | `#DC2626` | Crimson — incorrect answers, Not Answered palette state, negative delta, destructive actions |
| `--color-danger-soft` | `#FEF2F2` | Danger soft alert/row tint |
| `--color-warning` | `#B45309` | Timer low warning (<10 min), insufficient data notice, offline banner |
| `--color-warning-soft` | `#FEF3C7` | Warning banner background |
| `--color-review` | `#6D28D9` | Violet — CBT "Marked for Review" palette state |
| `--color-review-soft` | `#F5F3FF` | Marked for review pill background |

### Neutrals & Surfaces
| Token | Hex | Usage |
|---|---|---|
| `--color-bg-page` | `#F8FAFC` | Off-white page canvas |
| `--color-bg-surface` | `#FFFFFF` | Primary cards, exam paper surface, modals |
| `--color-bg-subtle` | `#F1F5F9` | Table headers, secondary panels, unvisited palette buttons |
| `--color-border` | `#E2E8F0` | Standard hairline borders |
| `--color-border-strong` | `#CBD5E1` | Focused inputs, active card outlines |
| `--color-text-primary` | `#0F172A` | Headings, question stems, primary figures |
| `--color-text-secondary` | `#334155` | Body copy, option text, table cells |
| `--color-text-muted` | `#64748B` | Captions, metadata, timestamps, helper copy |

> **Contrast Rule:** All body/control text pairs must pass **WCAG 2.1 AA (≥ 4.5:1)**; large headings and UI icons ≥ 3:1. Light mode is the primary carefully crafted launch theme (optional dark mode can be added cleanly later via CSS variables if requested).

---

## 3. Typography

- **Latin Sans:** `Inter` (`400, 500, 600, 700`) via `next/font/google`
- **Devanagari Sans (Hindi):** `Noto Sans Devanagari` (`400, 500, 600, 700`) via `next/font/google`
- **Monospace (Timers / Codes / Numerical Input):** `JetBrains Mono` (`500, 600`)
- **Math Equations:** KaTeX bundled fonts (`katex/dist/katex.min.css`, lazy-loaded on math routes)

**Font stack:**
```css
font-family: var(--font-inter), var(--font-noto-devanagari), system-ui, -apple-system, sans-serif;
```

### Type Scale
| Role | Desktop Size / Line Height | Weight | Special Rules |
|---|---|---|---|
| Display Hero (`h1`) | `44px / 1.15` (mobile `32px / 1.2`) | `700` | Tight tracking `-0.02em` |
| Page Heading (`h1`) | `28px / 1.25` | `700` | Student & public internal pages |
| Section Heading (`h2`) | `22px / 1.3` | `600` | Card groups / homepage sections |
| Card Title (`h3`) | `16px / 1.4` | `600` | Concise 1–2 line titles |
| Body / Question Stem | `15px–16px / 1.65` | `400` | Slightly taller line-height (`1.75`) for Hindi `matras` |
| Table / Compact UI | `13px–14px / 1.5` | `400–500` | Sticky headers, aligned numbers |
| Micro / Badges | `11px–12px / 1.3` | `600` | Uppercase reserved for short status tags only |
| Timers / Ranks / Marks | `tabular-nums` | `600–700` | Zero horizontal jitter as countdown ticks |

---

## 4. Spacing, Elevation & Borders

- **Spacing Scale:** Standard 4px grid (`4, 8, 12, 16, 20, 24, 32, 48, 64, 80px`).
- **Max Content Width:**
  - Public marketing/discovery pages: `1280px` centered (`px-4 sm:px-6 lg:px-8`)
  - Reading pages (articles, syllabus, study notes): `768px–960px` optimal line length
  - Student dashboard: fluid up to `1400px` inside sidebar layout
  - CBT exam interface: full-viewport (`100dvh`) split pane (`flex-1` question area + `300px–320px` desktop palette sidebar)
- **Border Radius:**
  - Inputs / buttons / badges: `8px` (`rounded-lg`) — pills `9999px` only for tiny tags/avatars
  - Standard cards: `12px` (`rounded-xl`)
  - Modals / drawers: `16px` (`rounded-2xl`)
- **Shadows (Subtle, Never Heavy):**
  - Card rest: `0 1px 2px rgba(15, 23, 42, 0.05)` + `1px solid #E2E8F0`
  - Card hover (interactive): `0 4px 12px rgba(15, 23, 42, 0.07)`
  - Dropdown / sticky header / modal: `0 10px 30px rgba(15, 23, 42, 0.10)`

---

## 5. CBT Question Palette Semantics

Standardized visual indicators familiar to Indian competitive examination candidates (always paired with accessible `aria-label` + legend counts, never color-alone):

| State | Fill | Text | Shape / Indicator |
|---|---|---|---|
| Not Visited | `#F1F5F9` | `#334155` | Square rounded border `#CBD5E1` |
| Not Answered | `#DC2626` | `#FFFFFF` | Solid crimson button |
| Answered | `#059669` | `#FFFFFF` | Solid emerald button |
| Marked for Review (Unanswered) | `#6D28D9` | `#FFFFFF` | Solid violet rounded-full circle |
| Answered & Marked for Review | `#6D28D9` | `#FFFFFF` | Violet circle with crisp Emerald corner dot indicator |
| Current Active Question | Any above | — | Outer `2px` Royal Blue `#2563EB` offset focus ring |

---

## 6. Component & Pattern Guidelines

- **Buttons:** Clear hierarchy — `Primary` (solid Royal Blue), `Secondary` (white w/ slate border), `Ghost` (transparent), `Destructive` (crimson, used for Clear/Delete/End actions with confirmation), `Accent` (amber reserved sparingly for live/start CTAs). Minimum height `40px` desktop / `44px` mobile.
- **Cards:** Clean white surface, 1px hairline border, consistent `p-5` or `p-6` padding, clear top-to-bottom rhythm (Label → Primary value/title → Supporting meta → Action).
- **Charts (Recharts):**
  - Primary series: `#1E3A8A` / `#2563EB`
  - Positive / Accuracy / Topper comparison: `#059669`
  - Average / Benchmark: `#94A3B8` dashed line
  - Weak / Time Warning: `#D97706` or `#DC2626`
  - Minimal horizontal dashed gridlines (`#E2E8F0`), clean custom tooltips showing exact values + units, never 3D charts or pie charts with >5 slices.
- **Motion:** Subtle, purposeful transitions (`150–200ms ease-out`) for tabs, drawers, and modal entrances. Respect `prefers-reduced-motion: reduce`. Zero flashy parallax or distracting animations inside the CBT exam interface.
- **Icons:** `lucide-react` exclusively (`16px–20px`, `strokeWidth={1.75}`).

---

## 7. Responsive Layout Rules

- **Desktop (`≥ 1280px`):** Full public navbar; collapsible `248px` student sidebar; side-by-side CBT question + `320px` palette.
- **Tablet (`768px–1279px`):** 2-column card grids; icon/drawer student sidebar; CBT palette toggleable slide-over drawer.
- **Mobile (`360px–767px`):** Stacked cards; sticky bottom navigation bar for core student routes (`Home`, `Tests`, `Practice`, `Targets`, `More`); CBT sticky top timer + sticky bottom `Prev / Mark / Save & Next` action bar + drawer palette.
- **Tables:** Wrap in horizontal scroll container with sticky first column OR collapse into clean summary cards below `640px`.

---

## 8. Shared State Visual Patterns

- **Skeletons:** Animated subtle shimmer matching exact card/table geometry.
- **Empty States:** Centered muted icon in soft circular tint, concise title, 1-line helpful description, single primary CTA button.
- **Inline Banners:** Left accent stripe (`4px`) + soft tinted surface for offline mode, Hindi fallback notice, `"Estimated — Not Official Rank"`, and active exam resume banner.
- **Toasts:** Bottom-right desktop / top-center mobile (`sonner`), auto-dismiss `3.5s` for info/success, persistent/dismissible for critical errors.
