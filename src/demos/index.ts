import type { ComponentType } from 'react';
import type { Service } from '@/data/services';
import BusinessWebsite from '@/scenes/business-website';
import LaunchVideo from '@/scenes/launch-video';
import SupportAgent from '@/scenes/support-agent';
import WorkflowAutomation from './workflow-automation/Demo';

type Sample = NonNullable<Service['sample']>;

/** The working sample under a service. `Demo` brings its own heading when `title` is missing. */
export const demos: Record<Sample, { Demo: ComponentType; title?: string; text?: string }> = {
  'support-agent': { Demo: SupportAgent, title: 'Ask it something', text: 'A sample agent for a made-up clinic.' },
  'workflow-automation': { Demo: WorkflowAutomation },
  'business-website': { Demo: BusinessWebsite, title: 'A site that knows what’s out of date', text: 'A sample site for a made-up practice. One of its roles has closed.' },
  'launch-video': { Demo: LaunchVideo, title: 'One film, three screens', text: 'A twelve-second film for a made-up app. It plays wide, square and on a phone.' },
};
