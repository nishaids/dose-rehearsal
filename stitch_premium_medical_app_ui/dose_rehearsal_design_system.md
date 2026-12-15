---
name: "Dose Rehearsal"
description: "Warm-neutral, high-clarity medication safety design system with sage studio surfaces, deep charcoal anchors, and crisp lime and violet accents."
---

## Overview

Dose Rehearsal is a calm, human-centered medication safety platform serving patients (including low-literacy and multilingual Tamil/Hindi/English users), family caregivers, and clinical pharmacists. The visual language pairs a warm-neutral `#F3F4F3` canvas and pure `#FFFFFF` cards with deep charcoal `#303A34` authority panels and vibrant lime `#89CF13` action highlights. Every surface prioritizes scannability, generous 48dp+ touch targets, clear state labeling (never color-only), and restrained, purposeful visual metaphors.

## Colors

The palette is anchored to the four-phone studio reference: sage studio framing (`#89948B`), warm-neutral backgrounds (`#F3F4F3`), crisp white cards (`#FFFFFF`), deep charcoal (`#303A34`) for high-contrast headers and pharmacist chrome, and `#202923` ink for primary text. Actionable lime (`#89CF13`) always carries dark ink text (`#202923`), paired with pale lime (`#EAF7D3`) for verified/active containers. Violet (`#8956F4`) marks secondary clinical/schedule metadata, and rose-red (`#EF4766`) is reserved strictly for unconfirmed alerts, low-stock warnings, and `NOT NOW` states.

```yaml
colors:
  sage-studio: "#89948B"
  lime: "#89CF13"
  on-lime: "#202923"
  pale-lime: "#EAF7D3"
  on-pale-lime: "#203600"
  charcoal: "#303A34"
  on-charcoal: "#FFFFFF"
  violet: "#8956F4"
  on-violet: "#070707"
  violet-container: "#F6EDFF"
  on-violet-container: "#24005B"
  alert-red: "#EF4766"
  on-alert-red: "#1F1F1F"
  alert-container: "#FFEDEA"
  on-alert-container: "#690005"
  primary: "#89CF13"
  on-primary: "#202923"
  primary-container: "#EAF7D3"
  on-primary-container: "#203600"
  secondary: "#303A34"
  on-secondary: "#FFFFFF"
  secondary-container: "#E8F4EB"
  on-secondary-container: "#141E18"
  tertiary: "#6F38D9"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#F6EDFF"
  on-tertiary-container: "#24005B"
  surface: "#F3F4F3"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#FBFCFB"
  surface-container: "#F0F1F0"
  surface-container-high: "#E1E3E2"
  on-surface: "#202923"
  on-surface-variant: "#657168"
  outline: "#88938C"
  outline-variant: "#DAE5DC"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#410002"
```

## Typography

**Plus Jakarta Sans** provides geometric clarity and approachable warmth across all headlines, UI labels, and body copy. **Noto Sans Tamil** and **Noto Sans Devanagari** are bundled as companion script stacks for Tamil (`தமிழ்`) and Hindi (`हिन्दी`) localization screens, while **JetBrains Mono** renders package IDs, patient IDs, and timestamps with `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 46px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
```

## Layout & Spacing

Mobile screens (`01–37`) target a `390px` viewport (responsive from `360px` to `412px`) with `16px`–`20px` outer horizontal padding and a `4/8px` spacing rhythm. Desktop pharmacist screens (`38–44`) use a fixed `240px` left sidebar paired with a fluid main workspace up to `1440px` width and `24px` grid gutters. All interactive controls maintain a minimum `48px` touch target on mobile.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
  4xl: 48px
```

## Elevation & Depth

Hierarchy is established primarily through tonal surface stepping (`#F3F4F3` ground → `#FFFFFF` elevated cards → `#303A34` charcoal focus panels) paired with hairline `#DAE5DC` borders and ultra-soft ambient shadows (`0 8px 24px rgba(32, 41, 35, 0.06)`). No heavy drop shadows or glassmorphism blurs are used.

## Shapes

Generous, friendly corner radii soften clinical anxiety: primary cards use `20px`–`24px` (`xl`/`2xl`), interactive buttons and input fields use `14px`–`16px` (`lg`), and status chips/pills use `9999px` (`full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 14px
  lg: 16px
  xl: 20px
  2xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are calm, immediate, and strictly honor `prefers-reduced-motion`. Interactive button presses and toggle switches respond in `120ms`, while card/sheet appearances decelerate smoothly over `220ms`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is warm, plain-spoken, and reassuring — designed for patients and caregivers without medical jargon. Action buttons use clear verbs (`Get started`, `Confirm details`, `Approve verified plan`). All sample patient names (Meena, Ravi, Arun, Priya), medicines (Amoxicillin, Paracetamol, Cetirizine, Vitamin C, Aspirin, Pantoprazole), counts, and percentages are strictly labeled as demo/sample states where applicable, never making clinical efficacy claims.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
