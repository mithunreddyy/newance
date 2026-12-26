# Live Japanese minimalist sites, measured

## Metadata
- Date measured: 26 December 2026
- Method: Playwright 1.58 (Python), Chromium headless shell, viewports 1440x900 and 390x844 (mobile and touch flags on), locale ja-JP, no logins, no clicks, no forms.
- Values come from `getComputedStyle` and `getBoundingClientRect`. "Gap" means empty vertical space of 60px or more between the bottom of one block and the top of the next.
- Raw data, scripts and screenshots: `/tmp/nw/sites` (temporary folder).

Labels: **[M]** measured, **[S]** seen in a screenshot, **[C]** calculated from measured values, **[X]** couldn't check.

## Coverage
Seven sites measured, each on the home page and at least one inner page. The inner pages matter, because the home pages are mostly pictures.

| Site | Pages |
|---|---|
| Nippon Design Center (NDC) | ndc.co.jp, /about/, /whiteboard/half-size-cardboard-box/ |
| Naoto Fukasawa | naotofukasawa.com, /about, /projects |
| nendo | nendo.jp, /about/, /jp/works/tgv/ |
| Takram | takram.com, /projects/lovot-chair, /expertise |
| Karimoku New Standard (KNS) | karimoku-newstandard.jp, /about/, /products/ |
| Karimoku Case | karimoku-case.com, /about/, /case_studies/logy-taipei/ |
| Kinto | kinto.co.jp, /blogs/journal, /collections/teaware |

Not measured:
- Kenya Hara (hara.ndc.co.jp): 403 with a maintenance notice.
- MUJI (muji.com/jp): refused the headless browser (HTTP2 protocol error); plain requests also timed out.
- D&Department (d-department.com): 403 from its CDN.

Nothing here should be read as evidence about those three.

## Type at 1440 [M]
Format: size / weight / line-height ratio / letter-spacing. "0" means `normal`.

| Site | Largest heading (inner page) | Body | Caption | Nav | Heading : body [C] |
|---|---|---|---|---|---|
| NDC | 33.7 / 520 / 1.65 / 0 | 16.9 / 340 / 1.80 / 0 (serif) | 12.7 / 340 / 1.80 / 0 | hidden behind menu; footer nav 14.8 / 340 | 2.0 |
| Fukasawa | 18 / 400 / 1.56 / 0.03em | 14 / 200 / 2.00 / 0.04em | 12 / 200 / 1.00 / 0.047em | 14 / 200 / 1.50 / 0.04em | 1.3 |
| nendo | 40 / 400 / 1.20 / 0 | 14 / 400 / 1.50 / 0 | 12 / 400 / 1.50 / 0 | 14 / 400 / 1.50 / 0.071em | 2.9 |
| Takram | 48 / 600 / 1.15 / -0.01em (home: 64 / 400 / 1.00 / -0.04em) | 16 / 300 / 1.60 / 0.02em | 12 / 300 / 1.25 / 0.02em | 16 / 400 / 1.00 / 0 | 3.0 (home 3.9) |
| KNS | 20 / 400 / 1.00 / 0; vertical Latin label 23 / 400 / -0.35em | 20 / 400 / 1.80 / 0 | 14 / 400 / 1.30 / 0 | 20 / 400 / 1.00 / 0 (MENU) | 1.0 |
| Karimoku Case | 43 / 300 / 1.55 / 0.23em (page title 37 / 300 / 0.467em) | 16 / 300 / 1.75 / 0 | 12 / 400 / 1.60 to 2.00 | 12 / 400 / 2.00 / 0 | 2.7 |
| Kinto | 30 / 400 / 1.00 / 0.06em (serif) | 12 / 400 / 1.80 to 2.16 / 0.06 to 0.12em | 10 / 400 / 1.00 / 0.12em | 13 / 400 / 0.125em (60px line, used to centre it in the bar) | 2.5 |

The h1 tag is not always the big text. On the KNS and Fukasawa home pages the visible name is an image, and the h1 inside is 10px and 14px. nendo, Karimoku Case and Kinto have no visible h1 on the home page.

