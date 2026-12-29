import { services } from './services';

const price = (slug: string) => services.find(s => s.slug === slug)!.from + ' USD';

export const articles = [
  {
    slug: 'website-cost', title: 'How much does a website cost?',
    answer: 'A Newance website starts at ' + price('website') + '. The number of distinct pages, who writes the words and what the site connects to affect the quote.',
    example: 'A catalogue with a contact link and a shop connected to live stock can show the same products. The second needs a rule for two people ordering the last lamp. Write down what happens to the second order before you count pages.',
    exercise: 'List each kind of page once. Add a line for every place the site reads or updates information. Mark what can wait. Hosting and other companies’ fees are separate.',
    href: '/studio/table/order#scope', action: 'Plan the first release', service: 'website',
  },
  {
    slug: 'repair-or-rebuild', title: 'When should you rebuild a website?',
    answer: 'Start with the task that fails. If a visitor can finish it after a change to a label or layout, try that change before planning a rebuild.',
    example: 'Circle the first place you paused. “Will I be charged today?” gives a designer a decision to work with. A brighter button might leave that question unanswered.',
    exercise: 'Mark three stopping points on a screenshot. If all three depend on a system that can’t supply the right information, test a replacement for that connection first.',
    href: '/your-page', action: 'Mark a page', service: 'website',
  },
  {
    slug: 'ai-agent-cost', title: 'How much does an AI agent cost?',
    answer: 'Newance AI agents start at ' + price('ai-agents') + '. The sources, the channel and what the agent can do besides answer affect the price.',
    example: 'A shop can answer a question about care from a product sheet. Changing an order needs a way to verify the customer, read the order and confirm the change.',
    exercise: 'Write five common questions and one that must go to a person. For each answer, name the document that supports it. Remove the delivery note in the shop and see what stops.',
    href: '/studio/table/order#exceptions', action: 'Test a missing source', service: 'ai-agents',
  },
  {
    slug: 'what-to-automate', title: 'Which tasks should you automate?',
    answer: 'Look for a repeated decision with a clear rule and an identifiable exception. Newance automations start at ' + price('automations') + '.',
    example: 'For 100 items at six minutes each, the manual job takes 600 minutes. If ten still need six minutes and the other 90 take one minute to check, the new total is 150 minutes. This example excludes setup and maintenance.',
    exercise: 'Try a week where nearly every case needs attention. If review takes longer than the original work, narrow the task.',
    href: '/studio/table/order#flow', action: 'Calculate your week', service: 'automations',
  },
  {
    slug: 'choosing-a-build', title: 'Framer, Webflow or a custom build?',
    answer: 'Choose by the change you need to make most often. Try that exact task in the editor before you commit to a tool.',
    example: 'For a campaign, try replacing the headline and checking the phone layout in Framer. For a catalogue, try adding a collection item and changing its template in Webflow. For a checkout with stock rules, prototype the order and permission checks in code.',
    exercise: 'Ask the person who will publish the next update to make it without help. Note where they need a developer and compare that list with your budget.',
    href: '/services/framer-webflow#sample', action: 'Try the editor study', service: 'framer-webflow',
  },
  {
    slug: 'first-release', title: 'How do you scope an MVP?',
    answer: 'Choose one complete task and the smallest set of features that lets someone finish it, including recovery when it fails.',
    example: 'For a hotel lamp order, the buyer needs quantity, a way to request a quote and a reply. A wishlist can wait. A warning when the order exceeds stock cannot.',
    exercise: 'Write down a feature per line. Move each one out of the first release and ask whether the task still works. Keep only what passes that test for necessity.',
    href: '/studio/table/order#scope', action: 'Sort your features', service: 'web-app',
  },
  {
    slug: 'when-a-button-runs-out-of-room', title: 'When does a team need a design system?',
    answer: 'When the same decision has to be corrected on several screens, try one shared rule and test it wherever the component appears.',
    example: '“Pay now” fits. “Request a quote” has to fit too. In the lamp shop, switch from homes to hotels and watch the label change. Increase the type and the space on either side until the phone runs out of room.',
    exercise: 'Take back a little space on each side. Can you keep the bigger letters? Use the longest action to choose the spacing and save the values with the rest of the design.',
    href: '/studio/table#design-system', action: 'Try the worktable', service: 'design-system',
  },
];
