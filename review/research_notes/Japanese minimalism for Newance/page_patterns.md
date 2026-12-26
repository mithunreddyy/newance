# Page patterns: services index, prices, demo, enquiry form, studio, 404

Opened 26 December 2026 in headless Chromium at 1440 x 900 unless noted. Labels: **measured** (computed style or DOM), **read in source** (HTML or project file), **documented** (published guidance), **screenshot** (seen only). Values under "Recommendation" are proposals for Newance, not measurements of a reference. Colours are named by the tokens now in `src/app/globals.css`.

## 1. How do you give eight services presence without cards or a plain table?

### Takeaway
Large names on one side, one live picture on the other. The list stays quiet because only one service is pictured at a time.

### Cited Findings
- Measured: NDC (Nippon Design Center) offers its projects as "Visual" or "Word". In Word view each row is one link, 109px tall, with a 21px weight 520 title and a 105 x 70px image at the far right. — [NDC works](https://www.ndc.co.jp/en/works/)
- Measured: on hover, NDC's title goes from rgb(26,26,26) to rgb(111,111,111) and the image fades to 0.8 over 0.3s. Nothing moves. — [NDC works](https://www.ndc.co.jp/en/works/)
- Measured: Takram shows six areas of expertise as 30px weight 400 headings, two per row, each under a 676 x 225px picture, about 520px from one row to the next. — [Takram expertise](https://www.takram.com/expertise)
- Screenshot, 390px: Takram becomes one column, with the picture still above each name. — [Takram expertise](https://www.takram.com/expertise)
- Documented: Enter follows a link, and authors are "strongly encouraged to use a native host language link element". — [APG link](https://www.w3.org/WAI/ARIA/apg/patterns/link/)

### Inferences
**Recommendation: a name list with one live scene beside it.**
- `<ul>` of eight `<a>`, one link per service. Name 28px/1.2 weight 400, price 15px under it, 72px minimum height. No row lines, numbers, arrows or boxes.
- Above 800px: list in the 5fr column, scene in the 7fr column, `position: sticky; top: 96px`, scene box at 4:3. The first service is shown on load.
- Hover or keyboard focus on a name swaps the scene with a 200ms opacity fade and no movement. It stays on the last one chosen; it does not reset on mouse leave. Active name `--ink`, the others `--soft`. A click goes to the service page.
- The preview is a picture here: `inert` and `aria-hidden="true"`, and only one scene is mounted at a time. All information is in the link text.
- At 800px and below: one full-width scene (the first), then the eight names at 22px with 72px minimum height. No thumbnails, because `DESIGN.md` says scenes work from 280px wide.
- Screen readers get "list, 8 items", then a link with name and price. No APG widget pattern applies. Do not use tabs or a listbox, since these are links to pages.
- Prototype check (mine, not a reference): eight 72px rows come to 576px, so the whole list fits a 900px window. Names stayed on one line at 1440 and 1024. The phone version I built used thumbnails and 88px rows, so the phone layout above is untested.
- Contrast on `--page` (measured from tokens): `--ink` 14.2:1, `--soft` 5.96:1.

### Gaps
- NDC and Takram index projects or disciplines with photographs. I did not find a studio using live software as the index picture; that part is a design inference.

## 2. How do you make a price range honest and clear?

### Takeaway
Show every range without a click, and put the three things that move it directly beneath. Newance already has those factors in `services.ts`.

### Cited Findings
- Documented: where prices vary, Nielsen Norman Group advises listing representative cases and their prices. In its study a participant "needed only a general idea of cost levels", and one provider's calculator was "much too complex and error prone" for that. — [NN/g](https://www.nngroup.com/articles/show-prices-for-common-scenarios/)
- Measured: Basecamp's pricing page is a list of five native radios with one detail panel. It has no `fieldset` or `legend`, so the group has no native name. — [Basecamp pricing](https://basecamp.com/pricing)
- Screenshot: Ebaq Design puts a one-line plain explanation under the heading, then "Example weekly scope" beneath the price. It still uses two tinted boxes and tick lists. — [Ebaq Design](https://www.ebaqdesign.com/pricing)
- Documented: GOV.UK writes ranges with "to", not hyphens or dashes. The rule I read covers dates, times, ages and addresses. — [GOV.UK style](https://www.gov.uk/guidance/style-guide/a-to-z)
- Documented: a disclosure button toggles with Enter and Space and exposes `aria-expanded`. — [APG disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)
- Read in source: `services.ts` has three `price` factors for every service. The pricing page already uses `<details>`, groups seven projects apart from monthly care, and says "All prices in USD". `Price.tsx` prints only `usd`. — `/Users/mithunreddy/Documents/mithun/projects/newance/src/app/pricing/page.tsx`

### Inferences
**Recommendation: keep the native `<details>` list, make the range the largest thing, and name what moves it.**
- Range at 28px/1.2 weight 400, tabular figures, written "$200 to $500" or "₹10,000 to ₹25,000" with the currency sign on both ends. Applying GOV.UK's "to" rule to money is my inference; it also avoids a dash being read as a minus.
- Service name at 17px above the range. Whole `<summary>` clickable, 88px minimum height. 32px between items, no lines or fills. "a month" is written out for maintenance.
- Open state shows one sentence, "What moves the price:", and the three existing factors at 17px, then one link to the demo and one to start a project. Do not set the `name` attribute, so several can stay open for comparison.
- On a service page the three factors are always visible under the range, with no disclosure.
- One line at the top: third-party fees are separate (already on the page). No "popular" mark, slider, calculator or crossed-out price.
- Keyboard: Tab to the summary, Enter or Space toggles, focus stays. Native `<details>` supplies the expanded state. Keep the range inside `<summary>` so it is read before opening.
- NN/g's sample cases would be stronger, but Newance has none stated, so they must come from the owner.

### Gaps
- The heading "Starting prices" sits over a range. The owner must say whether the top figure is a ceiling or typical.
- Pages show only USD although rupee ranges exist in the data. This needs the owner's decision.
- Thin evidence: I found no quiet studio site showing true ranges. Wholegrain's `/pricing/` and Goodlab's pricing URL were not-found pages, and Mapletree blocked the browser.

## 3. How does an embedded demo say "touch this", and show the one thing that needs attention?

### Takeaway
The control itself is the signal: it sits inside the content, looks different from plain text, and changes the result at once. Strip decoration from finished items so the open one stands out.

### Cited Findings
- Measured: Tangle puts an adjustable number inside a sentence, in blue with a 1px dashed underline. Hover gives `cursor: col-resize` and the word "drag". Dragging took "3 cookies" to 14 and calories to 700 in the same sentence. — [Tangle](https://worrydream.com/Tangle/)
- Measured: Tangle's number has no `tabindex`, so it is not keyboard-focusable. — [Tangle](https://worrydream.com/Tangle/)
- Measured: Ciechanowski's slider has a 40 x 40px round knob with `cursor: grab` on a 4px track. The knob has no role and `tabindex` -1. — [Mechanical Watch](https://ciechanow.ski/mechanical-watch/)
- Screenshot: that slider sits directly under the watch it controls. — [Mechanical Watch](https://ciechanow.ski/mechanical-watch/)
- Measured: in Linear's hero, the app buttons I sampled are inside `aria-hidden="true"` with `tabindex` -1. — [Linear](https://linear.app/)
- Measured: Stripe's payments hero options are plain `div`s with no role, class `PaymentsHeroAnimation...`; my click timed out. — [Stripe Payments](https://stripe.com/payments)
- Documented: GOV.UK's "Completed" status uses black text and no background "which will draw more attention to tasks that require action". — [GOV.UK task list](https://design-system.service.gov.uk/components/task-list/)
- Documented: status changes should reach assistive technology without taking focus. — [WCAG 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- Documented: Space and Enter activate a button; when the context is not dismissed, focus usually stays on it. A toggle's label must not change with its state. — [APG button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)

### Inferences
**Recommendation: routine items as plain text, the odd item as the only one with a mark and buttons.**
- Load with the routine work already done, so the visitor meets one decision. Finished items: `--soft` text, no fill, tick or tag.
- The odd item: `--ink`, 22px, one sentence naming the problem ("Order 1047 was paid $490 short"), with an 8px `--mark` dot before it. The sentence carries the meaning; the dot is `aria-hidden`. This is the only use of `--mark` in view (4.59:1 on `--page`).
- Its two choices sit 16px below that sentence, never in a side panel. Native `<button>`, 44px minimum height, 1px `--edge` border (3.48:1). Primary filled `--ink`. Labels say the result: "Record a part refund".
- Values the visitor can change are real `<input>` elements in the line of text, with a 1px dashed `--edge` underline that turns solid `--ink` on hover and focus.
- Press answers at 0ms. The item settles into the routine list over 320ms, the dot goes, and an "Undo" button takes the place of the choices. No pulsing, hint text, "try me" or autoplay.
- Focus: because the pressed button disappears, move focus to "Undo". The result goes in one `role="status"` that is present from first render. Tab order follows reading order.
- Keep the `DemoFrame` note that says what is simulated.
- Project rule check: AGENTS.md rule 1 asks the visitor to do one routine item by hand first. If that stays, that item gets the filled button first and the odd item appears after it; never show both as primary.

### Gaps
- I tested Tangle by mouse and inspected its DOM. I ran no screen reader. Linear and Stripe claims cover only the hero elements sampled, not whole sites.

## 4. What is the shortest form that still gets a useful brief?

### Takeaway
Two fields: which service, and what should change. Anything more has no use until Newance has an address to receive it.

### Cited Findings
- Documented: "only ask users for information you really need"; mark optional fields "(optional)" and never mark mandatory ones with asterisks. — [GOV.UK question pages](https://design-system.service.gov.uk/patterns/question-pages/)
- Documented: placeholder text is not a substitute for a label; the example textarea has 5 rows. — [GOV.UK textarea](https://design-system.service.gov.uk/components/textarea/)
- Documented: turn off browser validation with `novalidate`, do not add `required`, and prefix the page title with "Error: ". — [GOV.UK validation](https://design-system.service.gov.uk/patterns/validation/)
- Documented: errors link to the field, and focus moves to the error summary. — [GOV.UK error summary](https://design-system.service.gov.uk/components/error-summary/)
- Measured: ustwo asks for six required fields, including two selects, with 47px inputs, a 151px message box and 1px borders in rgb(94,94,94). One line says "All fields are required". — [ustwo contact](https://ustwo.com/contact-us/)
- Measured: Takram's contact form has text fields for name, email and organisation (53px), radios for the reason, a 240px message box and a consent checkbox. — [Takram contact](https://www.takram.com/contact)
- Measured: NDC's input borders are rgb(238,238,238), which are very faint. — [NDC contact](https://www.ndc.co.jp/en/contact/)
- Read in source: Newance's form is already a service select, one textarea and "Save brief", which downloads a text file. — `/Users/mithunreddy/Documents/mithun/projects/newance/src/app/start/Brief.tsx`

### Inferences
**Recommendation: keep the two-field form and fix three things.**
1. Bug: the textarea has `required` and the form lacks `noValidate`. In my isolated test of that markup, an empty submit never ran the submit handler, and with `novalidate` it did. So the written error shows only for text made of spaces. Add `noValidate`, remove `required`.
2. Add a first option, "Not sure yet", as the default when no service is in the link. Today the first service is chosen silently.
3. Put the error under its label, above the textarea, as text ("Describe the task you want to change"). Set `aria-invalid` only then and keep the existing focus move to the textarea. With one possible error, an error summary is not needed (inference).
- Labels at 17px above the fields: "Service" and "What would you like to change?". One hint under the second, joined by `aria-describedby`: "Name one task, who does it now, and where it goes wrong." No placeholder.
- Select 48px tall, textarea 6 rows, both 17px text so iOS does not zoom, 1px `--edge` border, `--sheet` fill, `--radius`. One column, 560px maximum, 32px between fields.
- Button stays "Save brief". The result, "Download requested. Nothing was sent.", stays in `role="status"` with focus on the button.
- When the owner supplies a destination, add one field: "Email or phone, so we can reply". Do not add name, company, budget or deadline.
- Keyboard: native select and textarea supply it. Enter in the textarea makes a new line.

### Gaps
- Nothing can be sent until the owner supplies a destination. I submitted no forms and read no completion data.

## 5. What goes on a studio page with no team photo or client list?

### Takeaway
One short statement beside one picture. For Newance the picture is the odd case from its own software.

### Cited Findings
- Screenshot: Norm Architects splits the page in half, with a narrow text column on a cream ground and a full-height photograph of a hand on linen. No faces or client logos in the first view. — [Norm about](https://normcph.com/about/)
- Screenshot: NDC opens with three short lines and one wide picture of grass and trees. — [NDC about](https://www.ndc.co.jp/en/about/)
- Read in source: iA states a method: "we only understand what we build with our own hands. So we make our own apps, fonts and notebooks." — [iA about](https://ia.net/about)
- Read in source: Norm and NDC also use founding dates and experience ("Founded in 2008", "Founded in 1959"), and iA cites awards. Newance can claim none of these. — [Norm about](https://normcph.com/about/), [NDC about](https://www.ndc.co.jp/en/about/), [iA about](https://ia.net/about)

### Inferences
**Recommendation: the name, one live odd case, one link.**
- Same 5fr/7fr columns as the index. Left: `h1` "Why Newance?" and two sentences already on the page: "Software can tell when an order was paid short. Only you know whether you agreed to a refund." then "We automate routine work and leave the nuance to you." Text 22px/1.5, 34 characters wide at most.
- Right: the workflow-automation scene at its odd case, 4:3 or taller, working and not inert. The page then shows the claim.
- One link below the text: "Review a short payment". Then the approved line "We have no public client reviews yet." at 15px `--soft`.
- One screen at 1440 x 900. On phones: heading, text, scene, link. No values list, timeline, process steps, stock photo or empty team slot.
- Structure: one `h1`, normal paragraphs, one link. No APG pattern applies. The scene follows section 3.

### Gaps
- If the owner later wants to be named, the founder's name and photo are undecided facts in `PRODUCT.md`.

## 6. What should the 404 page do?

### Takeaway
Say what happened in plain words, keep the site's navigation, and offer two ways on.

### Cited Findings
- Documented: avoid "technical jargon like 404 or bad request" and "informal or humorous words like oops". Do not blame the user. Title it "Page not found". — [GOV.UK 404](https://design-system.service.gov.uk/patterns/page-not-found-pages/)
- Measured: Norm Architects keeps its header and footer, with one 22px `h1`; the title is "Page not found | Norm Architects". — [Norm 404](https://normcph.com/404xyz)
- Measured: ustwo uses a 47px `h1` and a plain list of page links, but its page title does not mention the error. — [ustwo 404](https://ustwo.com/nonexistent-xyz)
- Measured: Takram draws a lucky cat with "404" on it; the page has no `h1`. — [Takram 404](https://www.takram.com/404xyz)
- Documented: before streaming starts, Next.js returns status 404 and adds `noindex`. `global-not-found` skips the normal layout; root `not-found` can export `metadata`. — `/Users/mithunreddy/Documents/mithun/projects/newance/node_modules/next/dist/docs/app/api-reference/file-conventions/not-found.md`

### Inferences
**Recommendation: `src/app/not-found.tsx` inside the normal header and footer.**
- `metadata.title` "Page not found". `h1` "Page not found" at the same size as other pages. One sentence: "The address may have changed or been mistyped."
- Two links, 17px, underlined, 44px tall: "See all services" and "Go to the home page". No search, contact line, large number, picture or redirect.
- Left-aligned in the 5fr column. The 7fr column stays empty: a missing thing is shown by space.
- Keyboard and screen readers: page title and `h1` match, links are native, focus is not moved. No `role="alert"`, since this is a page and not a message.

### Gaps
- There is no `not-found` file in the project now, and I did not check what Next.js shows by default.

## Sources opened and left out
- `hara-design.com` is an energy and data-centre company, not Kenya Hara's studio.
- Garden Eight rendered blank; MUJI refused the connection; `ia.net/contact` and nendo's `/en/contact/` were not-found pages; Linear's missing page showed a login.
- `DESIGN.md` still describes white, `--panel` and amber, while `globals.css` now has `--page`, `--sheet` and `--mark`. These notes follow the CSS.
