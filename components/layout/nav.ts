export interface NavItem { label: string; href: string; note?: string }
export interface NavGroup { label: string; items: NavItem[] }

export const NAV: NavGroup[] = [
  {
    label: 'The Diocese',
    items: [
      { label: 'About', href: '/about', note: 'Vision, mission and story' },
      { label: 'The Bishop', href: '/about/bishop', note: 'Biography and welcome' },
      { label: 'Clergy', href: '/clergy', note: 'Directory' },
      { label: 'Archdeaconries', href: '/archdeaconries', note: 'Find yours' },
      { label: 'Institutions', href: '/institutions', note: 'Schools and health' },
      { label: 'Other dioceses', href: '/dioceses' },
    ],
  },
  {
    label: 'Church life',
    items: [
      { label: 'Ministries', href: '/ministries' },
      { label: 'Groups', href: '/groups' },
      { label: "Women's Organization", href: '/groups/womens-organization' },
      { label: 'Youth Fellowship (AYF)', href: '/groups/ayf' },
      { label: 'Prayer', href: '/prayer', note: 'Send a request' },
    ],
  },
  {
    label: 'News and events',
    items: [
      { label: 'News', href: '/news' },
      { label: 'Events', href: '/events' },
      { label: 'Programmes and registration', href: '/events#programmes' },
    ],
  },
  {
    label: 'Media',
    items: [
      { label: 'Sermons', href: '/sermons' },
      { label: 'Gallery', href: '/gallery' },
      { label: 'Resources', href: '/resources' },
    ],
  },
];
