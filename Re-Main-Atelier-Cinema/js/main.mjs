import { projects, projectsById } from '../data/projects.mjs';
import { GALLERY_ACTS, LINEAGE_DOORS, PLATE_NOTES } from '../data/gallery-chapters.mjs';
import { initCinemaEngine } from './cinema-engine.mjs';

const featuredProjects = projects.filter((p) => p.group === 'featured');
const archiveProjects = projects.filter((p) => p.group === 'additional');

/* Minimal editorial SVG emblems for each studio doorway niche (monochrome ink + burnt orange) */
const DOOR_EMBLEMS = {
  painter: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M18 35c0-10 11-16 22-16s22 6 22 16c0 4-6 6-22 6s-22-2-22-6Z"/>
    <path d="M40 19v-5"/>
    <path d="M24 62l22-22"/>
    <path d="M46 40l9-9" stroke="#C84308" stroke-width="4"/>
    <circle cx="54" cy="54" r="10"/>
    <circle cx="51" cy="51" r="2" fill="#C84308" stroke="none"/>
  </svg>`,
  draftsman: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="40" cy="18" r="5"/>
    <path d="M37 22L20 62M43 22l17 40"/>
    <path d="M24 44a18 18 0 0 0 32 0" stroke="#C84308" stroke-width="2.4"/>
    <path d="M16 62h48"/>
  </svg>`,
  tinkerer: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="34" cy="40" r="14"/>
    <circle cx="34" cy="40" r="5"/>
    <path d="M34 21v5M34 54v5M15 40h5M48 40h5M21 27l4 4M43 49l4 4M47 27l-4 4M25 49l-4 4"/>
    <circle cx="56" cy="28" r="8" stroke="#C84308" stroke-width="2.2"/>
    <circle cx="56" cy="28" r="2.5" fill="#C84308" stroke="none"/>
  </svg>`,
  alchemist: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="40" cy="40" r="6" fill="currentColor"/>
    <circle cx="20" cy="24" r="5"/>
    <circle cx="60" cy="24" r="5" stroke="#C84308" stroke-width="2.4"/>
    <circle cx="24" cy="58" r="5"/>
    <circle cx="58" cy="56" r="5"/>
    <path d="M35 36L24 28M45 36l11-8M36 45l-9 9M45 45l9 8"/>
  </svg>`,
  maitre: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M16 54h48"/>
    <path d="M22 54a18 18 0 0 1 36 0"/>
    <circle cx="40" cy="31" r="4" fill="#C84308" stroke="none"/>
    <path d="M24 62h32"/>
  </svg>`,
  pressman: `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="20" y="18" width="28" height="38" rx="2"/>
    <path d="M27 28h14M27 36h10M27 44h14"/>
    <circle cx="50" cy="48" r="10" fill="#F4EFE7"/>
    <path d="M57 55l8 8" stroke="#C84308" stroke-width="3"/>
  </svg>`
};

/* Copyright year >= 2027 */
const footerYear = document.getElementById('footer-year');
if (footerYear) footerYear.textContent = String(Math.max(2027, new Date().getFullYear()));

/* Scroll progress fallback when CSS scroll-driven animation-timeline is unavailable */
if (!CSS.supports('animation-timeline', 'scroll()')) {
  const bar = document.getElementById('scroll-progress');
  if (bar) {
    const syncBar = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / scrollable))})`;
    };
    window.addEventListener('scroll', syncBar, { passive: true });
    syncBar();
  }
}

/* Build Act 1: 6 3D Perspective Framed Full-Color Canvases */
const framesViewport = document.getElementById('frames-viewport');
const frameEls = featuredProjects.map((proj, idx) => {
  const fig = document.createElement('figure');
  fig.className = 'museum-frame';
  fig.dataset.plateIndex = String(idx);
  fig.setAttribute('role', 'group');
  fig.setAttribute('aria-roledescription', 'slide');
  fig.setAttribute('aria-label', `${idx + 1} of 6: ${proj.name}`);
  fig.innerHTML = `
    <div class="museum-frame__mat">
      <div class="museum-frame__aperture">
        <img src="${proj.image}" alt="${proj.alt}" width="1707" height="960" ${idx === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
      </div>
    </div>
    <figcaption class="museum-frame__label">Plate ${proj.index} · ${proj.status}</figcaption>
  `;
  fig.addEventListener('click', () => {
    if (idx === activePlateIdx) {
      openProjectDialog(proj.id, fig);
    } else if (cinema) {
      cinema.focusPlate(idx);
    } else {
      syncPlateUI(idx);
    }
  });
  framesViewport?.appendChild(fig);
  return fig;
});

