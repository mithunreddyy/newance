export const archive = [
  {
    slug: 'lamp-shop', name: 'Oak & Brass', image: 'worktable', href: '/studio/table', action: 'Open the worktable',
    niche: 'Lighting design', discipline: 'Identity and commerce',
    question: 'Can a lamp shop take a hotel order without promising more than it has?',
    decision: 'One lamp for a reading chair. Twelve for a floor of hotel rooms. The same shade appears on the box, on the shop page and on the order slip. An empty outline means a lamp is missing.',
  },
] as const;

export const studies = [
  {
    slug: 'umbra', name: 'Umbra', image: 'animation', href: '/services/animation', action: 'Explore animation',
    niche: 'Planetarium', discipline: 'Motion design',
    question: 'Can you see the instant the sun disappears?',
    decision: 'The moon moves at a steady pace. The stars brighten as the last crescent closes. At the midpoint the two discs line up and only a thin rim of light remains.',
  },
  {
    slug: 'zest', name: 'Zest', image: 'brand-identity', href: '/services/brand-identity', action: 'Explore identity',
    niche: 'Sparkling juice', discipline: 'Packaging and identity',
    question: 'How do you spot your flavor from across the shop?',
    decision: 'The wordmark stays put. Wedges, a stone and a cluster of berries distinguish the flavors even in one color.',
  },
  {
    slug: 'fell', name: 'Fell', image: 'website', href: '/services/website', action: 'Explore websites',
    niche: 'Walking guides', discipline: 'Responsive website',
    question: 'What should stay in view when a trail guide fits in your palm?',
    decision: 'On a wide page the walk sits beside a landscape. On a phone the trail name, distance and climbing height sit above it. The same route data feeds both layouts.',
  },
  {
    slug: 'nightline', name: 'Nightline', image: 'full-stack', href: '/services/full-stack', action: 'Explore full-stack',
    niche: 'Overnight rail', discipline: 'Full-stack development',
    question: 'Can everyone travel in the same cabin tonight?',
    decision: 'Choose a group size. The server looks for adjacent berths tonight, then tomorrow. This fictional timetable takes no bookings.',
  },
  {
    slug: 'weft', name: 'Weft', image: 'design-engineering', href: '/services/design-engineering', action: 'Explore front-end',
    niche: 'Textile mill', discipline: 'Design engineering',
    question: 'How much cloth can you design with four threads?',
    decision: 'Each switch lifts one thread in the first row. The loom shifts that row by one place on every pass. Reverse the direction halfway through to make a chevron.',
  },
  {
    slug: 'city-run', name: 'City run', image: 'web-app', href: '/services/web-app', action: 'Explore web apps',
    niche: 'Courier', discipline: 'Web app',
    question: 'What happens to the round when the bridge closes?',
    decision: 'Pick the stops and the shortest run is worked out again. Each block is 100 m and the last stop ends the run. Close the bridge and the courier goes round by the south end. The streets are made up.',
  },
  {
    slug: 'atlas', name: 'Atlas', image: 'mobile-app', href: '/services/mobile-app', action: 'Explore mobile apps',
    niche: 'Pocket observatory', discipline: 'Mobile app',
    question: 'Can a phone teach you three constellations?',
    decision: 'One constellation fills the screen and one star is orange, so you know where to begin. Swipe the sky or use the buttons, then record what you found. All three are imaginary.',
  },
  {
    slug: 'first-post', name: 'First post', image: 'ai-agents', href: '/services/ai-agents', action: 'Explore AI agents',
    niche: 'Print shop', discipline: 'AI agent, simulated',
    question: 'Who answers when the guide can’t?',
    decision: 'A letter gets a draft only when the print shop’s guide covers it, and the draft names its page. Take the guide away, or add a second copy that disagrees, and it stops for the printer. The replies follow fixed rules. No AI model runs and no mail is sent.',
  },
  {
    slug: 'on-balance', name: 'On balance', image: 'automations', href: '/services/automations', action: 'Explore automations',
    niche: 'Accounts', discipline: 'Automation, simulated',
    question: 'Three payments match. What happens to the fourth?',
    decision: 'Exact payments clear by themselves. Change the odd one and the scale tips, the amount is worked out and the order waits for a person. Nothing is paid or refunded here.',
  },
  {
    slug: 'your-page', name: 'Interval', image: 'your-page', href: '/your-page', action: 'Mark a page',
    niche: 'Independent cinema', discipline: 'Booking page review',
    question: 'What’s missing from a midnight screening before you can book a seat?',
    decision: 'Move the ticket punch between the title, time and booking button. Each stop marks a question a viewer needs answered.',
  },
] as const;
