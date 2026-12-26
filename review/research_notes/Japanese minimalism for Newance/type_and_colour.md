# Typeface, type scale and colour ground for Newance

Checked 26 December 2026. Tests are in `/tmp/nw/type` (scripts in `scripts/`, images in `shots/`). "Measured" means computed from the font files or colours by those scripts. Nothing was installed or changed in the project.

**Recommendation:** M PLUS 1 at weights 400 and 500, headings no larger than 40px, ground `#F3F5F4`, ink `#202523`, and one accent, ginshu vermilion `#C73E3A`, used only for "this one needs a person".

## Which open-licence face?

### Takeaway
M PLUS 1 is the only briefed face that comes from Japanese type design and has ₹, tabular figures, and weights 400 and 500. Its wide, open Latin also held up at 40px and 17px in the renders.

### Cited Findings

All 12 briefed faces are marked OFL in [Google Fonts metadata](https://github.com/google/fonts/tree/main/ofl) and are listed in the `next/font/google` data shipped with this project's Next.js. Glyphs and features below were measured from the font files in that repository.

| Face | ₹ in file | Tabular figures | 400 and 500 | Seen in the render |
|---|---|---|---|---|
| [M PLUS 1](https://github.com/google/fonts/tree/main/ofl/mplus1) | Yes | Yes, `tnum` | Both, variable | Wide, open, even. Clear ₹. Takes about 7% more heading width than Figtree |
| [Murecho](https://github.com/google/fonts/tree/main/ofl/murecho) | Yes | No, digits vary in width | Both, variable | Compact, warmer, humanist. Closest runner-up in voice |
| [Zen Kaku Gothic New](https://github.com/google/fonts/tree/main/ofl/zenkakugothicnew) | No | No | Both | The most delicate Latin here, but light at 17px, and a borrowed ₹ looks darker than its digits |
| [IBM Plex Sans JP](https://github.com/google/fonts/tree/main/ofl/ibmplexsansjp) | No | Digits equal width by default | Both | Clear, but looks technical |
| [LINE Seed JP](https://github.com/google/fonts/tree/main/ofl/lineseedjp) | No | No | No 500 | Friendly, geometric, wide |
| [BIZ UDPGothic](https://github.com/google/fonts/tree/main/ofl/bizudpgothic) | No | No feature; "1" is narrower | No 500 | Very wide, loose Latin |
| [Zen Old Mincho](https://github.com/google/fonts/tree/main/ofl/zenoldmincho) | No | No | Both | Old-book look, small x-height |
| [Shippori Mincho](https://github.com/google/fonts/tree/main/ofl/shipporimincho) | No | No | Both | Elegant, but thin at text size |
| [Instrument Sans](https://github.com/google/fonts/tree/main/ofl/instrumentsans) | No | Yes | Both | Neat, close to the current neutral look |
| [Figtree](https://github.com/google/fonts/tree/main/ofl/figtree) | Yes | Yes | Both | Technically sound, but a familiar startup look |
| [Hanken Grotesk](https://github.com/google/fonts/tree/main/ofl/hankengrotesk) | No | Digits equal width by default | Both | Clean, generic |
| [Schibsted Grotesk](https://github.com/google/fonts/tree/main/ofl/schibstedgrotesk) | Yes | Yes, but commas also become full width | Both | Prices break apart: "₹10 , 000" |

- M PLUS 1 is credited to Coji Morishita in its [metadata](https://github.com/google/fonts/blob/main/ofl/mplus1/METADATA.pb). Its [OFL file](https://github.com/google/fonts/blob/main/ofl/mplus1/OFL.txt) names no Reserved Font Name.
- Google serves M PLUS 1's ₹ in the `latin-ext` file, not `latin`. Measured from the files listed by the [Google Fonts CSS API](https://fonts.googleapis.com/css2?family=M+PLUS+1:wght@400..500&display=swap).
- That stylesheet has 119 `@font-face` rules: 111 KB raw, 30 KB gzipped. Asking for `400;500` separately doubles it to 238 rules. Figtree and Schibsted Grotesk have 2 rules each.
- A Latin subset with ₹, limited to weights 400 to 500, is one 28 KB WOFF2 file. It was built and used in the final specimens: `/tmp/nw/type/fonts/mplus1-latin-400-500.woff2`.

**Setup, preferred.** Self-host the subset with `next/font/local`, with the OFL text beside it:

```ts
localFont({ src: './mplus1-latin-400-500.woff2', weight: '400 500', display: 'swap', variable: '--font-mplus' })
```

**Setup, no font file to keep.** Leave out `weight` so the variable file is used:

```ts
M_PLUS_1({ subsets: ['latin', 'latin-ext'], display: 'swap', variable: '--font-mplus' })
```

### Inferences
- The subset is better for visitors: one file, ₹ always arrives with the digits, and no large stylesheet.
- Visual judgements are one reviewer's reading of the renders, not user testing.

### Gaps
- Neither `next/font` call was built in the project, because this task did not change it.
- M PLUS 1 has no → glyph. Use words, or draw an SVG if an arrow is ever needed.
- Renders used Chromium on macOS only. Windows text rendering was not checked.

## What sizes, line heights and tracking?

### Takeaway
Use five sizes and two weights. Section space (168px desktop, 104px mobile) is about four times the largest heading.

### Cited Findings
- W3C's Japanese layout guidance says the line gap is commonly between half an em and one em, and closer to one em when lines exceed 35 characters. It gives about 40 characters as the maximum for horizontal text. [W3C JLReq](https://www.w3.org/TR/jlreq/)

### Inferences
JLReq describes full-width Japanese characters. A half to one em gap equals a CSS line height of 1.5 to 2.0. The values below adapt that to English and were checked in the renders.

| Role | 1440px: size / line | 390px: size / line | Tracking | Weight |
|---|---|---|---|---|
| Page heading | 40 / 56px | 30 / 42px | -0.01em | 400 |
| Section heading | 28 / 42px | 24 / 36px | -0.005em | 400 |
| Price | 20 / 32px | 19 / 30px | 0 | 400 |
| Body | 17 / 30px | 16 / 28px | 0 | 400 |
| Small | 14 / 22px | 14 / 22px | 0 | 400 |

- Weight 500 is for the odd case and control labels only. No 600 or 700.
- Text width: `max-width: 34em`, 63 to 71 characters on the full lines of the 1440px specimen.
- Figures: `font-variant-numeric: tabular-nums`.
- Space steps: 8, 16, 24, 40, 64, 104, 168px. Page sides: 24px on mobile, 1120px content width on desktop.
- No horizontal overflow at 1440px or 390px in the final specimens.

### Gaps
- Widths between 390px and 1440px, 200% zoom and long headings were not tested.

## Which ground, ink and accent?

### Takeaway
A nearly neutral grey with a trace of green looks quiet beside white without turning cream or Apple grey. Ginshu vermilion suits the accent because it is tied to a person's mark: seal ink and a teacher's corrections.

### Cited Findings
- Irocore describes ginshu (銀朱) as a man-made vermilion pigment and says most seal ink is this colour. [Irocore](https://irocore.com/ginshu/)
- Calligraphy teachers typically correct and praise students' work in reddish-orange ink, often directly on the page. [Beyond Calligraphy](https://beyond-calligraphy.com/?p=10636)
- The chosen hex, `#C73E3A`, is Nippon Colors' value for ginshu. The site cites the PIE BOOKS title *The Traditional Colors of Japan* (2007). [Nippon Colors](https://nipponcolors.com/#ginsyu)
- Sources disagree on the hex: [Irocore](https://irocore.com/ginshu/) gives `#E24215` and [Wikipedia](https://en.wikipedia.org/wiki/Traditional_colors_of_Japan) gives `#BC2D29`. There is no single authentic value.

Measured WCAG contrast:

| Token | Hex | OKLCH | On ground | On white |
|---|---|---|---|---|
| Ground | `#F3F5F4` | `oklch(0.9684 0.0025 165.1)` | | 1.09 |
| Surface | `#FFFFFF` | `oklch(1 0 0)` | 1.09 | |
| Ink | `#202523` | `oklch(0.2587 0.0081 169.7)` | 14.20 | 15.55 |
| Soft text | `#56605B` | `oklch(0.4787 0.0147 164.3)` | 5.96 | 6.52 |
| Control edge | `#7B8580` | `oklch(0.6069 0.0139 164.5)` | 3.48 | 3.81 |
| Divider, decorative | `#D9DEDB` | `oklch(0.8959 0.0067 160.1)` | 1.24 | 1.36 |
| Needs a person | `#C73E3A` | `oklch(0.5624 0.1743 26.1)` | 4.59 | 5.03 |

Rejected accents:

| Colour | Ground | White | Why |
|---|---|---|---|
| Irocore ginshu `#E24215` | 3.82 | 4.18 | Fails for text |
| Amber, kohaku `#CA6924` ([Wikipedia](https://en.wikipedia.org/wiki/Traditional_colors_of_Japan)) | 3.45 | 3.78 | Fails for text; darkened, it looked like terracotta |
| Golden yellow, yamabuki `#FFA400` ([Wikipedia](https://en.wikipedia.org/wiki/Traditional_colors_of_Japan)) | 1.82 | 1.99 | Fails for text and marks |
| Bellflower purple, kikyo `#6A4C9C` ([Nippon Colors](https://nipponcolors.com/#kikyo)) | 6.13 | 6.72 | Passes, but looked like a link or brand colour |

### Inferences
- The ground, ink and greys are designed for this site. They are not traditional named colours and should not be described that way.
- Using vermilion for "needs a person" is a design reading of the seal and correction-ink sources, not an established interface rule.
- Red can look like an error. Keep the sentence in ink at weight 500, and colour only an 8px square and the words "Needs you".
- Never use the accent for links, buttons, focus, form errors or decoration. Never set it as a large disc or fill.
- Accent text passes on the ground by only 0.09. Do not put it on a darker tint: on `#E9ECEA` it falls to 4.22.
- White on the ground is only 1.09. If a white panel's boundary matters for use, give it the control-edge colour.

### Gaps
- The PIE BOOKS source was not seen directly, only cited by Nippon Colors.
- Colour-blind simulation and reactions from business owners were not tested.

## Conflicts for the owner to settle
The current `DESIGN.md` asks for the system font, a white page, no colour on the site, and amber for "needs a person". This recommendation changes all four. Product colours (blue, green, amber) also need a decision, or vermilion and amber will carry the same meaning.
