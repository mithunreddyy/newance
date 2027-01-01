# Newance: design

One point of view. A few thin boards hang at different depths. From one spot they line up into a finished piece of work. From anywhere else you see the parts it is made of.

Reading this as: a design and software studio site that has to prove what it can do by doing it, with Apple’s interaction principles. ENERGY 3, RHYTHM 3, MOTION 3.

**Asked for by the owner:** astonishing, animated, and a logo that is minimal, easy to see and creative enough for a studio. Then: keep the 3D, lose the cartoon. Subtle, studio level, about the work we sell. A 3D stage is deliberate. Bright full-screen colour, chunky blocks and toy shapes were turned down.

## The stage (`src/stage/`)

**The idea:** what you notice depends on where you stand. So the picture does too. The eye rests at the one spot where the boards line up. Move the pointer, scroll, or press “See it from the side”, and the picture comes apart into its pieces.

1. **One canvas, behind every page.** It never restarts between pages. The picture and the ground change together.
2. **It is read from the page, never told.** Put `data-form="website"` on an element. When it reaches the middle of the screen, that picture is hung. A `data-row` element also calls its picture on hover and keyboard focus.
3. **The picture is real work.** `forms.ts` paints each one: a payout list, a shop’s messages, a type sheet. You should know the service with the words covered. Every service has its own.
4. **One orange thing in each picture.** It marks where to look. In the working examples that is usually the case that needs a person. Never two.
5. **Matte and thin.** Paper, not plastic. Squircle corners on every board (`corner` in `forms.ts`), one soft light from the front, soft shadows. No gloss, bevels, gradients on boards, or thick sides.
6. **Few boards.** Three to about twenty. If a picture needs more, draw more on each board.
7. **Springs, not timelines.** Boards start from where they are and keep their speed. A board goes blank before it takes a new picture, so nothing is swapped in front of you. Scrolling is never taken over.
8. **It stops.** Nothing loops. When the boards settle, drawing stops.
9. **The page works without it.** The words are real HTML and come first. With reduced motion, pictures appear lined up. Without WebGL, they are flat drawings.
10. The 404 page is the one picture that never lines up.

To add one: write a form in `forms.ts`, give it a ground, set each board’s depth, and check it from the front at 1440px and 390px. Text on a board must not be cut by the board in front of it.

## Logo: the studio approach

**The logo is a rule, not a badge.** One simple rule draws the whole name. The same rule then makes the poster, the page opening, the sign and the icon, so nothing extra has to be designed around it. The site already works this way: one set of boards becomes anything.

A logo passes when all of these are true:

1. You can say its rule in one sentence.
2. It reads as “newance” at a glance, standing still, at 120px wide.
3. It works in one colour, on a light ground and on a dark one.
4. Its small form is clear at 16px.
5. It uses the whole name. A lone symbol or a small tweak to a normal letter is not enough.
6. It moves because something happened: the page opened, the space changed, you pointed at it. Then it settles. With reduced motion it is simply there, finished.
7. It can be hung as boards on the stage.

What the owner’s favourites had in common: heavy, flat, upright letters you can read at once. Two of the four are built from tiles. Three of the four hold real things inside the name. Colour is welcome. Objects beside the name, bends and shadow effects were passed over. Start new ideas from there.

### Seven cards: the logo

**The rule:** each letter is a coloured card. Pull one up and it shows you something. Chosen by the owner. The letters, colours and pictures live once, in `src/components/cards.ts`. The header, the footer and the stage all read that file.

| Where | Form |
| --- | --- |
| Home, last screen | `turn`: the c card alone, up to its speech bubble. |
| Footer | The logo is the footer. Seven full-height cards, as wide as the screen, always level. Words at the top of each card, the letter at its foot, and five of the cards are links. Point at one and the letter makes way for its picture inside its own card. Nothing stands up out of the row: the owner read that as a bug. Under 1000px the cards become tiles with the name beneath them. |
| Header | Seven cards hanging from the top edge. They read new, then newance, once. As you scroll, the last four slide back behind the w. Point at them to see it again. On a phone, the n alone. |
| Icon | A flame tile with an ink n, so it is easy to find in a row of tabs. |

