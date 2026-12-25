/**
 * Every replaceable photograph on the public site. Add a slot here, render it with
 * <SiteImage slot="…" />, and it appears in the Website Appearance Manager.
 */
export const SLOTS = {
  'home.hero.main': { page: 'Homepage', label: 'Hero, centre window', src: '/images/bishop.png', alt: 'The Bishop of Oke-Osun in cope and mitre, holding his crozier' },
  'home.hero.left': { page: 'Homepage', label: 'Hero, left window', src: '/images/hero1.png', alt: "Cathedral of St Paul, Gbongan" },
  'home.hero.right': { page: 'Homepage', label: 'Hero, right window', src: '/images/hero5.png', alt: 'Members of the congregation at worship' },
  'home.bishop': { page: 'Homepage', label: "Bishop's welcome", src: '/images/hero2.png', alt: 'The Bishop of Oke-Osun and his wife' },
  'home.mosaic.wide': { page: 'Homepage', label: 'Diocesan life, wide photo', src: '/images/hero3.png', alt: 'The Bishop with clergy and legal officers of the Diocese' },
  'home.mosaic.tall': { page: 'Homepage', label: 'Diocesan life, tall photo', src: '/images/hero5.png', alt: 'Women of the Diocese seated in church' },
  'home.mosaic.small': { page: 'Homepage', label: 'Diocesan life, small photo', src: '/images/hero1.png', alt: 'The cathedral seen from the road' },
  'home.mosaic.portrait': { page: 'Homepage', label: 'Diocesan life, arched portrait', src: '/images/bishop.png', alt: 'The Bishop in cope and mitre' },
  'home.mosaic.couple': { page: 'Homepage', label: 'Diocesan life, lower left', src: '/images/hero2.png', alt: 'The Bishop and his wife' },
  'about.header': { page: 'About', label: 'Page header', src: '/images/hero1.png', alt: "Cathedral of St Paul, Gbongan" },
  'about.story': { page: 'About', label: 'History photo', src: '/images/hero3.png', alt: 'The Bishop with clergy and officers of the Diocese' },
  'bishop.header': { page: 'Bishop', label: 'Portrait', src: '/images/bishop.png', alt: 'The Rt. Rev. Oluwagbemiro Ayodele Fabuluje' },
  'bishop.couple': { page: 'Bishop', label: 'Bishop and wife', src: '/images/hero2.png', alt: 'The Bishop and Lady Evangelist Lydia Fabuluje' },
  'ministries.header': { page: 'Ministries', label: 'Page header', src: '/images/hero5.png', alt: 'Women of the Diocese at worship' },
} as const;

export type SlotId = keyof typeof SLOTS;
