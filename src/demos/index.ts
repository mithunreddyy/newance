import type { ComponentType } from 'react';
import type { Service } from '@/data/services';
import BusinessWebsite from '@/scenes/business-website';
import Claim from '@/scenes/claim';
import Floors from '@/scenes/floors';
import LaunchVideo from '@/scenes/launch-video';
import Pull from '@/scenes/pull';
import Same from '@/scenes/same';
import ShopAssistant from '@/scenes/shop-assistant';
import Shuffle from '@/scenes/shuffle';
import Sixteen from '@/scenes/sixteen';
import Slit from '@/scenes/slit';
import Stretch from '@/scenes/stretch';
import Thumb from '@/scenes/thumb';
import TwoDesks from '@/scenes/two-desks';
import Wheels from '@/scenes/wheels';
import WorkflowAutomation from './workflow-automation/Demo';

type Sample = NonNullable<Service['sample']>;

/** The working sample under a service. `Demo` brings its own heading when `title` is missing. */
export const demos: Record<Sample, { Demo: ComponentType; title?: string; text?: string }> = {
  'workflow-automation': { Demo: WorkflowAutomation },
  'business-website': { Demo: BusinessWebsite, title: 'A site that knows what’s out of date', text: 'A sample site for a made-up practice. One of its roles has closed.' },
  'shop-assistant': { Demo: ShopAssistant, title: 'A shop that answers', text: 'Messages to a made-up shop. It answers from the stock list, and leaves one for you.' },
  'launch-video': { Demo: LaunchVideo, title: 'One film, three screens', text: 'A twelve-second film for a made-up app. It plays wide, square and on a phone.' },
  'two-desks': { Demo: TwoDesks },
  stretch: { Demo: Stretch },
  thumb: { Demo: Thumb },
  sixteen: { Demo: Sixteen },
  claim: { Demo: Claim },
  same: { Demo: Same },
  shuffle: { Demo: Shuffle },
  floors: { Demo: Floors },
};

/** A full screen to play with, after the facts about a service. */
export const moments: Record<string, ComponentType | undefined> = { 'brand-identity': Pull, animation: Slit, automations: Wheels };