/* Build Act 2: 4 Tactile Rolled Canvas Scrolls */
const archiveRollsEl = document.getElementById('archive-rolls');
archiveProjects.forEach((proj) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'roll-card';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-controls', 'project-dialog');
  btn.setAttribute('aria-label', `Inspect ${proj.name}`);
  btn.innerHTML = `
    <span class="roll-peek">
      <span class="roll-peek__inner">
        <img src="${proj.image}" alt="" width="1707" height="960" loading="lazy">
      </span>
    </span>
    <span class="roll-tube" aria-hidden="true">
      <span class="roll-ribbon"></span>
    </span>
    <span class="roll-tag">
      <span class="roll-tag__num">${proj.index}</span>
      <span class="roll-tag__name">${proj.name.replace(' Broadband', '')}</span>
      <span class="roll-tag__domain">${proj.domain}</span>
    </span>
  `;
  btn.addEventListener('click', () => openProjectDialog(proj.id, btn));
  archiveRollsEl?.appendChild(btn);
});

/* Build Act 3: 6 Real 3D-Hinged Architectural Studio Doors */
const doorRowEl = document.getElementById('door-row');
const doorButtons = LINEAGE_DOORS.map((door, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.role = 'tab';
  btn.className = 'studio-door' + (idx === 0 ? ' is-open' : '');
  btn.setAttribute('aria-selected', String(idx === 0));
  btn.setAttribute('aria-controls', 'door-detail');
  btn.tabIndex = idx === 0 ? 0 : -1;
  btn.dataset.doorIndex = String(idx);
  btn.innerHTML = `
    <span class="door-transom">
      <span class="door-transom__num">${door.num}</span>
      <span>${door.shortLabel}</span>
    </span>
    <span class="door-frame">
      <span class="door-niche" aria-hidden="true">
        ${DOOR_EMBLEMS[door.id] || ''}
        <span class="door-niche__caption">${door.hat}</span>
      </span>
      <span class="door-leaf" aria-hidden="true">
        <span class="door-leaf__panel door-leaf__panel--top"></span>
        <span class="door-leaf__panel"></span>
        <span class="door-leaf__knob"></span>
      </span>
    </span>
    <span class="door-caption">${door.character}</span>
  `;
  btn.addEventListener('click', () => syncDoorUI(idx));
  btn.addEventListener('keydown', (e) => {
    let target = null;
    if (e.key === 'ArrowRight') target = (idx + 1) % LINEAGE_DOORS.length;
    else if (e.key === 'ArrowLeft') target = (idx - 1 + LINEAGE_DOORS.length) % LINEAGE_DOORS.length;
    if (target !== null) {
      e.preventDefault();
      doorButtons[target].focus();
      syncDoorUI(target);
    }
  });
  doorRowEl?.appendChild(btn);
  return btn;
});

/* DOM refs */
const header = document.getElementById('site-header');
const chapterRail = document.getElementById('chapter-rail');
const hudSections = Array.from(document.querySelectorAll('.act-hud[data-act]'));
const navLinks = Array.from(document.querySelectorAll('.site-nav a[data-go-act]'));
const chapterButtons = Array.from(document.querySelectorAll('.chapter-dot[data-go-act]'));
const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.getElementById('mobile-nav');
const welcomeFigure = document.getElementById('welcome-figure');

const plateCountEl = document.getElementById('hud-plate-count');
const plateStatusEl = document.getElementById('hud-plate-status');
const plateNameEl = document.getElementById('hud-plate-name');
const plateNoteEl = document.getElementById('hud-plate-note');
const plateOpenNotesBtn = document.getElementById('plate-open-notes');
const plateLiveLink = document.getElementById('plate-live-link');
const platePrevBtn = document.getElementById('plate-prev');
const plateNextBtn = document.getElementById('plate-next');

const doorBadge = document.getElementById('door-badge');
const doorService = document.getElementById('door-service');
const doorSummary = document.getElementById('door-summary');
const doorBullets = document.getElementById('door-bullets');

const dialog = document.getElementById('project-dialog');
const dialogClose = document.getElementById('dialog-close');
const dialogIndex = document.getElementById('dialog-index');
const dialogSector = document.getElementById('dialog-sector');
const dialogStatus = document.getElementById('dialog-status');
const dialogTitle = document.getElementById('dialog-title');
const dialogImage = document.getElementById('dialog-image');
const dialogBrief = document.getElementById('dialog-brief');
const dialogHighlights = document.getElementById('dialog-highlights');
const dialogLiveLink = document.getElementById('dialog-live-link');
const dialogPrev = document.getElementById('dialog-prev');
const dialogNext = document.getElementById('dialog-next');

