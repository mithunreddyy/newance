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
    slug: 'your-page', name: 'Interval', image: 'your-page', href: '/your-page', action: 'Mark a page',
    niche: 'Independent cinema', discipline: 'Booking page review',
    question: 'What’s missing from a midnight screening before you can book a seat?',
    decision: 'Move the ticket punch between the title, time and booking button. Each stop marks a question a viewer needs answered.',
  },
] as const;
