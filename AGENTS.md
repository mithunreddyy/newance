# Newance: instructions for any AI tool

Works for Claude, Codex, Antigravity and others. Read `PRODUCT.md` (facts) and `DESIGN.md` (look) before you change anything. They outrank your own taste and habits.

## Project
Next.js App Router, React, strict TypeScript, CSS Modules. No UI library, icon set, animation library or CSS framework. Do not add packages.

```
src/app/                    pages, globals.css (tokens and shared classes)
src/app/services/           the strips, then all twelve working apps in their groups (built by src/apps/Shelf.tsx)
src/app/services/[slug]/    one page for all twelve services: the banner, the working apps, then the details
src/apps/                   twelve made-up clients, one for each service. Each is a web app and a phone app on the same data. pair/ is the shell they share. Each has App.tsx, logic.ts, its tests and its own style. list.ts names the clients, Frame.tsx holds an app on a service page, Load.tsx fetches only the one shown
src/app/apps/[slug]/        the same app at full size
src/app/OneLine.tsx         draw one line on the home page, and it becomes six pieces
src/app/name/               the big word you type into on the home page. It follows the visitor round the site
src/app/odd/                the payment that waits for a person, on the home page
src/app/poster/             the visitor’s word drawn twelve ways on one sheet, to save, print or share
src/app/lamp/               the lamp near the end of the home page. light.ts holds the cutting and the shadows
src/app/work/               the wall of slats (Slats.tsx), then ten projects. Each has a page of its own. studies/ holds four of them and their rules
src/app/contact/            one page to write to us. The visitor’s words line up as they answer
src/samples/                one word, twelve ways: a drawing for each service, made from the visitor’s word, for the home page and the poster. type.ts holds the sums, word.ts the word’s rules, Drawing.tsx draws any of them anywhere
src/stage/                  the 3D stage: forms (the pictures, painted on boards), engine (WebGL), Stage, Scene and Big, Walk (see it from the side)
src/components/             Header, Chrome (footer), cards and Mark (logo), Price, useStay (keeps keyboard focus)
src/app/studio/             the Studio page: six screens, each a thing made of letters
src/app/about/              the About page: one long table with one job on it, start to finish
src/app/start/              the brief, on three sheets
src/app/your-page/          bring a picture of your page, mark it, and it stands on the stage
src/scenes/Moment.tsx       the frame for a full-screen thing to play with, used by Ripple
src/scenes/canvas.ts        springs, frames and drawing shared by the Studio screens
src/demos/letters.ts        our font’s letters as outlines, for the Studio screens
src/data/services.ts        services, prices, copy
src/data/site.ts            the site's address and link previews
```

`Studies.tsx`, `logic.ts` and `logic.test.ts` in `src/app/work/studies/` are the reference for a working study. Match their structure, size and finish.

Next.js may be newer than your training. Its docs are in `node_modules/next/dist/docs/`.

## Demos
1. The visitor does one item by hand. The system does the rest. It stops at the case that needs a person.
2. Results are computed from input the visitor can change. Never play back a fixed script.
3. `logic.ts` is pure, has no imports, and keeps every item: what it can't handle is shown, never dropped.
4. `logic.test.ts` covers the normal case, the odd case and empty input. It uses `node:test` and imports `./logic.ts` with the extension.
5. Interactive studies are client components. A service’s working app goes in `src/apps/`. A fictional project goes in `src/app/work/`. Use `Moment` for a full-screen interaction. Say plainly what is simulated. If no AI model runs, say so.
6. Every choice can be undone, and the sample can be restored.
7. Same first render on server and client: no `Date.now()`, `Math.random()` or `window` while rendering.

## Words
- Write to one person, in short plain sentences. Never call them a small business. Name the thing: "Order 1047 was paid ₹490 short".
- Buttons say what happens: "Record a part refund".
- No em dashes, emoji, exclamation marks, or "not X but Y" lines.
- Never: seamless, powerful, effortless, revolutionary, cutting-edge, unlock, elevate, supercharge, Get started, Learn more.
- Use US dollars for service prices, as in `src/data/services.ts`. Use curly apostrophes in visible text.

## Do not
- Invent anything listed as undecided in `PRODUCT.md`.
- Leave a control that does nothing, or say a message was sent when it wasn't.
- Use badges, icons as decoration, stat rows, logo walls, fake terminals, or a coloured bar down one side of a box.
- Add text where a picture would do. Colour follows `DESIGN.md`: each form owns its ground.
- Edit a shared file (`globals.css`, `components/`, `services.ts`) unless the task asks for it. Say what you need instead.

## Accessibility
Real buttons, links, labels and table headers. Everything works by keyboard with visible focus. Results that change are in `role="status"`. Colour is never the only signal. Text contrast is 4.5:1 or better.

## Release checks

The build reads the public site origin from `SITE_URL` and the owner’s calendar link from `NEXT_PUBLIC_BOOKING_URL`. Use the owner’s HTTPS addresses. Leave both unset when unknown. Rebuild after changing them. Never commit local environment files.

GitHub Actions runs tests, typecheck and build. For browser regressions, run `npm run start -- --hostname 127.0.0.1 --port 3381` after building. In a second terminal run `node tests/browser.cjs`, `node tests/apps.cjs` and `node tests/word.cjs` with an existing Playwright installation on `NODE_PATH` and its Chromium browser available.

## Before you finish
Run `npm test`, `npm run typecheck` and `npm run build`. Open the page at 1440px and 390px. Click every control, trigger the odd case, then empty the input. If you can't run something, say so. Finish by listing what you changed, what you didn't check, and any fact you need from the owner.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
