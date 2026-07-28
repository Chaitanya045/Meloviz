# Meloviz Retro Groove Design Language

> Last updated: 2026-07-27
> Product promise: turn raw audio into tactile, nostalgic lyric videos without an animation workflow.

## Philosophy

1. **Audio equipment, not SaaS chrome.** Controls should feel labeled, physical, and intentional: deck plates, selector cards, reels, dials, hard shadows, and clear readouts.
2. **Retro character with modern clarity.** Seventies display type and analog texture carry the mood; spacing, hierarchy, focus states, and form semantics remain contemporary.
3. **Motion explains state.** Vinyl movement acknowledges the main CTA, tape reels communicate submission, preset previews react to hover, and buttons depress like physical switches.
4. **The workflow stays real.** Decorative controls never replace the actual project form, validation, preview, render status, or downloads.
5. **One action, one indicator.** A submission uses the cassette reels as its progress acknowledgement. Export buttons own their loading feedback.

## Runtime and component stack

- Next.js 16 and React 19.
- Tailwind CSS 4 for layout, tokens, responsive rules, and state variants.
- Shadcn primitives for buttons, cards, inputs, radio groups, badges, alerts, dialogs, and separators.
- Lucide through the configured Shadcn icon library.
- Native HTML drag-and-drop and file inputs for the cassette portal.
- Native CSS scroll snap for the preset gallery.

### Motion decision

CSS transitions, keyframes, and progressive CSS view timelines are the chosen interaction layer.

| Option considered | Decision |
|---|---|
| Motion for React | Not selected. The page does not need spring orchestration or layout animation, so the runtime cost is unnecessary. |
| GSAP | Not selected. Timeline control would be excessive for hover, reel, and scan-line effects. |
| Embla Carousel | Not selected. The desktop gallery needs bounded horizontal scrolling and snap points, which native CSS provides. |
| Tailwind plus authored CSS | Selected. It keeps motion compositor-friendly, makes reduced-motion behavior explicit, and uses the existing stack. |

Ambient loops are avoided. The vinyl runs only while the primary CTA is hovered or focused. Tape reels run only while a form submission is pending. Preset motion runs only on hover or focus-within.

The hero uses one short, staged entrance on navigation: headline, copy, actions, metadata, then the record deck. Below the fold, section content fades and rises over the first portion of its view timeline. Scroll reveals are progressive enhancement behind `@supports (animation-timeline: view())`; unsupported browsers render every section statically, with no hidden content or JavaScript scroll listener.

## Color tokens

| Token | Value | Usage |
|---|---|---|
| Groove orange | `#D35933` | Primary actions, tags, progress, active controls |
| Newsprint cream | `#F4EFE6` | Page and light panels |
| Deep charcoal | `#2B2626` | Text, borders, deck surfaces, dark sections |
| Sepia | `#8C7A6B` | Supporting text and inactive details |
| Mustard | `#E8B923` | Highlights, record labels, hover accents |
| Paper highlight | `#FFF9EE` | Raised controls and inner deck plates |

Rules:

- Raw colors live in the token block in `src/app/globals.css`; components consume semantic variables or named Retro Groove utilities.
- Interactive outlines use deep charcoal and stay visible without relying on color alone.
- Dark gallery and deck surfaces invert text to newsprint cream.
- Error colors remain Shadcn destructive tokens for accessibility and consistency with form validation.

## Typography

- Display: **Shrikhand**, a web-delivered Cooper Black-adjacent face, weight 400.
- Body and controls: **Bricolage Grotesque**, weights 500–800.
- Readouts and specifications: **Space Mono**, weights 400 and 700.
- Hero display range: `clamp(3.75rem, 7vw, 6.5rem)` with tight line height and `-0.02em` tracking.
- Section display range: `clamp(2.5rem, 5vw, 4.5rem)`.
- Buttons use uppercase body type, weight 800, and `0.05em` tracking.
- Technical labels use uppercase mono type and wider tracking.

## Shape, border, and elevation

- Standard radius: `12px`.
- Interactive border: `3px solid #2B2626`.
- Raised shadow: `8px 8px 0 #2B2626`.
- Pressed state: translate to `4px 4px` and reduce shadow to `4px 4px 0 #2B2626`.
- Hovered primary state: translate to `-2px -2px` and expand shadow to `10px 10px 0 #2B2626`.
- Focus: visible `3px` mustard outline with a `3px` offset.

## Texture

A fixed, pointer-transparent SVG turbulence layer sits above the page at approximately `0.04` opacity. It provides film grain without a bitmap request. It must not reduce text contrast or intercept input.

Additional texture is local:

- Vinyl uses repeating radial grooves.
- VHS previews use scan lines and a moving tracking band.
- Deck surfaces use inset borders and small mono labels.
- Texture opacity may increase on gallery-card hover, but text remains above it.

## Motion tokens

