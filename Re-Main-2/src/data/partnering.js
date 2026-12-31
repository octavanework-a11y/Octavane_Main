export const PARTNERING_MODES = [
  {
    id: 'white-label',
    label: 'White-label build',
    index: '01',
    topic: 'Studio partnership',
    cta: 'Start a white-label enquiry',
    posture: 'Behind your studio name',
    summary:
      'Built for branding, packaging, and creative studios that own the client relationship and creative direction. We engineer the frontend quietly in the background, matching spacing, typography, and restraint down to the pixel.',
    stages: [
      {
        num: '01',
        title: 'Design audit',
        desc: 'Review Figma frames, grids, type scales, assets, and interaction notes before writing code.'
      },
      {
        num: '02',
        title: 'Architecture & motion',
        desc: 'Build semantic markup, clean CSS tokens, and restrained compositor-friendly motion.'
      },
      {
        num: '03',
        title: 'Responsive & a11y QA',
        desc: 'Verify breakpoints, keyboard flows, contrast, focus states, and reduced-motion behavior.'
      },
      {
        num: '04',
        title: 'Clean handover',
        desc: 'Deliver readable repository code, deployment config, and documentation ready for launch.'
      }
    ],
    deliverables: [
      'Faithful Figma-to-code implementation with zero page-builder bloat',
      'Async-first written updates formatted cleanly for design reviews',
      'Production-ready static or modular build delivered under your banner'
    ]
  },
  {
    id: 'overflow',
    label: 'Overflow sprint',
    index: '02',
    topic: 'Studio partnership',
    cta: 'Discuss an overflow sprint',
    posture: 'Embedded during launch peaks',
    summary:
      'Focused frontend engineering capacity when your internal team is stretched between brand launches, campaign microsites, or pitch deadlines. Step in cleanly, follow your conventions, and ship without slowing design review.',
    stages: [
      {
        num: '01',
        title: 'Scope lock',
        desc: 'Align on page count, component boundaries, reference motion, and exact review checkpoints.'
      },
      {
        num: '02',
        title: 'Rapid build loop',
        desc: 'Ship live staging links early so designers inspect real type rendering and spacing in browser.'
      },
      {
        num: '03',
        title: 'Optical polish',
        desc: 'Tighten line-wraps, hairline rules, scroll pacing, and mobile tap targets side by side.'
      },
      {
        num: '04',
        title: 'Zero-friction exit',
        desc: 'Merge clean PRs or hand over a self-contained build with no lock-in or bloated tooling.'
      }
    ],
    deliverables: [
      'Campaign microsites, launch pages, and modular UI sections',
      'Live browser preview links throughout active development',
      'Clean code styled to match your existing repository conventions'
    ]
  },
  {
    id: 'direct',
    label: 'Direct build',
    index: '03',
    topic: 'Custom website',
    cta: 'Start a direct build enquiry',
    posture: 'Direct with both founders',
    summary:
      'For founders and independent businesses commissioning a custom website or focused web application directly. You collaborate with Naman Jain and Soham Pandit from initial layout direction through final deployment.',
    stages: [
      {
        num: '01',
        title: 'Structure & direction',
        desc: 'Clarify positioning, honest content hierarchy, and the lightest architecture the project needs.'
      },
      {
        num: '02',
        title: 'Visual system & build',
        desc: 'Craft responsive typography, grid rhythm, and purposeful interactions directly in code.'
      },
      {
        num: '03',
        title: 'Content & device QA',
        desc: 'Check real copy, imagery, forms, accessibility, and mobile performance across viewports.'
      },
      {
        num: '04',
        title: 'Launch & steady care',
        desc: 'Deploy to fast static hosting with clean headers and optional ongoing improvements.'
      }
    ],
    deliverables: [
      'Custom brand, portfolio, or editorial marketing website',
      'Focused web applications, interactive menus, and product fronts',
      'Direct communication with the two engineers writing the code'
    ]
  }
];
