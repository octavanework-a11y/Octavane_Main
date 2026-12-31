import { projects, projectsById } from '../data/projects.js';
import { pauseScroll, resumeScroll } from './motion.js';

export function initCaseDrawer() {
  const drawer = document.getElementById('case-drawer');
  if (!drawer || typeof drawer.showModal !== 'function') return;

  const metaEl = document.getElementById('drawer-meta');
  const imageEl = document.getElementById('drawer-image');
  const titleEl = document.getElementById('drawer-title');
  const briefEl = document.getElementById('drawer-brief');
  const archEl = document.getElementById('drawer-craft-arch');
  const typeEl = document.getElementById('drawer-craft-type');
  const interactionEl = document.getElementById('drawer-craft-interaction');
  const deliveryEl = document.getElementById('drawer-craft-delivery');
  const highlightsEl = document.getElementById('drawer-highlights');
  const visitEl = document.getElementById('drawer-visit');
  const domainEl = document.getElementById('drawer-domain');
  const closeBtn = document.getElementById('drawer-close');
  const prevBtn = document.getElementById('drawer-prev');
  const nextBtn = document.getElementById('drawer-next');

  let currentId = null;
  let lastTrigger = null;

  const populate = (project) => {
    currentId = project.id;
    metaEl.textContent = `${project.index} / ${project.sector} · ${project.status}`;
    imageEl.src = project.image;
    imageEl.alt = project.alt;
    titleEl.textContent = project.name;
    briefEl.textContent = project.brief;
    archEl.textContent = project.craft.architecture;
    typeEl.textContent = project.craft.typography;
    interactionEl.textContent = project.craft.interaction;
    deliveryEl.textContent = project.craft.delivery;
    domainEl.textContent = project.domain;
    visitEl.href = project.url;
    visitEl.setAttribute('aria-label', `Visit ${project.name} live website`);

    highlightsEl.textContent = '';
    for (const item of project.highlights) {
      const li = document.createElement('li');
      li.textContent = item;
      highlightsEl.append(li);
    }

    const currentIdx = projects.findIndex((p) => p.id === project.id);
    const prevProject = projects[(currentIdx - 1 + projects.length) % projects.length];
    const nextProject = projects[(currentIdx + 1) % projects.length];
    prevBtn?.setAttribute('aria-label', `Previous project: ${prevProject.name}`);
    nextBtn?.setAttribute('aria-label', `Next project: ${nextProject.name}`);

    drawer.scrollTop = 0;
  };

  const cycleProject = (delta) => {
    if (!currentId) return;
    const idx = projects.findIndex((p) => p.id === currentId);
    if (idx === -1) return;
    const next = projects[(idx + delta + projects.length) % projects.length];
    populate(next);
  };

  const openCase = (id, trigger) => {
    const project = projectsById.get(id);
    if (!project) return;

    lastTrigger = trigger || null;
    populate(project);

    if (!drawer.open) {
      drawer.showModal();
      pauseScroll();
    }
    closeBtn?.focus();
  };

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-case]');
    if (!trigger) return;
    event.preventDefault();
    openCase(trigger.dataset.openCase, trigger);
  });

  prevBtn?.addEventListener('click', () => cycleProject(-1));
  nextBtn?.addEventListener('click', () => cycleProject(1));
  closeBtn?.addEventListener('click', () => drawer.close());

  /* Keyboard cycling while drawer is open */
  drawer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      cycleProject(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      cycleProject(1);
    }
  });

  /* Fallback light dismiss for browsers without closedby="any" */
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) drawer.close();
  });

  drawer.addEventListener('close', () => {
    resumeScroll();
    if (lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus();
    }
    lastTrigger = null;
    currentId = null;
  });
}