let activePlateIdx = 0;
let activeDialogId = 'odd';
let lastFocusedEl = null;
let cinema = null;

function setMobileNav(open) {
  if (!menuToggle || !mobileNav) return;
  menuToggle.setAttribute('aria-expanded', String(open));
  mobileNav.hidden = !open;
}

menuToggle?.addEventListener('click', () => {
  setMobileNav(menuToggle.getAttribute('aria-expanded') !== 'true');
});

/* Playful gentle click-wave on the porcelain painter figurine */
welcomeFigure?.addEventListener('click', () => {
  welcomeFigure.classList.remove('is-waving');
  void welcomeFigure.offsetWidth;
  welcomeFigure.classList.add('is-waving');
});

function syncActUI(actId) {
  const isDark = actId === 'contact';
  document.documentElement.classList.toggle('is-dark', isDark);
  header?.classList.toggle('is-dark', isDark);
  chapterRail?.classList.toggle('is-dark', isDark);

  hudSections.forEach((sec) => {
    sec.classList.toggle('is-active', sec.dataset.act === actId);
  });
  navLinks.forEach((a) => {
    a.classList.toggle('is-current', a.dataset.goAct === actId);
  });
  chapterButtons.forEach((btn) => {
    if (btn.dataset.goAct === actId) btn.setAttribute('aria-current', 'step');
    else btn.removeAttribute('aria-current');
  });
}

function syncPlateUI(idx) {
  activePlateIdx = Math.max(0, Math.min(featuredProjects.length - 1, idx));
  const proj = featuredProjects[activePlateIdx];
  if (!proj) return;

  frameEls.forEach((el, i) => {
    const diff = i - activePlateIdx;
    let pos = 'hidden';
    if (diff === 0) pos = 'center';
    else if (diff === -1) pos = 'left-1';
    else if (diff === 1) pos = 'right-1';
    else if (diff === -2) pos = 'left-2';
    else if (diff === 2) pos = 'right-2';
    el.dataset.pos = pos;
  });

  if (plateCountEl) plateCountEl.textContent = `Plate ${proj.index} / 06`;
  if (plateStatusEl) plateStatusEl.textContent = proj.status;
  if (plateNameEl) plateNameEl.textContent = proj.name;
  if (plateNoteEl) plateNoteEl.textContent = `\u201c${PLATE_NOTES[proj.id] || proj.summary}\u201d`;
  if (plateLiveLink) {
    plateLiveLink.href = proj.url;
    plateLiveLink.setAttribute('aria-label', `Visit ${proj.name} live site`);
  }
  if (platePrevBtn) platePrevBtn.disabled = activePlateIdx === 0;
  if (plateNextBtn) plateNextBtn.disabled = activePlateIdx === featuredProjects.length - 1;
}

function syncDoorUI(idx) {
  const safe = Math.max(0, Math.min(LINEAGE_DOORS.length - 1, idx));
  const door = LINEAGE_DOORS[safe];
  doorButtons.forEach((btn, i) => {
    const open = i === safe;
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-selected', String(open));
    btn.tabIndex = open ? 0 : -1;
  });
  if (doorBadge) doorBadge.textContent = `${door.num} · ${door.character} · ${door.hat}`;
  if (doorService) doorService.textContent = door.service;
  if (doorSummary) doorSummary.textContent = door.summary;
  if (doorBullets) {
    doorBullets.replaceChildren(
      ...door.bullets.map((line) => {
        const li = document.createElement('li');
        li.textContent = line;
        return li;
      })
    );
  }
}

function populateDialog(projectId) {
  const proj = projectsById.get(projectId);
  if (!proj || !dialog) return;
  activeDialogId = proj.id;
  if (dialogIndex) dialogIndex.textContent = proj.index;
  if (dialogSector) dialogSector.textContent = proj.sector;
  if (dialogStatus) dialogStatus.textContent = proj.status;
  if (dialogTitle) dialogTitle.textContent = proj.name;
  if (dialogImage) {
    dialogImage.src = proj.image;
    dialogImage.alt = proj.alt;
  }
  if (dialogBrief) dialogBrief.textContent = proj.brief;
  if (dialogHighlights) {
    dialogHighlights.replaceChildren(
      ...proj.highlights.map((h) => {
        const li = document.createElement('li');
        li.textContent = h;
        return li;
      })
    );
  }
  if (dialogLiveLink) dialogLiveLink.href = proj.url;
}