| Card | Colour | Letter | Picture | Stands for |
| --- | --- | --- | --- | --- |
| n | pine `#21392f` | white | play | films |
| e | white `#fbfaf6` | ink | phone | apps |
| w | mist `#ccd5cf` | ink | dot | brands |
| a | ink `#18211d` | white | page | websites |
| n | sand `#d9cdbd` | ink | chart | decks |
| c | flame `#ee6038` | ink | speech | agents |
| e | paper `#efece2` | ink | tile | systems |

1. Colour cards go on bone, white or chalk. On any other ground use the one-colour version.
2. Cards stay in order, upright and touching. They move up and down, never sideways, and never tilt.
3. Cards stand on a straight line. The bottom edge is always flat.
4. Full name down to 120px wide. Below that, use the n card. Smallest icon 16px.
5. Do not outline, stretch or recolour a card, and do not retype the name in live text.

Files in `public/`: `newance.svg`, `newance-open.svg`, `newance-one-colour.svg`, `newance-on-dark.svg`, `newance-mark.svg`, `newance-mark-on-dark.svg`, `newance-mark-mono.svg`.

Kept aside, not in use: Quarter turn, Living letter and Make room, in `review/logo-shortlist/`. Later ideas are in `review/logo-tiles/`.

## Colour

Quiet stone grounds, ink and pine for weight, one orange. The boards carry the contrast, so the ground can stay calm. Each picture owns its ground, in `forms.ts`.

| Ground | Value | Text |
| --- | --- | --- |
| Chalk | `#e6e4dc` | ink |
| Stone | `#d9d7cd` | ink |
| Clay | `#dcd2c5` | ink |
| Fog | `#d1d9d5` | ink |
| Deep | `#1d2925` | bone |

| Board and page colour | Value |
| --- | --- |
| Ink | `#18211d` |
| Bone | `#f3f1ea` |
| Pine | `#21392f` |
| Flame | `#ee6038` |
| Mist | `#ccd5cf` |
| Sand | `#d9cdbd` |

Flame takes ink text, never bone. Check 4.5:1 before you add a ground.

Long reading and forms go on a bone sheet (`.sheet`) that slides over the stage. The main button is ink, or bone on a dark ground. In the header, flame appears only on the c tile. Start is ink.

## Type

Bricolage Grotesque, one variable file kept in the project (weight 200 to 800, width 75 to 100, optical size automatic). Headlines are 90 to 92% wide and 600, tracked -0.025 to -0.03em, set tight at 0.86 to 0.9. Heavier than 600 looks like a poster and fights the picture. Reading text is the same family at full width, weight 400, mostly 1rem or larger. Nothing under 400. No second typeface except inside the sample site, which is someone else’s brand.

## Layout