### Type at 390 [M]
| Site | Heading | Body |
|---|---|---|
| NDC | 24 / 520 / 1.65 | 16 / 340 / 1.80 |
| Fukasawa | 18 / 400 / 1.56 | 14 / 200 / 2.00 |
| nendo | 24 / 400 / 1.20 | 14 / 400 / 1.50 |
| Takram | home 42 / 400 / 0.95 / -0.035em; project 36 / 600 / 1.15 | 16 / 300 / 1.50 |
| KNS | 16 / 400 (vertical Latin label 22) | 16 / 400 / 1.80 |
| Karimoku Case | 19 / 300 / 1.55 / 0.23em (title 17) | 15 / 300 / 1.75 |
| Kinto | 24 / 400 / 1.00 / 0.06em | 12 / 400 / 1.80 |

Headings shrink by 0 to 56%. Body shrinks by 0 or 1px on six sites and by 4px on KNS (20 to 16). [C]

### NDC's scale is a clean ratio [C]
Its root is fluid: 16.87px at 1440, 16px at 390. Sizes are 12.7, 14.8, 16.9, 25.3, 33.7, which is 0.75, 0.875, 1, 1.5 and 2 times the root. Its outer margin (101.2px) is 6 times the root. One number drives type and space.

### Font stacks [M]
- NDC: Source Serif 4 variable with FOT Tsukushi Mincho for body, Acumin variable for headings, `font-feature-settings: "chws"` (contextual spacing of Japanese punctuation).
- Fukasawa: acumin-pro, Noto Sans Japanese.
- nendo: system stack (-apple-system, system-ui, Segoe UI, Roboto); Helvetica Neue in the nav.
- Takram: Theinhardt, then MFW-KoburinaGoStdN-W3, Yu Gothic.
- KNS: A-OTF Futo Go B101 for Japanese, Nimbus Sans for the Latin vertical labels.
- Karimoku Case: own "Karimoku" sans, plus Linotype Sabon italic for leads and quotes.
- Kinto: Swiss 721, Baskerville for headings, Yu Mincho for Japanese leads, Instrument Sans in the shop.

## Colour [M], contrast [C]
| Site | Background | Text | Contrast | Muted text |
|---|---|---|---|---|
| NDC | 252,252,252 | 26,26,26 | 17.0 | none; hover goes to 111 |
| Fukasawa | none set, so white | 136,136,136 (112 on mobile) | **3.5**, fails 4.5 (mobile 4.95) | hover goes to black |
| nendo | 255 | 90,90,90 | 6.9 | hover goes to 192,188,188 (**1.9**) |
| Takram | 255 | 26,26,26 | 17.4 | 104 (5.6) and 156 (**2.8**) |
| KNS | none set, so white | 0,0,0 | 21 | none |
| Karimoku Case | 247,244,237, with 238,236,227 and 226,223,217 bands | 36,36,35 | 14.1 | none |
| Kinto | 255, with 247,248,248 band | 85,85,85 | 7.5 | 152 (**2.9**) |

Six of seven use white or near white. One is warm. No site had an accent colour in its interface text; colour arrives in photographs. KNS puts a tan block behind its logo letters [S].

## Grid and space
| Site | Outer margin 1440 / 390 [M] | Main column starts at 1440 [M] | Typical large gap 1440 / 390 [M] |
|---|---|---|---|
| NDC | 101 / 24 | 101, 207 (text inset), 737, 1055; text 707 wide | median 125 / 65 |
| Fukasawa | 80 / 24 to 25 | 80 (nav), 360 (picture and lists), 785 (text, 573 wide) | 132 to 165, up to 241 / 62 to 157 |
| nendo | 43 home, 35 project / 28 and 15 | 43 and 730 (two 667 tiles, 20 gutter) | 63 to 68; clients at 185 / 68 to 76 |
| Takram | 24 / 24 text, 8 tiles | 24 and 740 (text 676 wide, 40 gutter); home tiles have a 12 gutter | median 120, foot 232 / 77 to 287 |
| KNS | 120 right, labels in a rail at 118 to 155 / 9 to 12 | 243 (content), 516, 787, 1059 | 97 home, 117 inner / 79 |
| Karimoku Case | about 150 / 41 text, 10 pictures | two 473 columns, at about 150 and 815, roughly 190 between | median 140 / 60 to 109, some 244 |
| Kinto | 72 / 20 | 72, 373, 511, 658, 770, 949 | median 158 / about 101 to 166 |

