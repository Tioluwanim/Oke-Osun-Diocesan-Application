export interface NavItem { label: string; href: string; note?: string }
export interface NavGroup { label: string; items: NavItem[] }

export const NAV: NavGroup[] = [
  {
    label: 'The Diocese',
    items: [
      { label: 'About the Diocese', href: '/about', note: 'Vision, mission, Cathedral and story' },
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
      { label: 'Watch live', href: '/live', note: 'Services and broadcasts' },
      { label: 'Sermons', href: '/sermons' },
      { label: 'Gallery', href: '/gallery' },
      { label: 'Resources', href: '/resources' },
    ],
  },
];

/** The desktop navbar: plain links, with a dropdown only where a section has several pages. */
export type BarItem = { label: string; href: string; items?: undefined } | { label: string; href?: undefined; items: NavItem[] };

export const BAR: BarItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', items: NAV[0]!.items },
  { label: 'Church life', items: NAV[1]!.items },
  { label: 'News', href: '/news' },
  { label: 'Events', href: '/events' },
  { label: 'Media', items: NAV[3]!.items },
  { label: 'Live', href: '/live' },
  { label: 'Contact', href: '/contact' },
];
