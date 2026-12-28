# Acme logo kit

Placeholder mark: a flat rounded square (#F4F6FA) with one accent dot (#F1E67A) on navy (#0B1020).
Replace every file here with the project's own artwork and keep the file names.

## Contents

logo/ horizontal and stacked lockups — dark-bg, light-bg, monochrome
mark/ icon only — full colour, on-navy tile, monochrome, micro (square only)
favicon/ favicon.svg, PNG set, favicon.ico, apple-touch-icon, android/maskable
social/ og-image.svg (1200x630)

## Rules

- Below ~24px use the micro mark (`acme-micro-*.svg`): dot dropped, square only.
- Wordmark text in these SVGs is set in Space Grotesk 700 for reference. **Convert to
  outlines before release** — the released wordmark is fixed artwork, not live text.
- Maskable icon keeps the mark inside the safe 80% circle; other icons use the tile as drawn.

## HTML

```html
<link rel="icon" href="/favicon.ico" sizes="32x32" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<meta name="theme-color" content="#0B1020" />
<meta property="og:image" content="/og-image.png" />
```