- Text measure: 573 to 707px on NDC, Fukasawa, nendo, Takram and KNS; 473 on Karimoku Case. None runs text across the full page.
- Large gaps on desktop are 7 to 13 times body size for most sites; about 5 for nendo and KNS. [C]

## Surfaces [M]
- **Image radius:** 0 on six. Takram uses 2px on its tile links.
- **Button radius:** NDC 7.4px (7 on mobile). nendo 12px on one pill link and circles for slider dots. Takram, KNS, Karimoku Case and Kinto 0.
- **Inputs:** Kinto 1px solid 159 grey, radius 0, 38px high. nendo 1px, radius 4, 38px high (looks like a framework default). Karimoku Case radius 0, 41.7px high. No visible inputs on the NDC, Fukasawa, Takram or KNS pages opened.
- **Shadows:** 0 elements on every page measured except Kinto's shop listing, where 12 elements have one (7 at 0 0 6px, 12% black; 5 are 1px swatch rings).
- **Weights:** 200 to 400 for body everywhere (NDC 340). Headings 300 to 600.

## First screen
Word counts come from a Japanese word segmenter and include navigation. They are approximate and exclude words inside images. [M]

| Site | 1440 | 390 | Note |
|---|---|---|---|
| KNS | 3 | 3 | plus a very large logo image |
| NDC | 5 | 4 | cookie notice excluded |
| Kinto | 12 | 5 | |
| Karimoku Case | 18 | 9 | cookie notice excluded |
| Fukasawa | 23 | 15 | 5 nav links and 3 news lines |
| nendo | 24 | 19 | |
| Takram | 55 | 43 | the only one that explains itself first |

## Links and buttons
Hover values were read 0.7s after pointing at up to 8 links per home page, so this is a sample. [M]
- Resting links have no underline on nearly all navigation. NDC and KNS underline links inside text. Kinto uses a thin line under "View more" [S].
- Hover is a change of tone. Fukasawa goes 136 to 0 (darker). NDC goes 26 to 111 (lighter). nendo goes 90 to 192 (much lighter). Takram's "Learn more" goes 104 to 26. KNS removes the underline. Nothing measured lifted, scaled or gained a shadow.
- Many Kinto and Karimoku Case nav links showed no computed change on the link itself. They may change a pseudo-element, which was not read. [X]
- NDC has the one filled button, 26 on 252, on its enquiry link; hover goes to 80% black over 0.75s.
- Text links do most of the work of buttons.

## Motion [M]
| Site | Scroll | Slideshow | Hover |
|---|---|---|---|
| NDC | home: none caught; 0.8s ease-in-out opacity is declared on 36 elements | frames change constantly, cause unknown [X] | 0.75s ease-out colour |
| Fukasawa | none | JavaScript slide with a slow 5 to 6s transform, new one every 5s | instant, no CSS transition |
| nendo | 0.3s header change | 0.3s fade, every 3.3s | 0.5s ease |
| Takram | 0.5s cubic-bezier(0.6, 0, 0.2, 1.05), opacity and transform | no slideshow caught, but frames keep changing (cause not checked) | 0.2s ease |
| KNS | 0.05 to 0.15s small transforms on home; three infinite 0.8s loops at load (probably a loader) | 0.8s slide, every 6.8s | underline removed, instant |
| Karimoku Case | 0.8s ease opacity and transform; 1.8s ease transform on pictures | 1.8s fade, every 6.8s | 0.7s ease declared |
| Kinto | 1.5s cubic-bezier(0.25, 0.1, 0.25, 1) opacity, 1.62s transform | 2s fade, every 5 to 6s | 0.4s |

All seven keep something changing on the first screen without being asked (sampled frames differed on every home page). On five of them a timed slideshow was confirmed. That conflicts with letting the visitor pause motion. Whether they honour reduced motion was not tested. [X]

