# Japanese minimalism: principles turned into layout rules

How to read this: quotes and paraphrases are sourced. **Every web number is an inference**, unless it is marked "sourced" or "measured". No designer below gave numbers for web pages. Treat them as starting values to test.

## The ten principles

### Takeaway
Reduction alone gives the plain, Apple-like page the owner rejected. The Japanese sources ask for something further: an empty area that a few exact marks make active, with room left for the viewer to act in it.

### 1. Emptiness is a vessel, simplicity is a reduction (Hara)
- **Source:** "The Henckels knife is a result of simplicity. The yanagi-ba is the result of thinking of emptiness." The plain handle can be held "in any way, in any position". [Hara's essay, Design Anthology](https://designanthologymag.com/story/kenya-hara-conversation)
- **Source:** "Giving users the freedom to use our products however they wish is what I mean by emptiness." [Hara, muji.com](https://www.muji.com/my/flagship/huaihai755/archive/hara.html) (live page timed out; read through the Internet Archive copy)
- **Example:** a MUJI mattress with legs that is also a sofa (same muji.com page).
- **Rule:** the largest open area on a screen belongs to something the visitor does. One control per screen, with at least 126px clear above and below on desktop and 42px on mobile (same scale as principle 2). If nothing happens in or beside a space, shrink it.

### 2. Ma: the interval needs two edges
- **Source:** a blank surface of temple sand or an empty sheet "is not enough to trigger this insight"; it needs "some highly sophisticated setting of form and non-form". [MA: Place, Space, Void, Kyoto Journal](https://www.kyotojournal.org/culture-arts/ma-place-space-void/)
- **Source:** *ma* was also the name for the space between posts, and *yohaku* grew from it in two-dimensional art. [Kogei Standard](https://kogeistandard.com/insight/serial/editor-in-chief-column-kogei/ma-yohaku)
- **Example:** in Tohaku's screens the wide gap sits between two tree groups, so it reads as mist (my own reading).
- **Rule:** use three clearly different intervals, 1 : 3 : 9 (14, 42, 126px, built on half of the 28px text line): inside a group, between groups, between scenes. Every large gap has a visible mark at both ends. Avoid near-equal gaps such as 42 and 56.

### 3. Yohaku: few marks, one of them dark
- **Source:** Tohaku's "Pine Trees" and Korin's "Irises" "boldly use large amounts of empty space"; Kakiemon ware looks as if plants were painted "in order to make the empty spaces feel beautiful". [Kogei Standard](https://kogeistandard.com/insight/serial/editor-in-chief-column-kogei/ma-yohaku)
- **Example (measured by me):** in [Wikimedia photographs of Pine Trees](https://commons.wikimedia.org/wiki/File:Hasegawa_Tohaku_-_Pine_Trees_(Sh%C5%8Drin-zu_by%C5%8Dbu)_-_left_hand_screen.jpg), marks at least 25% darker than the median ground cover about 7% of one screen and 10% of the other. With the threshold at 15% to 35%, the range is 4% to 15%. By eye, each tree group has one near-black tree among pale ones. Rough figures: they depend on the photograph, the crop and the threshold.
- **Rule:** in the first screen, aim for 10 to 15% of the area in marks outside the product picture, and one solid near-black element: the odd case, at about 16:1 contrast. The headline drops to about 10:1 (#444 on white), supporting text to about 5:1, and the button is outlined, not filled. Text never goes below 4.5:1; only decoration may.

### 4. Fukinsei: asymmetry that balances
- **Source:** Hisamatsu lists asymmetry first of seven traits: "being asymmetric means, after all, being irregular"; odd numbers "are asymmetrical". [Zen and the Fine Arts, PDF scan](https://terebess.hu/zen/mesterek/Zen-and-the-fine-arts.pdf) (third-party scan of the published book)
- **Example:** Raku tea ware, "un-adorned, often asymmetrical and imperfect in form and finish". [Stanford Encyclopedia](https://plato.stanford.edu/entries/japanese-aesthetics/)
- **Example (measured, and by eye):** in Pine Trees the darkest trees stand about 32% and 38% across their screens by eye, with others further right. The centre of all the ink is near the middle: 0.43 to 0.46 of the width on one screen, 0.53 on the other. The accent is off centre and the whole still balances.
- **Rule:** put the focal point 30 to 40% across, not at 50%, and let the whole balance near the middle. Split columns 5:7 or 4:8. Balance it with one small, quiet element on the far side. Groups of 3 or 5. Keep every edge on the grid: no random offsets or tilts.

### 5. Kanso: sparse, with one ink
- **Source:** simplicity "means being sparse, not being cluttered"; in colour, "colors are unobtrusive and that diversity is avoided. The simplest color in painting is black Chinese ink", with light and shade from that one ink. [Zen and the Fine Arts](https://terebess.hu/zen/mesterek/Zen-and-the-fine-arts.pdf)
- **Example:** the tea room, which Hisamatsu names for this trait.
- **Rule:** at most 5 visible items per screen, counting headline, line, control, picture and one note. One ink in three strengths. Separate with space first, then a hairline, and only then a filled box. Zero grey panels is the default.

### 6. Super Normal: do not try to be noticed
- **Source:** "a certain lack of noticeability has become a requirement"; "things which are designed to attract attention are usually unsatisfactory". [Morrison, Super Normal](https://jaspermorrison.com/publications/essays/super-normal)
- **Source:** people expect to see something "designed" and say "That's so normal". [Fukasawa, Domus](https://domusweb.it/en/design/2006/07/10/naoto--jasper--super-normal.html)
- **Example:** Morrison's old junk-shop wine glasses, which he misses when he uses another glass, and which "radiate something good" on the shelf.
- **Rule:** ordinary buttons, links and forms in ordinary places. One type family, two weights, three sizes. Spend all the originality on one element, the odd case.

### 7. Without thought: the body already knows
- **Source:** "The body is more honest... the designer should focus more on what the body knows." [Fukasawa, Herman Miller](https://www.hermanmiller.com/stories/why-magazine/the-intuitionist/)
- **Example:** his wall CD player for MUJI, based on a kitchen fan: you pull the string and it starts, slowly and then faster (same interview).
- **Rule:** the first action needs no instructions. Show the real thing (an order, a message) with one control touching it, a label of 2 to 4 words, and a visible response within 100ms at the place of the touch. If it needs a caption, redesign the control.

### 8. Shakkei: borrow the visitor's world
- **Source:** "incorporating a distant vista into the composition of a garden"; the arrangement of stones and planting draws the eye to it. [JAANUS, Columbia University](https://projects.mcah.columbia.edu/jaanus/record/shakkei)
- **Example:** Entsu-ji brings Mt. Hiei in "as an important element in the structure of the garden as a whole". [Japanese Garden Dictionary](https://www.nabunken.go.jp/org/bunka/jgd/pages/GardenAtEntsuji.html)
- **Rule:** let one thing from the owner's own day (an order, a WhatsApp message, a shop counter) be the scenery, and frame it plainly. One borrowed view per page, cropped by at most one edge. Let the next scene show 5 to 10% above the fold so the eye has somewhere to go.

### 9. Hanmen: build the page from the letter
- **Source (sourced numbers):** a Japanese page starts from character size, characters per line, lines and line gap, and is then placed on the sheet. Horizontal lines hold at most 40 characters. The line gap is usually between half and one character, near one when lines pass 35. The same gap is kept throughout. [W3C, Requirements for Japanese Text Layout](https://www.w3.org/TR/jlreq/)
- **Example:** W3C's worked case, 9pt x 35 characters = 315pt (same page).
- **Rule:** set the body size first and derive the rest. 17px text, 28px line (about 1.65), all vertical spacing in multiples of 14 (half a line). Line length 45 to 60 Latin letters. Latin letters are narrower than kanji, so do not copy "40" directly. Small text is fine if the space round it is large; keep it at 14px or more.

### 10. Quiet confidence, equal to splendour (Tanaka, shibui)
- **Source:** "To be confident in a simplicity that feels in no way inferior to splendor." Hara credits Tanaka, MUJI's first art director. [muji.com](https://www.muji.com/my/flagship/huaihai755/archive/hara.html)
- **Source:** "We don't try to communicate this way of thinking by using a lot of explanation in words" (same page).
- **Example:** MUJI's 2003 campaign showed only the earth and people on the horizon, not "a particular message" (same page).
- **Rule:** up to 25 words on the first screen and 40 on any scene. State the thing once. Depth comes from exact alignment and real content, not from texture, shadow or gradient.

### Gaps
- Shibui: I found no primary text I could open. Yanagi's definition came only through a search summary of a magazine article, so principle 10 rests on Tanaka and Hara.
- Tanaka's words come through Hara. I did not find the original publication.
- *White* and *Designing Design* are books I did not open. Hara's position here comes from his essay and the MUJI talk.

## What MUJI's own writing says about restraint

### Takeaway
MUJI presents restraint as a result of choices about materials, process and packaging, and as room for the user.

### Cited Findings
- Three headings carry the approach: selection of materials, manufacturing processes, simplification of packaging. "The simplification of packaging is crucial for MUJI." [About MUJI](https://uk.muji.eu/pages/about-muji.html)
- MUJI aims for "a soothing “This will do”", "Not in a spirit of frustration and restriction, but rather in peaceful moderation" (same page).
- Packaging: "The idea is not to adorn, but rather to highlight the natural colours and shapes of the products" (same page).
- It quotes the proverb "The desire bag has no bottom" (same page).
- "Simple design is far from simplistic", and Hara: "Because it is empty, there's a possibility for it to be filled." [The art of simple design, MUJI](https://www.muji.eu/pages/muji-stories/the-art-of-simple-design.html)

### Inferences
- On the web, packaging is the frame around the product: cards, panels, badges, device shells. Remove those first.

## Rams versus Hara

### Takeaway
They agree on restraint and differ on the reason. Rams removes what is not essential to a known use. Hara leaves the use open.

### Cited Findings
- Rams: "as little design as possible... Less, but better"; products should be "neutral and restrained, to leave room for the user's self-expression". [Vitsœ](https://www.vitsoe.com/gb/about/good-design) (live page returned 503; read through the Internet Archive copy)
- Hara: Western simplicity "takes a rationalistic form"; the Japanese simple form "gives users the freedom to develop their own way of handling an object". [muji.com](https://www.muji.com/my/flagship/huaihai755/archive/hara.html)

### Inferences
- The gap is narrower than Hara suggests, since Rams also asks for room for the user.
- An Apple-like page is the Rams end: a perfect object, centred, to be admired. The Hara end is an unfinished situation waiting for the visitor. That suits Newance: routine rows settle into quiet, and one case is left open for a person.

## Japanese page practice versus Swiss practice

### Takeaway
Swiss practice divides the sheet into fields. Japanese practice builds a text block from the character, then places it on the sheet.

### Cited Findings
- Müller-Brockmann: the grid shows that the designer "conceives his work in terms that are constructive and oriented to the future", with "the clearly intelligible, objective, functional, and aesthetic quality of mathematical thinking". [Grid and Design Philosophy, 1981](https://openlab.citytech.cuny.edu/langecomd3504fa2019/files/2018/10/MullerBrockmann_Grid_Des-Phil.pdf)
- His "musica viva" poster sits on a grid 4.5 fields wide and 4 deep (same PDF).
- W3C: the size of the kihon-hanmen is defined first from square character frames set solid; its position on the trimmed page comes second. [W3C](https://www.w3.org/TR/jlreq/)
- Jidori means spacing out words of different lengths, such as names in a list, so that all fill the same length. [W3C, Jidori Processing](https://www.w3.org/TR/jlreq/)

### Inferences
- Margins are what is left after the block is placed, so they can be uneven on purpose. On the web: fix the text column at about 28rem (448px, roughly 55 letters at 17px; check in the real font) and let the outer space be unequal (for example 1:2).
- Do not letter-space Latin text to imitate jidori. Take the idea instead: a fixed slot, with short and long labels sharing the same start and end.

### Gaps
- No source found that compares the two traditions directly. The contrast above is mine, drawn from one document on each side.
- No source found for "generous margins" or "small type" as a Japanese norm. Both are common observations, not sourced here.

## What separates meaningful emptiness from an unfinished page

### Takeaway
Empty space reads as intended when forms set it up and something exact sits at its edge. See the Kyoto Journal line in principle 2.

### Cited Findings
- In ikebana "even a single flower can be considered beautiful if it is placed well within a space". [Kogei Standard](https://kogeistandard.com/insight/serial/editor-in-chief-column-kogei/ma-yohaku)

### Inferences: a six-point test
1. Each large gap has a mark at both ends.
2. Gaps come in clear steps (1 : 3 : 9), not all large.
3. One element is clearly darkest, and it is off centre.
4. Moving the focal point by 40px would make the page look wrong.
5. Something can be done, or has just happened, at the edge of the space.
6. The small details are finished: optical alignment, line breaks, focus states.

A page failing 1, 3 and 5 is the "just white space" draft.

## Clichés that make Western "Japanese style" look fake

### Takeaway
This list is my judgement from the principles above, not a sourced list.

### Inferences
- A red sun circle, or one red dot as the accent.
- Cherry blossom, Mt. Fuji, waves, cranes, torii, bamboo, stacked pebbles, raked sand.
- Ensō brush rings as logo or loading spinner.
- Kanji or kana as decoration, vertical Japanese text nobody can read, fake seal stamps.
- Brush-stroke or "bamboo" Latin typefaces.
- Washi, linen or rice-paper texture behind everything.
- Beige, clay and sage with a thin serif: the "Japandi" template.
- Explaining wabi-sabi, ma, zen or kaizen in the copy.
- Tiny pale grey text that fails contrast, offered as subtlety.
- Wide-tracked capitals and numbered labels (01, 02, 03).
- Everything centred in equal white space.
- Random offsets passed off as asymmetry.
- Slow fades on every element, offered as calm.

## Fit with the current Newance design file

### Inferences
- `DESIGN.md` says "Centred, up to 1120px". That conflicts with principle 4. Someone must choose.
- `DESIGN.md` uses system type, #1d1d1f, #f5f5f7 and pill buttons. I think those tokens are a large part of the Apple look, though I did not see which draft was rejected.
- `--panel` on white is 1.09:1 (measured), so it reads as a faint grey box and adds little separation. `--soft` on white is 5.07:1, which passes for text. `--edge` is 3.62:1, which does not pass for body text.
- A tinted ground, if anyone wants one, conflicts with `DESIGN.md` rule 3 (white, no colour on the site). Nothing here requires a tint.
- The odd case should be the one dark tree: solid ink, with the amber mark and words saying it needs a person.

## Sources not opened
- Dezeen interview with Hara and the live Quartz article: refused (403). The archived Quartz copy came back unreadable. Not used.
- Ryohin Keikaku corporate site: no usable text.
- Canon Tsuzuri page on Pine Trees: not read.
- Isozaki on ma: seen only as a search summary. Not used.
- Koga's paper on Müller-Brockmann (Tama Art University): opened, only skimmed. Not used.