```css
:root {
  --retro-ease: cubic-bezier(.22, 1, .36, 1);
  --retro-snap: cubic-bezier(.34, 1.56, .64, 1);
  --retro-fast: 160ms;
  --retro-base: 280ms;
  --retro-slow: 600ms;
}
```

Use transform and opacity for repeated movement. Border-color and background-color may transition for local control feedback. Do not animate page layout dimensions.

| Surface | Interaction |
|---|---|
| Hero entrance | One `600ms` staged rise using opacity and translate; no scale or ambient loop |
| Section reveal | Opacity and `32px` translate tied to `view(block)` from entry through early cover |
| Primary CTA | Lifts `2px`; hard shadow expands; vinyl begins rotating |
| Button press | Depresses toward its shadow |
| Vinyl | Linear rotation while CTA is hovered/focused |
| Manual card | Lifts `4px`; cream changes to mustard; illustration makes one short mechanical movement |
| Preset card | Lifts `4px`; local scan line/equalizer begins; grain strengthens |
| Cassette dropzone | Mustard drag-over surface and marching dashed border |
| Form submission | Dropzone becomes a deck readout; two reels rotate; one local status message appears |
| Export action | Spinner stays inside the activated button only |

## Landing-page structure

### Header

Compact brand plate plus anchor navigation: Manual, Styles, Upload. The primary header action links to the upload portal. Header remains readable over newsprint and uses no translucent glass effect.

### Hero

Two-column desktop layout:

- Left: eyebrow, “Sound to Sight. In a Groove.”, supporting copy, primary and secondary actions.
- Right: `400px` vinyl visualizer with grooves, mustard center label, spindle, tone arm, and small technical labels.
- The primary action smooth-scrolls to `#upload`.

### The Manual

Three equal cards: Drop, Tune, Play. Each card contains a number chip, plain-language copy, and a CSS illustration of a cassette, dial, or CRT. Cards keep a readable order when stacked.

### Style gallery

A full-width charcoal section containing horizontal, snap-aligned preset cards. Presets are representative visual directions rather than fake playable videos. Desktop arrow buttons scroll the gallery by one card; trackpad and keyboard scrolling remain native.

### Upload portal

A centered cassette-deck form backed by the real project Server Action.

- Audio dropzone supports click, keyboard file selection, and drag-and-drop.
- Title, optional lyric file, lyric style, background mode, and optional image remain available as tuning controls.
- Default animated background allows an audio-first path without requiring an image.
- Validation stays adjacent to the deck.
- Pending submission swaps the drop prompt for spinning tape reels and a concise status.

### Archive

Existing projects appear as labeled tape cases. Each card links to the project workspace and shows status, lyric source, style, and creation date.

## Project workspace

The project route uses the same palette and physical vocabulary:

- Project metadata resembles a tape sleeve.
- Preview and final exports sit inside CRT/deck surfaces.
- Empty exports display one direct action explanation.
- A completed preview exposes “Download Preview.”
- A completed final exposes the primary “Download Master” action.
- The final-without-preview warning remains a Shadcn Alert Dialog restyled to the system.

## State flow

1. **Idle:** hero vinyl paused; cassette portal awaits audio.
2. **CTA hover/focus:** vinyl rotates; no other ambient motion starts.
3. **Audio selected:** cassette label shows the filename.
4. **Drag over:** dropzone turns mustard and border motion starts.
5. **Submitting:** reels rotate and the submit control is disabled.
6. **Project created:** route redirects to the render workspace.
7. **Rendering:** activated export button owns its spinner; status readout polls.
8. **Completed:** video appears; download action becomes available.

## Accessibility and reduced motion

- Preserve native input, form, radio, video, and dialog semantics.
- Every interactive target is at least `44px` high on touch layouts.
- Visible focus treatment never depends on animation.
- File dropping supplements rather than replaces the file input.
- Status and error messages use text and ARIA semantics.
- Under `prefers-reduced-motion: reduce`, disable entrance and scroll-reveal motion, smooth scrolling, vinyl/reel/scan-line animations, marching borders, and lift transitions. Static state changes and all content remain visible.
- Decorative SVG/CSS illustrations are hidden from assistive technology.

## Responsive contract

The requested priority is desktop, with a safe mobile fallback:

- Desktop content max-width: `1200px`.
- Hero switches from two columns to one below `1024px`.
- Manual cards switch from three columns to one below `768px`.
- Gallery remains horizontally scrollable at every width.
- Upload tuning controls collapse from two columns to one.
- No viewport may produce horizontal page overflow; only the gallery track scrolls horizontally.

## Implementation checklist

1. Tokens and font variables live in the global theme.
2. Motion uses documented durations and has reduced-motion fallbacks.
3. Hero CTA scrolls to the real upload form.
4. Dropzone works by pointer, keyboard, and drag-and-drop.
5. Existing server validation remains visible.
6. Project creation, preview export, final export, and downloads remain functional.
7. Desktop layout, focus states, drag-over, carousel controls, dialogs, and responsive fallback are browser-tested.
8. Tests, lint, and production build pass before release.
