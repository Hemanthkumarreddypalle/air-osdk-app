import type { NavItem, PageDetail, PageId } from '../types/app'

export const appPages: NavItem[] = [
  {
    id: 'home',
    title: 'Overview',
    description: 'System-wide health and volume signals.',
  },
  {
    id: 'airports',
    title: 'Airports',
    description: 'Searchable airport inventory and activity.',
  },
  {
    id: 'routes',
    title: 'Routes',
    description: 'Network flows, delays, and corridor activity.',
  },
]

export const pageDetails: Record<PageId, PageDetail> = {
  home: {
    eyebrow: 'Operations Summary',
    title: 'Live Aviation Overview',
    summary:
      'Use the overview to understand network scale, surface the busiest entities, and jump into the airport and route datasets with context.',
  },
  airports: {
    eyebrow: 'Airport Intelligence',
    title: 'Airport Activity Console',
    summary:
      'Filter, sort, and inspect airport records with volume, delay, and route coverage metrics that fit a real Foundry dataset.',
  },
  routes: {
    eyebrow: 'Route Intelligence',
    title: 'Route Network Console',
    summary:
      'Explore route-level performance, traffic density, and airport pairs without the old demo-style clutter.',
  },
  connections: {
    eyebrow: 'Connections',
    title: 'Connections',
    summary: 'Reserved for future relationship exploration views.',
  },
  support: {
    eyebrow: 'Support',
    title: 'Support',
    summary: 'Reserved for future operational support workflows.',
  },
}
