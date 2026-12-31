import { projects, projectsById } from '../data/projects.mjs';
import { GALLERY_ACTS, LINEAGE_DOORS, PLATE_NOTES } from '../data/gallery-chapters.mjs';
import { initGalleryCinema } from './camera-director.mjs';

const featuredProjects = projects.filter((p) => p.group === 'featured');

/* Keep copyright year honest (>= 2027) */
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

const doorPills = Array.from(document.querySelectorAll('.door-pill[data-door-index]'));
const doorBadge = document.getElementById('door-badge');
const doorService = document.getElementById('door-service');
const doorSummary = document.getElementById('door-summary');
const doorBullets = document.getElementById('door-bullets');

/* Project Dialog refs */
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
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  setMobileNav(!isOpen);
});

function syncActUI(actId) {
  const isDark = actId === 'contact';
  header?.classList.toggle('is-dark', isDark);
  chapterRail?.classList.toggle('is-dark', isDark);
  document.documentElement.style.background = isDark ? '#111110' : '#F7F6F2';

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

function syncDoorUI(idx) {
  const safe = Math.max(0, Math.min(LINEAGE_DOORS.length - 1, idx));
  const door = LINEAGE_DOORS[safe];
  doorPills.forEach((pill, i) => {
    const selected = i === safe;
    pill.classList.toggle('is-selected', selected);
    pill.setAttribute('aria-selected', String(selected));
    pill.tabIndex = selected ? 0 : -1;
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
  const next = (idx - 1 + projects.length) % projects.length;
  populateDialog(projects[next].id);
});

dialogNext?.addEventListener('click', () => {
  const idx = projects.findIndex((p) => p.id === activeDialogId);
  const next = (idx + 1) % projects.length;
  populateDialog(projects[next].id);
});

/* Wire Act jumps across header, mobile menu, gate buttons, master room, and bottom rail */
document.querySelectorAll('[data-go-act]').forEach((el) => {
  el.addEventListener('click', (e) => {
    const actId = el.getAttribute('data-go-act');
    if (!actId) return;
    e.preventDefault();
    setMobileNav(false);
    cinema?.scrollToAct(actId);
  });
});

/* Wire gallery plate buttons */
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

/* Archive chips & any direct modal triggers */
document.querySelectorAll('[data-open-project]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-open-project');
    if (id) openProjectDialog(id, btn);
  });
});

/* Lineage door tabs */
doorPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const idx = Number(pill.dataset.doorIndex || 0);
    if (cinema) cinema.openDoor(idx);
    else syncDoorUI(idx);
  });
  pill.addEventListener('keydown', (e) => {
    const idx = Number(pill.dataset.doorIndex || 0);
    let target = null;
    if (e.key === 'ArrowRight') target = (idx + 1) % LINEAGE_DOORS.length;
    else if (e.key === 'ArrowLeft') target = (idx - 1 + LINEAGE_DOORS.length) % LINEAGE_DOORS.length;
    if (target !== null) {
      e.preventDefault();
      doorPills[target].focus();
      if (cinema) cinema.openDoor(target);
      else syncDoorUI(target);
    }
  });
});

/* Topic pills inside Act 5 live-swap the painter's 3D hat */
document.querySelectorAll('input[name="topic"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    const persona = radio.dataset.persona;
    if (persona) cinema?.setPersona(persona, true);
  });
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

/* Accessible enquiry form validation + mailto draft */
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

/* Keyboard chapter navigation outside inputs/dialogs */
window.addEventListener('keydown', (e) => {
  if (dialog?.open) return;
  if (e.target.closest('input, textarea, select')) return;
  const idx = GALLERY_ACTS.findIndex((a) => document.querySelector(`.act-hud[data-act="${a.id}"]`)?.classList.contains('is-active'));
  if (e.key === 'PageDown' && idx >= 0 && idx < GALLERY_ACTS.length - 1) {
    e.preventDefault();
    cinema?.scrollToAct(GALLERY_ACTS[idx + 1].id);
  } else if (e.key === 'PageUp' && idx > 0) {
    e.preventDefault();
    cinema?.scrollToAct(GALLERY_ACTS[idx - 1].id);
  }
});

/* Initialize UI defaults immediately, then boot unified 3D gallery world */
syncActUI('gate');
syncPlateUI(0);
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
    onDoorChange(idx) {
      syncDoorUI(idx);
    },
    onOpenProject(projectId) {
      openProjectDialog(projectId);
    }
  }
}).then((controller) => {
  cinema = controller;
}).catch((err) => {
  console.error('Failed to initialize 3D gallery world:', err);
  document.documentElement.classList.add('no-webgl');
});
