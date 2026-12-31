import { projects, projectsById } from '../data/projects.mjs';
import { GALLERY_ACTS, LINEAGE_DOORS, PLATE_NOTES } from '../data/gallery-chapters.mjs';
import { initGalleryCinema } from './camera-director.mjs';

const featuredProjects = projects.filter((p) => p.group === 'featured');
const archiveProjects = projects.filter((p) => p.group === 'additional');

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

/* DOM refs */
const header = document.getElementById('site-header');
const chapterRail = document.getElementById('chapter-rail');
const hudSections = Array.from(document.querySelectorAll('.act-hud[data-act]'));
const navLinks = Array.from(document.querySelectorAll('.site-nav a[data-go-act]'));
const chapterButtons = Array.from(document.querySelectorAll('.chapter-dot[data-go-act]'));
const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.getElementById('mobile-nav');

const plateCountEl = document.getElementById('hud-plate-count');
const plateStatusEl = document.getElementById('hud-plate-status');
const plateNameEl = document.getElementById('hud-plate-name');
const plateNoteEl = document.getElementById('hud-plate-note');
const plateOpenNotesBtn = document.getElementById('plate-open-notes');
const plateLiveLink = document.getElementById('plate-live-link');
const platePrevBtn = document.getElementById('plate-prev');
const plateNextBtn = document.getElementById('plate-next');
const noWebglGallery = document.getElementById('no-webgl-gallery');

const archivePillsEl = document.getElementById('archive-pills');
const archivePreviewImg = document.getElementById('archive-preview-img');
const archivePreviewIndex = document.getElementById('archive-preview-index');
const archivePreviewName = document.getElementById('archive-preview-name');
const archivePreviewDomain = document.getElementById('archive-preview-domain');
const archiveOpenBtn = document.getElementById('archive-open-btn');

const doorPillsEl = document.getElementById('door-pills');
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

let activeActId = 'gate';
let activePlateIdx = 0;
let activeArchiveIdx = 0;
let activeDoorIdx = 0;
let activeDialogId = 'odd';
let lastFocusedEl = null;
let director = null;

/* Build static fallback cards (only shown under html.no-webgl) */
if (noWebglGallery) {
  featuredProjects.forEach((proj) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'no-webgl-card';
    card.innerHTML = `<img src="${proj.image}" alt="${proj.alt}" loading="lazy"><span>${proj.name}</span>`;
    card.addEventListener('click', () => openProjectDialog(proj.id, card));
    noWebglGallery.appendChild(card);
  });
}

/* Build Act 2 archive pill buttons synced bidirectionally with 3D rolled scrolls */
const archivePillButtons = archiveProjects.slice(0, 4).map((proj, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'archive-pill' + (idx === 0 ? ' is-active' : '');
  btn.setAttribute('aria-pressed', String(idx === 0));
  btn.innerHTML = `
    <span class="archive-pill__num">${proj.index}</span>
    <span class="archive-pill__name">${proj.name.replace(' Broadband', '')}</span>
  `;
  btn.addEventListener('mouseenter', () => {
    syncArchivePreview(idx);
    director?.setHoveredArchive(idx);
  });
  btn.addEventListener('mouseleave', () => {
    director?.setHoveredArchive(-1);
  });
  btn.addEventListener('focus', () => {
    syncArchivePreview(idx);
    director?.setHoveredArchive(idx);
  });
  btn.addEventListener('click', () => {
    if (activeArchiveIdx === idx) openProjectDialog(proj.id, btn);
    else {
      syncArchivePreview(idx);
      director?.setHoveredArchive(idx);
    }
  });
  archivePillsEl?.appendChild(btn);
  return btn;
});