- **Home, first screen:** the headline, “A little different changes everything.”, is painted across the boards, so it only reads from one place. One letter, the e in “different”, is the only orange tile and sits out of line. Phones have their own arrangement, `home-tall`. After One line, the tour names the six groups, one picture each.
- **Home, the name:** the second screen (`src/app/name/`). “What do you call it?” is the label and the answer is the picture: you type straight into a word as wide as the screen. Twelve drawings of it sit below, one for each service, and each opens that service. The word is shared for the visit (`useChoice('own')`), so it is also in the lamp, the wall on Work, the brief and the poster. It is kept in the tab’s memory and never sent.
- **Home, three apps:** under the name (`Three` in `src/apps/Shelf.tsx`). Three pictures taken from working apps. Each opens its service page at the app.
- **Home, the rooms:** one full screen for each group that has services (`src/stage/Rooms.tsx`). The group’s name is cut out of paper, nearly as wide as the screen. Over the picture, every second letter hangs in front of it and the others behind. The letters cast real shadows and part a little as you scroll. Words stay small, at the foot of the screen. The list beside each picture opens that group’s services. Growth and Evolution stay in the row of cards and open on the services page. The last room leads to the odd case, the lamp, then the closing screen. The words and the cards fade with their room and are clipped to it.
- **Home, the odd case:** between the rooms and the lamp (`src/app/odd/`). Twelve payments. You clear the first, a rule does the rest and stops at order 1047, which is the only orange thing on the screen. Move the rule and it asks more often, or lets the $12 through without asking. `odd.ts` is tested.
- **Home, the lamp:** the screen before the last (`src/app/lamp/`). Scraps of paper hang between a lamp and a wall, each cut so its shadow lands in place from one spot only. It finds the spot once when you reach it, then the lamp is yours: drag it, use the arrow keys, or type another word. The cutting and the shadows are worked out in `light.ts`, tested. One scrap is orange.
- **Services, the strips:** the first screen of `/services` (`Strips.tsx`). Twelve strips turn on one pin and a strip is as long as its starting price is high. The one you pick is orange. All twelve apps follow.
- **All services:** `Shelf.tsx`. The four groups with services, each with its name and large pictures taken from the working apps. No two rows are cut the same way. Each opens its service page at the app. Growth and Evolution close the page together and say they have no set price. When an app changes, take its picture in `public/apps` again, about 1500 wide, cut to its most recognisable part. Narrow rows lead with the phone.
- **Studio page, letters as things:** six full screens on the bare lit wall (`src/app/studio/Wall.tsx`, forms `wall-clay`, `wall-fog`, `wall-tan`). Each has one big thing to take hold of, made of letters except in Before, a few words at its foot and one orange. In order: Notice, Before, Ripple, Try, Yours, Turn.
- **Notice:** the word hangs from beams. The small orange I is the one to notice. Press a letter and it grows and takes the orange, then every beam slides until it is level. The balance is worked out in `hang.ts`, tested. On a phone the word hangs downwards. Its shadows are blurred once and moved, never blurred on each frame.
- **Before:** one lamp shop’s page, before and after, with a line you drag between them. The lamp stands in the same place on both, so the line runs down its middle: off on the left, lit on the right. Old words sit left of it and new words right, so both can be read at rest. The new page puts the facts on the things they measure, and its lamp brightens as you show more. The room is a real 3D scene: every light ray is followed as it leaves the bulb, passes the linen and bounces off the wall, floor and chair. It is worked out once and kept as pictures in `public/room`, so the page needs no WebGL. The scene and the way to render it again are in `review/room-3d/`. It is a picture: nothing on it can be pressed.
- **Try:** three letters filled with pictures of the real samples in `public/try`. The letters open the mark tool, the order and the pattern press. The pictures are cut so only the Y has orange. Take them again when a sample changes.
- **Yours:** an empty dashed word and one orange note. It leads to Your page.
- **Turn:** three hinged cards split across their middle. OLD folds into NEW once in view. Tap, drag sideways or use the arrow keys. The letters use the Bricolage outlines. Reduced motion switches faces directly.
- **Studio tools:** a poster press at `/studio/lab`. Rotate sixteen printing blocks, set the type and time a loop. The PNG and animated SVG are made in the browser. The lamp order and planning tools live at `/studio/table/order`.
- **Full-screen moments:** `src/scenes/Moment.tsx` is the frame: its own ground, one thing to take hold of, a short heading, one line and “Start again”. Each one moves once when you reach it, then waits. It stops when it settles, and a swipe up or down always scrolls the page. Letters are outlines from our own font (`src/demos/letters.ts`), so they can be stretched, cut and turned. Ripple on the Studio page uses it.
- **About page, the long table:** one made-up job for Oak & Brass, laid out on a pine table (`src/app/about/`). The page scrolls down as usual and the table goes by sideways. On phones, small windows and with reduced motion it runs down the page. In order: the shop’s note, three dropped drafts to move and turn over, the old page under a magnifying glass, the lamp switched on, and an empty sheet that carries your words to the brief. The orange tag shows only in the glass. The lamp’s cord joins the note to the switch, and never crosses words. The page says the shop is made up.
- **Ripple, Studio page:** a field of one letter that behaves like water. Drag the stone or press anywhere, and each letter changes weight and width as the wave passes. The rules are in `src/app/studio/water.ts`, tested. It moves once when you reach it and stops when it settles. The stone is its only orange. This is the one place type goes under 400, because the thin letters are the low water.
- **Start, three sheets:** one question on each. The one you are answering opens wide with ruled lines, and the others wait with your words on them. A sheet stays open until you go to another, so a button never moves as you press it. The wall takes the colour of the group you pick (`wall-<group>`). Any one answer is enough. On a phone the sheets stand in a pile.
- **Work, the wall:** the first screen of `/work` (`Slats.tsx`). Eighteen three-sided slats carry two projects at a time, so halfway between them you see both. Drag it, slide it or walk a project at a time. The pictures in `public/work` are taken from the covers below. Take one again when its cover changes.
- **The poster, `/poster`:** the end of the word’s trip. It opens on all twelve drawings on one sheet. Street, Trail or Seal can be the large one, with the other eleven in a strip. It saves as a picture or an SVG, prints on one page, and its link carries the word after the #, so no server sees it. Every letter on the sheet is an outline.
- **The word on other pages:** on Work it is the first face of the wall, drawn as Street. On the brief it is a Seal on the cover and starts the first line. The line is written once. If they clear it, it stays cleared. If they haven’t given a word, none of this shows.
- **Work, four about the odd case:** City run, Atlas, First post and On balance (`src/app/work/studies/`) began on the service pages. A route goes round a closed bridge, a letter without a source waits for the printer, and a payment that doesn’t match is held. The rules are in `logic.ts`, tested.
- **Contact, the line-up:** the visitor’s first answer hangs on nine boards at different depths (`src/app/contact/`). Each of three answers walks them round until it reads, then the way on turns orange. The questions are the same three as the brief, and the answers go into it. The maths is in `boards.ts`, tested.
- **Pricing:** one sheet of coloured paper cut into twelve. A piece takes as much of the sheet as it costs, so the area is the price. The biggest piece in the middle is the only orange one. Lift a piece out and the others are cut smaller to make room. The work stands in the gap, on the studio’s ground, beside a sheet with the three things that change its price and ruled lines to write on. One piece is out at a time, and none at first. At 1190px and below every pair of pieces is a row of its own. The cuts and colours are in `Quote.tsx`, the sizes come from `services.ts`. The notes go into the brief, inside the browser tab only. No totals and no ranges: nobody has given us those numbers.
- Other wide screens: words left, picture right. A scene is one screen tall, a little more when it stays while you scroll.
- Phones: picture, words, next picture. The picture has its own space in the page (`data-spot`) and scrolls with it, so page text never sits on it. The next picture is hung before you reach it.
- A gap has to separate two things. Nothing on a phone should leave half a screen empty.
- Twelve services are a plain ruled list. Each shows its starting price.

