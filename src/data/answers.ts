import { services } from './services';
import { booking } from './booking';

export const introduction = 'Newance is an independent design and technology studio. We design brand identities, build websites and software, and connect tools with AI agents and automations.';

export const questions = [
  ['What does Newance do?', introduction, '/services', 'Explore the services'],
  ['What if I don’t know which service fits?', 'Choose “Not sure yet” in the brief. Write what you want someone to do and where they get stuck.', '/start', 'Write a brief'],
  ['How much does a website cost?', 'A Newance website starts at ' + services.find(s => s.slug === 'website')!.from + ' USD. The number of page types, the writing and the systems it connects to affect the quote. Hosting and other companies’ fees are separate.', '/services/website', 'See what’s included'],
  ['What changes the price?', 'A single page with a contact link and a shop connected to live stock need different amounts of work. Pick a service on the price sheet to see what changes the cost.', '/pricing', 'Compare starting prices'],
  ['Can I see examples?', 'Try six fictional projects. Play an eclipse, switch a juice label or find adjacent berths on a night train.', '/work', 'See selected work'],
  ['Can I show you a page in progress?', 'Mark a screenshot in Your page. Take your notes to the brief and print the folder to share the picture yourself.', '/your-page', 'Mark a page'],
  ['Who can read my brief?', 'Anyone who has a copied link can read the words. The link leaves out your artwork.', '/privacy', 'See where your details go'],
  booking ? ['How do I book a call with Newance?', 'Choose a time on the scheduling page and finish the booking there. You can prepare a question first and paste it into the booking notes.', '/book', 'Book a call'] :
    ['What should I bring to a first call?', 'Bring one decision you need to make. For example, can you change the checkout without rebuilding the shop? Add a preferred time and time zone to your call sheet.', '/book', 'Plan a call'],
];

export const decisions: Record<string, [string, string]> = {
  'brand-identity': ['Will the mark still work as an app icon?', 'We design the mark at different sizes and test the colours for contrast. Try the smallest version before you judge the largest.'],
  'pitch-deck': ['What if I have the numbers but no story?', 'Start with the decision you want the reader to make. We put the questions in order, then draw the charts each answer needs.'],
  'design-system': ['How do you keep the design file and code in step?', 'Both use the same names for colour, type and spacing. A button has the same states in the file and in the product.'],
  animation: ['What determines the cost of motion?', 'A short interaction on one screen and a film in three sizes need different work. Length, formats and sound affect the price.'],
  website: ['Do I need to bring finished copy?', 'We can work on the words, design and code together. Tell us what’s already written so we can account for it in the quote.'],
  'framer-webflow': ['Can my team edit the site after launch?', 'Yes. Reusable sections let your team change the content in Framer or Webflow without rebuilding a page.'],
  'web-app': ['Where do you start on a web app?', 'We start with the task someone repeats most often, then work through permissions and what happens when data is missing or two people edit at once.'],
  'mobile-app': ['What changes when we need both iOS and Android?', 'The number of platforms affects the quote. Tell us which devices people use and what they need to do offline or with one hand.'],
  'design-engineering': ['Can you build from an existing design?', 'Yes. We turn the design into working components and check keyboard use, screen widths and motion in the browser.'],
  'full-stack': ['What sits behind the screen?', 'The server checks permissions and talks to the database. We test the paths that matter most, including what happens when a request fails.'],
  'ai-agents': ['What happens when the answer isn’t in the documents?', 'The agent hands the question to a person. For questions it can answer, it shows where the information came from.'],
  automations: ['Can I keep control of unusual cases?', 'Yes. The workflow follows your rules and stops when a case needs a decision. In the payout sample, a short payment waits for you.'],
};