/* Build Act 3 sleek compact 6-door selector pills synced with 3D corridor doors */
const doorPillButtons = LINEAGE_DOORS.map((door, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.role = 'tab';
  btn.className = 'door-pill' + (idx === 0 ? ' is-open' : '');
  btn.setAttribute('aria-selected', String(idx === 0));
  btn.setAttribute('aria-controls', 'door-detail');
  btn.tabIndex = idx === 0 ? 0 : -1;
  btn.dataset.doorIndex = String(idx);
  btn.innerHTML = `<span class="door-pill__num">${door.num}</span><span>${door.shortLabel}</span>`;
  btn.addEventListener('click', () => {
    syncDoorUI(idx);
    if (director) director.focusDoor(idx);
  });
  btn.addEventListener('keydown', (e) => {
    let target = null;
    if (e.key === 'ArrowRight') target = (idx + 1) % LINEAGE_DOORS.length;
    else if (e.key === 'ArrowLeft') target = (idx - 1 + LINEAGE_DOORS.length) % LINEAGE_DOORS.length;
    if (target !== null) {
      e.preventDefault();
      doorPillButtons[target].focus();
      syncDoorUI(target);
      if (director) director.focusDoor(target);
    }
  });
  doorPillsEl?.appendChild(btn);
  return btn;
});

function setMobileNav(open) {
  if (!menuToggle || !mobileNav) return;
  menuToggle.setAttribute('aria-expanded', String(open));
  mobileNav.hidden = !open;
}

menuToggle?.addEventListener('click', () => {
  setMobileNav(menuToggle.getAttribute('aria-expanded') !== 'true');
});

function syncActUI(actId) {
  activeActId = actId;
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

function syncArchivePreview(idx) {
  const safe = Math.max(0, Math.min(archiveProjects.length - 1, idx));
  activeArchiveIdx = safe;
  const proj = archiveProjects[safe];
  if (!proj) return;

  archivePillButtons.forEach((btn, i) => {
    const active = i === safe;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  if (archivePreviewImg) archivePreviewImg.src = proj.image;
  if (archivePreviewIndex) archivePreviewIndex.textContent = `${proj.index} · ${proj.status}`;
  if (archivePreviewName) archivePreviewName.textContent = proj.name;
  if (archivePreviewDomain) archivePreviewDomain.textContent = proj.domain;
}

function syncDoorUI(idx) {
  const safe = Math.max(0, Math.min(LINEAGE_DOORS.length - 1, idx));
  activeDoorIdx = safe;
  const door = LINEAGE_DOORS[safe];
  doorPillButtons.forEach((btn, i) => {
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
    director?.scrollToAct(actId);
  });
});

platePrevBtn?.addEventListener('click', () => {
  const next = Math.max(0, activePlateIdx - 1);
  if (director) director.focusPlate(next);
  else syncPlateUI(next);
});

plateNextBtn?.addEventListener('click', () => {
  const next = Math.min(featuredProjects.length - 1, activePlateIdx + 1);
  if (director) director.focusPlate(next);
  else syncPlateUI(next);
});

plateOpenNotesBtn?.addEventListener('click', () => {
  const proj = featuredProjects[activePlateIdx];
  if (proj) openProjectDialog(proj.id, plateOpenNotesBtn);
});

archiveOpenBtn?.addEventListener('click', () => {
  const proj = archiveProjects[activeArchiveIdx];
  if (proj) openProjectDialog(proj.id, archiveOpenBtn);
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
  const idx = GALLERY_ACTS.findIndex((a) => a.id === activeActId);
  if (e.key === 'PageDown' && idx >= 0 && idx < GALLERY_ACTS.length - 1) {
    e.preventDefault();
    director?.scrollToAct(GALLERY_ACTS[idx + 1].id);
  } else if (e.key === 'PageUp' && idx > 0) {
    e.preventDefault();
    director?.scrollToAct(GALLERY_ACTS[idx - 1].id);
  }
});

/* Initialize UI defaults and boot cohesive PBR 3D Gallery Director */
syncActUI('gate');
syncPlateUI(0);
syncArchivePreview(0);
syncDoorUI(0);

initGalleryCinema({
  projects,
  callbacks: {
    onActChange(actId) {
      syncActUI(actId);
    },
    onPlateChange(idx) {
      syncPlateUI(idx);
    },
    onArchiveHover(_proj, idx) {
      if (idx >= 0) syncArchivePreview(idx);
    },
    onDoorSelect(idx) {
      syncDoorUI(idx);
    },
    onProjectSelect(projectId) {
      openProjectDialog(projectId);
    }
  }
}).then((instance) => {
  director = instance;
}).catch((err) => {
  console.error('Failed to initialize 3D gallery:', err);
  document.documentElement.classList.add('no-webgl');
});