## Shape

- Everything has squircle corners: the header cards, buttons, fields, panels and boards. Browsers without `corner-shape` get plain round corners with smaller numbers.
- Three sizes, in `globals.css`: `--radius` for buttons and fields, `--radius-s` for rows in a list, `--radius-l` for panels. Don’t type a new number. The exceptions are chat bubbles, which have one sharp corner, the sample website, which has its own style, and dots, which stay round.
- Forms: `.picks` for choosing and `textarea.ruled` for writing, both in `globals.css`. No dropdowns, because every browser draws its own. Inside a sample, fields keep a box.
- A box round other boxes adds its padding to their radius.

## The header

A row of cards hanging from the top edge, the way the name stands on the bottom one in the footer. Logo on the left, three pages and Start on the right, each in a colour from the logo. The page you are on is pulled down and heavier. Point at a card and it comes down a little. When a service is on screen, one more card names it with its price, and Start carries that service into the brief. That card is left out below 1160px, where there is no room.

## Motion

- The point of view is the motion. The page around it stays calm.
- Hover changes colour or an underline, in 150ms or less. A press scales to 0.96. No bounce in CSS.
- Words arrive in 300ms and leave in 150ms.
- Animate named properties only. With reduced motion, pictures appear lined up and words fade.

## Real or absent

Working samples are real software. No client logos, numbers or reviews until there are some.

