/**
 * Chapter definitions, camera progression bands, 6 lineage doors,
 * and concise curator dialogue for Octavane's Cohesive PBR 3D Gallery
 * transitioning seamlessly into the approved Master Room & Blank Canvas photos.
 * Zero em-dashes anywhere in copy.
 */

export const GALLERY_ACTS = [
  {
    id: 'gate',
    index: 0,
    num: '00',
    label: 'Entrance',
    start: 0.0,
    end: 0.14,
    anchor: 0.0,
    painterLine: 'Welcome! What would you like?'
  },
  {
    id: 'gallery',
    index: 1,
    num: '01',
    label: 'Gallery',
    start: 0.14,
    end: 0.45,
    anchor: 0.205,
    painterLine: 'Six canvases in full color on walnut easel stands. Click any frame to inspect.'
  },
  {
    id: 'archive',
    index: 2,
    num: '02',
    label: 'Archive',
    start: 0.45,
    end: 0.59,
    anchor: 0.52,
    painterLine: 'Four client builds rolled neatly on the oak table. Tap any scroll to unroll.'
  },
  {
    id: 'doors',
    index: 3,
    num: '03',
    label: 'Doors',
    start: 0.58,
    end: 0.77,
    anchor: 0.605,
    painterLine: 'Same family, six rooms. Open any door to see who wears which hat.'
  },
  {
    id: 'master',
    index: 4,
    num: '04',
    label: 'Master',
    start: 0.77,
    end: 0.885,
    anchor: 0.825,
    painterLine: 'Two engineers at the drafting table. Zero account layers.'
  },
  {
    id: 'contact',
    index: 5,
    num: '05',
    label: 'Canvas',
    start: 0.885,
    end: 1.0,
    anchor: 0.96,
    painterLine: 'Canvas stretched and primed. Want me to paint something for you?'
  }
];

export const PLATE_NOTES = {
  odd: 'Swiss display type pressed right against warm cold-brew glass.',
  katori: 'Deep burgundy hospitality study with a live table-ordering preview.',
  luxe: 'Quiet architectural pacing where rooms and daylight do the talking.',
  vyu: 'Straightforward industrial craft built around copper winding wire.',
  mira: 'Warm travel journal framing built for stories that breathe.',
  everyday: 'My cousin Tinkerer helped wire up this everyday workspace app.'
};

export const ARCHIVE_NOTES = {
  linkway: 'Local fibre plans and coverage routes rolled neatly for quick lookup.',
  prathamesh: 'Service-led broadband site uniting plans, contact routes, and renewals.',
  wc: 'WeConnect broadband site built for fast plan browsing and support.',
  faiz: 'Calm dental clinic site with clear practitioner details and bookings.'
};

export const LINEAGE_DOORS = [
  {
    id: 'painter',
    num: '01',
    persona: 'painter',
    shortLabel: 'Painter',
    character: 'The Painter',
    hat: 'French Beret',
    props: 'Brush & Palette',
    service: 'Custom Brand & Editorial Websites',
    summary: 'Distinctive websites for businesses, brands, and creators designed to hold attention without page-builder weight. Built with semantic HTML, disciplined grids, and typography tuned for every screen.',
    bullets: [
      'Brand, showcase, and portfolio websites with crisp pacing',
      'Faithful type hierarchy, optical spacing, and restrained motion',
      'Static-first delivery ready for clean handover'
    ]
  },
  {
    id: 'draftsman',
    num: '02',
    persona: 'draftsman',
    shortLabel: 'Draftsman',
    character: 'The Twin Draftsman',
    hat: 'Draftsman Visor',
    props: 'Compass & T-Square',
    service: 'White-Label & Overflow Studio Engineering',
    summary: 'Quiet frontend engineering for branding, packaging, and creative studios that need dependable build partners behind client launches. Every pixel stays honest to your grid.',
    bullets: [
      'Figma-to-production code without loosening the visual system',
      'Responsive QA across desktop, tablet, and mobile breakpoints',
      'Direct peer-to-peer collaboration with zero account layers'
    ]
  },
  {
    id: 'tinkerer',
    num: '03',
    persona: 'tinkerer',
    shortLabel: 'Tinkerer',
    character: 'The Cousin Tinkerer',
    hat: 'Watchmaker Loupe',
    props: 'Interlocking Gears',
    service: 'Web Apps & Digital Products',
    summary: 'Dashboards, client portals, and focused interactive products shaped around how teams actually work. Clean state flows, clear controls, and fast loading interfaces.',
    bullets: [
      'Focused web applications and account-entry interfaces',
      'Interactive calculators, dashboards, and stateful tools',
      'Maintainable component structures another engineer can extend'
    ]
  },
  {
    id: 'alchemist',
    num: '04',
    persona: 'alchemist',
    shortLabel: 'Automator',
    character: 'The Sibling Automator',
    hat: 'Antenna Cap',
    props: 'Orbiting Node Cluster',
    service: 'AI & Workflow Automation',
    summary: 'Practical intelligent assistants, structured knowledge search, and enquiry workflows that cut repetitive manual steps without adding another complicated dashboard.',
    bullets: [
      'Useful website assistants and document search experiences',
      'Automated enquiry routing and notification pipelines',
      'Reliable integrations connecting everyday studio tools'
    ]
  },
  {
    id: 'maitre',
    num: '05',
    persona: 'maitre',
    shortLabel: 'Maître d’',
    character: 'The Family Maître d’',
    hat: 'Chef’s Toque',
    props: 'Service Cloche & Menu',
    service: 'Digital Menus & Ordering',
    summary: 'Phone-first QR menus, visual catalogues, and lightweight ordering flows built for food, hospitality, and retail businesses that care about warmth and speed.',
    bullets: [
      'Structured interactive menus built for effortless phone browsing',
      'Demo bags, table-ordering previews, and product catalogues',
      'Direct enquiry or ordering paths with zero visual clutter'
    ]
  },
  {
    id: 'pressman',
    num: '06',
    persona: 'pressman',
    shortLabel: 'Pressman',
    character: 'The Uncle Pressman',
    hat: 'Flat Press Cap',
    props: 'Magnifier & Proof Scroll',
    service: 'Site Care & Performance',
    summary: 'Launch is only the first press run. We keep shipped sites fast, current, and tidy as your business evolves, tightening layouts, speed, and accessibility over time.',
    bullets: [
      'Ongoing copy, visual, and structural updates',
      'Performance tuning, image hygiene, and mobile polish',
      'Thoughtful incremental enhancements without full rebuilds'
    ]
  }
];
