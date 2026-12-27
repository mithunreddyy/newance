// AI agents, automations and websites are the owner's own prices. The other nine were set to fit them, at the owner's request.
export type Service = {
  slug: string; name: string;
  /** The name broken into lines for the big heading. */
  title: string[];
  line: string; gives: string[]; price: string[];
  /** Lowest price, in US dollars. The pieces on the pricing page take their size from it. */
  from: `$${number}`;
  /** Folder in src/demos with a working sample. */
  sample?: 'workflow-automation' | 'business-website' | 'launch-video' | 'shop-assistant' | 'two-desks' | 'stretch' | 'thumb' | 'sixteen' | 'claim' | 'same' | 'shuffle' | 'floors';
};

/** Grouped the way the studio is. The order here is the order everywhere. */
export const services: Service[] = [
  { slug: 'brand-identity', title: ['Brand', 'identity'], name: 'Brand identity', sample: 'sixteen', from: '$300', line: 'A mark, a palette and a typeface that still work at the size of an app icon.', gives: ['A logo drawn for every size', 'Colours with tested contrast', 'Rules short enough to follow'], price: ['Whether you have a name', 'How many places the brand appears', 'Whether you need print files'] },
  { slug: 'pitch-deck', title: ['High stakes', 'presentation,', 'pitch deck'], name: 'High stakes presentation, pitch deck', sample: 'claim', from: '$250', line: 'One idea on each slide, in the order people will ask about it.', gives: ['The story, before the slides', 'Charts that make one point', 'A file you can edit yourself'], price: ['How many slides', 'Whether the story is written', 'How many charts need drawing'] },
  { slug: 'design-system', title: ['Production-ready', 'design system'], name: 'Production-ready design system', sample: 'same', from: '$500', line: 'The same button in the design file and in the code.', gives: ['Components with every state', 'Colour, type and spacing as tokens', 'Matching files for design and code'], price: ['How many components', 'What you already have', 'Which framework you use'] },
  { slug: 'animation', title: ['Animation'], name: 'Animation', sample: 'launch-video', from: '$200', line: 'Motion that explains what just happened, in your product or in a film about it.', gives: ['Interface motion, ready for code', 'Short product films', 'A few timings the whole team can use'], price: ['How long it runs', 'How many sizes you need', 'Whether it needs sound'] },
  { slug: 'website', title: ['Website'], name: 'Website', sample: 'business-website', from: '$300', line: 'A site that says what you do on the first screen, on any screen.', gives: ['Words, design and code together', 'The same care on a phone', 'Content you can change yourself'], price: ['How many different pages', 'Who writes the words', 'What it connects to'] },
  { slug: 'framer-webflow', title: ['Framer and', 'Webflow', 'development'], name: 'Framer and Webflow development', sample: 'shuffle', from: '$300', line: 'Your design, built in a tool your team can edit without us.', gives: ['Pages built from reusable parts', 'Content your team can edit', 'Layouts that hold at every width'], price: ['How many page types', 'How much content moves over', 'Whether it needs custom code'] },
  { slug: 'web-app', title: ['Web', 'software/app'], name: 'Web software/app', sample: 'two-desks', from: '$800', line: 'Software people keep open all day, so the common job takes the fewest clicks.', gives: ['The main job, working first', 'Accounts, roles and limits', 'Empty, loading and error screens too'], price: ['How many kinds of user', 'Whether it takes payments', 'What it connects to on day one'] },
  { slug: 'mobile-app', title: ['Mobile', 'software/app'], name: 'Mobile software/app', sample: 'thumb', from: '$900', line: 'An app that feels at home on the phone it runs on.', gives: ['Designed for one hand', 'Gestures and system behaviour people know', 'Notifications worth reading'], price: ['iPhone, Android or both', 'Whether it works offline', 'What it needs from the phone'] },
  { slug: 'design-engineering', title: ['Design', 'engineering'], name: 'Design engineering (front-end engineering)', sample: 'stretch', from: '$300', line: 'The last tenth of the design, the part that usually gets lost in code.', gives: ['Front-end code that matches the design', 'Keyboard, focus and touch handled', 'Components your team can keep using'], price: ['How many screens', 'What the code looks like today', 'Which framework you use'] },
  { slug: 'full-stack', title: ['Full-stack', 'development'], name: 'Full-stack development', sample: 'floors', from: '$900', line: 'The screen, the server and the data, built as one thing.', gives: ['Interface, server and database', 'Sign-in and permissions', 'Tests for the parts that matter'], price: ['How much data, and how sensitive', 'What it connects to', 'What already exists'] },
  { slug: 'ai-agents', title: ['AI', 'agents'], name: 'AI agents', sample: 'shop-assistant', from: '$400', line: 'An agent that answers from your own documents, and hands over when it shouldn’t answer.', gives: ['Answers from sources you approve', 'Shows where each answer came from', 'Passes the hard ones to a person'], price: ['How many sources it reads', 'Where it works: site, chat or inbox', 'What it can do besides answer'] },
  { slug: 'automations', title: ['Automations'], name: 'Automations', sample: 'workflow-automation', from: '$200', line: 'The copying, checking and chasing between your tools, done without anyone.', gives: ['Moves work between the tools you use', 'Checks each item against your rules', 'Stops and asks when something is off'], price: ['How many tools it connects', 'How many exceptions you handle', 'Whether your tools allow outside access'] },
];

export type Group = { id: string; name: string; text: string; /** The picture that stands for it. */ form: string; slugs: string[] };
/** The six things the studio does, in the owner's words. Growth and Evolution have no set services or prices yet. */
export const groups: Group[] = [
  { id: 'identity', name: 'Identity', text: 'Brand strategy, visual identity and art direction.', form: 'brand-identity', slugs: ['brand-identity', 'pitch-deck'] },
  { id: 'experience', name: 'Experience', text: 'UI/UX, digital experiences and motion.', form: 'animation', slugs: ['design-system', 'animation'] },
  { id: 'technology', name: 'Technology', text: 'Websites, applications and software.', form: 'website', slugs: ['website', 'framer-webflow', 'web-app', 'mobile-app', 'design-engineering', 'full-stack'] },
  { id: 'intelligence', name: 'Intelligence', text: 'AI agents, integrations and automation.', form: 'ai-agents', slugs: ['ai-agents', 'automations'] },
  { id: 'growth', name: 'Growth', text: 'SEO, analytics and digital strategy.', form: 'growth', slugs: [] },
  { id: 'evolution', name: 'Evolution', text: 'Infrastructure, maintenance and continuous improvement.', form: 'evolution', slugs: [] },
];
