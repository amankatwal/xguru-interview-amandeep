---
name: "Tripwise Editorial Travel"
description: "A calm, editorial travel planning design system combining warm off-white surfaces, forest green accents, and refined serif-sans typography."
---

## Overview

Tripwise bridges the warmth of an independent print travel magazine with the clarity of a modern SaaS planning tool. Designed for thoughtful travellers who want structured, transparent itineraries without visual noise, the interface feels calm, trustworthy, and unhurried.

The aesthetic leans into **Editorial Minimalism**: generous warm off-white canvas space, crisp pure-white elevated cards with hairline neutral borders, restrained forest green actions, and warm amber highlights reserved for budget alerts and curated callouts. Avoids excessive gradients, glassmorphism, heavy shadows, or crowded dashboard chrome.

## Colors

The palette preserves Tripwise's signature editorial tones—Warm Off-White (`#F8F7F2`), Pure White (`#FFFFFF`), Deep Charcoal (`#202923`), Muted Grey (`#777E78`), Forest Green (`#267052`), Soft Sage (`#DCE9DF`), Warm Amber (`#E8A45B`), and Light Neutral Grey (`#E7E8E3`)—paired with accessible neutral and semantic tones from the tonal spread.

- **Primary (`forest-green` `#267052`):** Primary actions, active interest chips, and key itinerary anchors. Paired with pure white `#FFFFFF` text.
- **Secondary Accent (`soft-sage` `#DCE9DF`):** Selected containers, subtle badges, and calm informational callouts. Paired with deep forest text (`#003825`).
- **Highlight (`warm-amber` `#E8A45B`):** Used sparingly for budget warnings, duration highlights, and editorial emphasis. Paired with deep espresso text (`#2C1600`) for contrast.
- **Surfaces:** Warm Off-White (`#F8F7F2`) forms the primary page canvas; Pure White (`#FFFFFF`) elevates the trip planning form and itinerary cards.
- **Text:** Deep Charcoal (`#202923`) for primary headings and body copy; `#59605A` (`on-surface-variant`) for accessible secondary labels, with Muted Grey (`#777E78`) for subtle icons and dividers.

```yaml
colors:
  warm-off-white: "#F8F7F2"
  pure-white: "#FFFFFF"
  deep-charcoal: "#202923"
  muted-grey: "#777E78"
  forest-green: "#267052"
  soft-sage: "#DCE9DF"
  warm-amber: "#E8A45B"
  light-neutral-grey: "#E7E8E3"
  primary: "#267052"
  on-primary: "#FFFFFF"
  primary-container: "#DCE9DF"
  on-primary-container: "#003825"
  secondary: "#E8A45B"
  on-secondary: "#2C1600"
  secondary-container: "#FFEEE0"
  on-secondary-container: "#492900"
  surface: "#F8F7F2"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F3F2EC"
  surface-container: "#ECEBE4"
  on-surface: "#202923"
  on-surface-variant: "#59605A"
  outline: "#777E78"
  outline-variant: "#E7E8E3"
  success: "#267052"
  on-success: "#FFFFFF"
  warning: "#A46A27"
  on-warning: "#060606"
  warning-container: "#FFEEE0"
  on-warning-container: "#492900"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#410002"
```

## Typography

Tripwise pairs **Crimson Pro** (an Old Style Garalde editorial serif) for hero and destination headings with **Commissioner** (a clean, open-aperture humanist sans-serif) for all application UI, form controls, and itinerary details, plus **Source Code Pro** for tabular budget figures and source tags.

- **Editorial Serif (`Crimson Pro`):** Reserved for hero titles, destination headers, and section titles that set the travel-magazine tone.
- **Application Sans (`Commissioner`):** Used for navigation, form labels, itinerary descriptions, and controls. Supports `tabular-nums` cleanly for dates and costs.
- **Monospace (`Source Code Pro`):** Used sparingly for verification labels or structured cost figures where alignment matters.

```yaml
typography:
  display-lg:
    fontFamily: "Crimson Pro"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Crimson Pro"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Crimson Pro"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Commissioner"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.1px
  title-lg:
    fontFamily: "Commissioner"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Commissioner"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The desktop experience (`1440px` viewport) uses a centered max-width container (`1240px`) with generous `48px` horizontal page margins and a two-column editorial split on the landing page (prioritising the trip planning form) and itinerary results (sticky day navigation and budget summary alongside the day-by-day timeline).

On mobile (`390px` viewport), layouts collapse to a single-column flow with `16px` horizontal margins, vertically stacked form controls, full-width primary actions, and touch-friendly `44px+` tap targets. All spacing adheres to a strict `4px` / `8px` grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Tripwise relies on **Tonal Layers and Hairline Borders** rather than heavy drop shadows. The Warm Off-White (`#F8F7F2`) page background provides natural warmth, while Pure White (`#FFFFFF`) cards sit on top with crisp `1px` Light Neutral Grey (`#E7E8E3`) borders and subtle, diffused ambient shadows (`0 2px 12px rgba(32, 41, 35, 0.04)`) only on primary interactive cards such as the trip planning form. Glassmorphism and backdrop blurs are avoided.

## Shapes

Corner radii are restrained and architectural—never overly rounded or pill-dominated except for compact status badges and interest chips. Form inputs and buttons use `8px` (`DEFAULT`), cards use `12px` (`md`), and major hero/form containers use `16px` (`lg`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is designed for React's Motion package (`AnimatePresence`, variants, staggered children). Transitions are crisp, quiet, and purposeful: never decorative, never looping unnecessarily. Interactive controls (chips, buttons, segmented tabs) respond within `120ms`, while page sections and itinerary day cards enter with subtle `240ms` fade-and-rise transitions. All animations respect `prefers-reduced-motion` and animate only `transform` and `opacity`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  stagger-step:
    duration: 45ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

- **Tone of voice:** Calm, knowledgeable, transparent, and human. Sounds like a well-traveled editor—never a breathless AI assistant or generic booking engine.
- **Capitalisation:** Sentence case across all headings, form labels, chips, and buttons (e.g., "Create my trip plan" or exact prompt-specified titles like "Create My Trip Plan →").
- **Transparency & Trust:** Clearly distinguish between verified public sources (`Checked from source`), approximate costs (`Estimate`), and unconfirmed availability (`Not verified`). Never imply confirmed bookings.
- **Error & Loading States:** Concise, reassuring, and actionable. Errors explain what happened without technical jargon and always offer a clear next step (`Retry` or `Edit trip`).
- **Numbers & Dates:** Use `tabular-nums` for all currency amounts (INR default `₹`), day counts, and durations. Format dates cleanly (`15 Jan – 18 Jan 2027`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Alert** → `@components/alert.html` — `alert-info`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