## Studio light
The stage is lit for the hour where the visitor is: window light by day, one lamp at night (`src/stage/light.ts`). Page text sits on that wall, so keep the light pale. Measure text contrast on rendered pixels at 3:00, 8:00, 12:30 and 18:30 after any change to it.

## One line
A full screen after the home page headline (`src/app/OneLine.tsx`, line maths in `src/stage/line.ts`). An empty sheet takes one line and turns it into a site, a poster, an app icon, a film, a card and a pattern. Our own line draws first, so nobody has to draw to see it. The sheet only takes touches after “Draw your own”; at every other time a swipe scrolls the page. A cancelled touch is dropped. Lines are drawn in the browser and never sent.

## Your page
`/your-page`, reached from the Studio page. The visitor brings a picture of a page, marks up to three things on it, and it stands in the room as boards: the page, one note card per mark, and the five colours it uses most. The notes are the orange in this picture. A card hangs level with its mark, never on another card, and moves to the left when the marks are on the right (`src/stage/notes.ts`, tested). `stand` in `forms.ts` makes the form. The picture is read in the browser and never sent. The saved picture is drawn from the same boards.

## The brief
A brief can be saved, shared by link, or printed. The link carries the words after the `#`, so no server sees them, and the page clears them from the address once they are open (`src/app/start/share.ts`). On paper there is only the brief: no header, stage or buttons.

## Link previews
One JPG per page in `public/share`, 1200 by 630, taken from the stage itself. When a picture on the stage changes, take that one again. They need the site’s address in `src/data/site.ts`.

## Service pages

Keep the original 3D banner on each service page. Below it stands one pair, a web app and its phone app, made for a made-up client, and nothing competes with it (`src/apps/`). Fictional projects live in Work. Let the page scroll normally. Label fictional work and simulations plainly.

### Twelve working apps

Otter, Halite, Northside, Heat, moved, Dahlia Row, Marrow, Spoke, Sill, Hearth, Long Noodle, Pine Lake and Number Nine. Each is something the client would use on an ordinary morning.

- **Real first.** Every result is worked out in a tested `logic.ts` from what you do. It opens halfway through the job, with something to decide.
- **One thing to take hold of:** a row of flowers, a dial, a timeline, a week. Words come second.
- **One orange, and it means look here:** the flower that’s cut out, the cold water, the cracked fork, the two guests in one room. Never a second one for decoration. The flowers keep their own colours.
- **A client may have its own lettering and its own corners.** The grounds stay ours: stone, bone, ink, pine, sage. Matte, no gloss, no bright full screens.
- **Everything can be undone** or started again, works by keyboard, and fits a phone in one column. An app lays itself out from the width of its frame, so nothing is a picture of a phone.
- Say what is simulated inside the app, where it matters: nothing is sent, no AI model runs, the server is in the browser.
- The fonts are in `src/apps/fonts`, under the licence beside them. They load only with the app.

### One word, twelve ways

Twelve drawings start from the visitor’s own word (`src/samples/`). They are on Home and on the poster. Seal, Point, Rule, Trail, Street, Parts, Route, Pocket, Handover, Layers, Swarm and Drive each show what that service does, in our own letters.

- The letters are outlines taken from Bricolage Grotesque (`glyphs.json`, 160 characters), so a drawing can be saved as an SVG that needs no font.
- The sums are in `type.ts`, tested. The drawings are in `pieces.tsx`.
- One orange in each. Every result comes from the word: the heights, the distance, the gear ratio, the number of points.
- A letter we don’t have is kept, never dropped. It shows as a box, and in Swarm its dots wait for a person.

## Worktable and Editions

Open the worktable from Studio or from a line you drew on Home. The twelve objects at `/studio/table` belong to one made-up lamp shop. The controls stay on the worktable. The table and printed folder use the same drawings. Slats is an experimental type specimen in Editions only. Site text still uses Bricolage.

The worktable remembers choices through client navigation. Reloading clears the artwork. The marked page goes to the brief only when you choose to take it along. The folder prints locally with its pictures. A shared link and the saved text file carry words only.