## Composition of each [S]
- **NDC:** picture fills the first 1339px; a 101px white strip on the right holds only the menu and a vertical timeline with the year. One short line of white text at bottom left. Articles set the title small at top left, a wide picture, then text inset one step from the headings, with charts in a narrow right column.
- **Fukasawa:** a white column about a quarter wide holds the logo, five links and three news lines; one photograph fills the rest. The about page is three columns: links, portrait, text. Lists use the same 14px as everything else.
- **nendo:** half-height banner, then a plain two-column grid of equal pictures with three lines under each. Large empty space, then a wall of client logos.
- **Takram:** the statement comes first in large tight type, on white, with space to its right. Then a tight mosaic of project tiles. Project pages start the title at the half-way column.
- **KNS:** a full picture with the name very large at top left and the Japanese name running vertically at the right. Inner pages keep a narrow left rail of vertical labels, and pictures and text step left and right along the same column lines.
- **Karimoku Case:** dark full picture, small wide-spaced capitals. Below it, warm paper background, two narrow columns whose pictures start at different heights, italic serif leads. Quotes sit alone in empty space.
- **Kinto:** full picture with a thin nav over it and almost unreadable small text. Then centred serif titles in deep white space above edge-to-edge picture pairs.

## Comparison
**All seven**
1. No shadows on editorial pages, and square or almost square pictures.
2. One text colour that is neutral grey to black, on white, near white or warm paper. Colour comes from photographs.
3. Body weight 400 or lighter, with line-height 1.5 to 2.0.
4. A limited text measure (473 to 707px) inside a much wider page.
5. Text links for navigation. Hover, wherever a change was read, altered tone or underline and nothing else (Kinto and most Karimoku Case links gave no reading).

**Where they split**
- Heading size: Takram, nendo and Karimoku Case shout a little (2.7 to 3.9 times body). KNS and Fukasawa barely change size (1.0 to 1.3) and rely on position.
- Letter-spacing: Takram tightens (-0.04em). Karimoku Case and Kinto open up (0.06 to 0.47em). The rest stay near 0.
- Outer margin: 24 to 43 (Takram, nendo) against 72 to 150 (the others).
- Speed: 0.2 to 0.5s (Takram, nendo) against 0.8 to 1.8s (Karimoku Case, Kinto).
- Explaining: Takram opens with a sentence. The others open with a picture and trust that the visitor knows them.

**Only one does it, worth learning from**
- NDC: type and margin from one root number, and text inset one step from its heading, so hierarchy comes from position.
- KNS: a label rail to the left of the content, so headings take no vertical space.
- Karimoku Case: two equal columns with staggered starts, which gives rhythm without decoration.
- Takram: title begins at the centre line; the empty left half does the emphasis.
- Fukasawa: one size (14px) for nearly everything. Good discipline, but the 3.5 contrast is a fault to avoid.

## What this suggests for a designer (interpretation, not measurement)
- **Type:** four or five sizes from one base, such as 12, 14, 16, 24, 32, with a single larger size for the home headline. Body 16 at 1.6 to 1.75 for English. The 1.8 to 2.0 ratios were mostly set for Japanese, although Fukasawa uses 2.0 on English.
- **Grid:** outer margin 80 to 100 at 1440 and 24 at 390. Keep two or three fixed starts and reuse them. Text no wider than about 680.
- **Space:** 120 to 160 between sections at 1440 and about 64 to 100 at 390. Keep small gaps (12 to 24) inside a group, so the contrast between near and far does the grouping.
- **Surface:** radius 0 to 2 on pictures, no shadows.
- **Motion:** 0.2 to 0.4s for controls, up to 0.8s for one reveal, no automatic slideshow.
- **Do not copy:** pale grey text, white text over busy photographs, hover that fades below 4.5:1, or an opening screen that never says what the company does. Newance is unknown to its visitors, so Takram's sentence-first opening is the closest fit.

## Gaps
- Three requested sites could not be opened (see Coverage).
- Pseudo-elements, reduced-motion behaviour, focus styles and opened menus were not examined.
- NDC's moving home picture: cause and duration unknown.
- Kinto and Karimoku Case hide blocks until they scroll into view. They were measured again part-way down the page, including blocks still hidden, so a few gaps may include hidden carousel parts.
- Karimoku Case showed blocked video embeds in this browser; those black boxes are not its design.
- Slideshows and content change, so numbers for first screens are a single visit.
- All sources are the companies' own live sites. No secondary sources were used.