function openProjectDialog(projectId, trigger = null) {
  if (!dialog) return;
  lastFocusedEl = trigger || document.activeElement;
  populateDialog(projectId);
  if (!dialog.open) dialog.showModal();
}

/* Light-dismiss fallback for browsers without native closedby="any" */
dialog?.addEventListener('click', (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  if (!inside) dialog.close();
});

dialog?.addEventListener('close', () => {
  lastFocusedEl?.focus?.({ preventScroll: true });
});

dialogClose?.addEventListener('click', () => dialog?.close());

dialogPrev?.addEventListener('click', () => {
  const idx = projects.findIndex((p) => p.id === activeDialogId);
  populateDialog(projects[(idx - 1 + projects.length) % projects.length].id);
});

dialogNext?.addEventListener('click', () => {
  const idx = projects.findIndex((p) => p.id === activeDialogId);
  populateDialog(projects[(idx + 1) % projects.length].id);
});

document.querySelectorAll('[data-go-act]').forEach((el) => {
  el.addEventListener('click', (e) => {
    const actId = el.getAttribute('data-go-act');
    if (!actId) return;
    e.preventDefault();
    setMobileNav(false);
    cinema?.scrollToAct(actId);
  });
});

platePrevBtn?.addEventListener('click', () => {
  const next = Math.max(0, activePlateIdx - 1);
  if (cinema) cinema.focusPlate(next);
  else syncPlateUI(next);
});

plateNextBtn?.addEventListener('click', () => {
  const next = Math.min(featuredProjects.length - 1, activePlateIdx + 1);
  if (cinema) cinema.focusPlate(next);
  else syncPlateUI(next);
});

plateOpenNotesBtn?.addEventListener('click', () => {
  const proj = featuredProjects[activePlateIdx];
  if (proj) openProjectDialog(proj.id, plateOpenNotesBtn);
});

/* Copy email address with safe fallback */
const copyBtn = document.getElementById('copy-email');
const copyStatus = document.getElementById('copy-status');
copyBtn?.addEventListener('click', async () => {
  const email = copyBtn.dataset.email || 'octavane.work@gmail.com';
  try {
    await navigator.clipboard.writeText(email);
    if (copyStatus) copyStatus.textContent = 'Copied';
  } catch {
    const ta = document.createElement('textarea');
    ta.value = email;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    if (copyStatus) copyStatus.textContent = 'Copied';
  }
  window.setTimeout(() => {
    if (copyStatus) copyStatus.textContent = '';
  }, 2400);
});

/* Validated enquiry form */
const form = document.getElementById('enquiry-form');
const formStatus = document.getElementById('form-status');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const email = String(data.get('email') || '').trim();
  const message = String(data.get('message') || '').trim();
  const topic = String(data.get('topic') || 'Studio partnership');

  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
    if (formStatus) formStatus.textContent = 'Please add your name, a valid email, and a short note.';
    return;
  }

  const recipient = form.dataset.recipient || 'octavane.work@gmail.com';
  const subject = encodeURIComponent(`[Octavane] ${topic} from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`);
  if (formStatus) formStatus.textContent = 'Opening email draft...';
  window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
});

/* Keyboard navigation outside inputs/dialogs */
window.addEventListener('keydown', (e) => {
  if (dialog?.open || e.target.closest('input, textarea, select')) return;
  const idx = GALLERY_ACTS.findIndex((a) => document.querySelector(`.act-hud[data-act="${a.id}"]`)?.classList.contains('is-active'));
  if (e.key === 'PageDown' && idx >= 0 && idx < GALLERY_ACTS.length - 1) {
    e.preventDefault();
    cinema?.scrollToAct(GALLERY_ACTS[idx + 1].id);
  } else if (e.key === 'PageUp' && idx > 0) {
    e.preventDefault();
    cinema?.scrollToAct(GALLERY_ACTS[idx - 1].id);
  }
});

/* Initialize UI defaults and boot 2.5D photographic dolly */
syncActUI('gate');
syncPlateUI(0);
syncDoorUI(0);

cinema = initCinemaEngine({
  callbacks: {
    onActChange(actId) {
      syncActUI(actId);
    },
    onPlateChange(idx) {
      syncPlateUI(idx);
    }
  }
});
