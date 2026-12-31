import { projectsById } from '../data/projects.mjs';
import { initAtelier3D } from './atelier-3d.mjs';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Start persistent 3D painter walkthrough */
const atelier3D = initAtelier3D();

/* Footer year (minimum 2027) */
const yearEl = document.getElementById('footer-year');
if (yearEl) {
  yearEl.textContent = String(Math.max(2027, new Date().getFullYear()));
}

/* Sticky header dark-band inversion over The Blank Canvas (#contact) */
function initHeaderTheme() {
  const header = document.getElementById('site-header');
  const contactBand = document.getElementById('contact');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (!header || !contactBand) return;

  let rafId = 0;

  const syncTheme = () => {
    rafId = 0;
    const headerBottom = header.getBoundingClientRect().bottom || header.offsetHeight || 64;
    const contactTop = contactBand.getBoundingClientRect().top;
    const isDark = contactTop <= headerBottom + 1;

    header.classList.toggle('is-dark', isDark);
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#111110' : '#F7F6F2');
    }
  };

  const scheduleSync = () => {
    if (!rafId) rafId = window.requestAnimationFrame(syncTheme);
  };

  syncTheme();
  window.addEventListener('scroll', scheduleSync, { passive: true });
  window.addEventListener('resize', scheduleSync, { passive: true });
}

/* Progressive scroll reveals (reduced-motion safe) */
function initReveals() {
  const targets = Array.from(document.querySelectorAll('[data-reveal]'));
  if (!targets.length) return;

  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const reveal = (el) => el.classList.add('is-visible');

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -28px 0px' }
  );

  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      reveal(el);
    } else {
      observer.observe(el);
    }
  }
}

/* Accessible mobile navigation drawer */
function initMobileNav() {
  const toggle = document.querySelector('.menu-toggle');
  const toggleLabel = toggle?.querySelector('.menu-toggle__label');
  const drawer = document.getElementById('mobile-nav');
  if (!toggle || !drawer) return;

  const setOpen = (isOpen, restoreFocus = false) => {
    toggle.setAttribute('aria-expanded', String(isOpen));
    if (toggleLabel) toggleLabel.textContent = isOpen ? 'Close' : 'Menu';
    drawer.hidden = !isOpen;
    if (!isOpen && restoreFocus) toggle.focus();
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  drawer.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !drawer.hidden) {
      setOpen(false, true);
    }
  });

  const desktopMq = window.matchMedia('(min-width: 761px)');
  desktopMq.addEventListener('change', (event) => {
    if (event.matches && !drawer.hidden) setOpen(false);
  });
}

/* Museum Gallery Walkthrough Carousel (native scroll-snap, zero wheel-inertia traps) */
function initGalleryCarousel() {
  const carousel = document.getElementById('gallery-carousel');
  const track = document.getElementById('gallery-track');
  const statusEl = document.getElementById('gallery-status');
  const countEl = document.getElementById('gallery-count');
  const nameEl = document.getElementById('gallery-current-name');
  const noteEl = document.getElementById('gallery-painter-note');
  if (!carousel || !track) return;

  const plates = Array.from(track.querySelectorAll('.gallery-plate'));
  const prevBtn = carousel.querySelector('[data-direction="previous"]');
  const nextBtn = carousel.querySelector('[data-direction="next"]');
  const markers = Array.from(carousel.querySelectorAll('.gallery-marker'));
  if (!plates.length) return;

  const total = plates.length;
  let settledIndex = 0;
  let activeMarkerIndex = 0;
  let pendingIndex = null;
  let scrollRaf = 0;
  let settleTimer = 0;
  const hasScrollEnd = 'onscrollend' in window;

  const getTrackPaddingStart = () => parseFloat(window.getComputedStyle(track).paddingLeft) || 0;

  const getTargetLeftForPlate = (index) => {
    const clamped = Math.max(0, Math.min(total - 1, index));
    const pad = getTrackPaddingStart();
    const raw = plates[clamped].offsetLeft - pad;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    return Math.max(0, Math.min(maxScroll, raw));
  };

  const getNearestIndex = () => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (maxScroll > 0 && track.scrollLeft >= maxScroll - 4) return total - 1;
    const pad = getTrackPaddingStart();
    const currentPos = track.scrollLeft + pad;
    let best = 0;
    let bestDist = Infinity;

    for (let i = 0; i < total; i += 1) {
      const dist = Math.abs(plates[i].offsetLeft - currentPos);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    return best;
  };

  const updateReadoutAndMarkers = (index) => {
    if (countEl) {
      countEl.textContent = `Plate ${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }
    if (nameEl) nameEl.textContent = plates[index].dataset.plateName || '';
    if (noteEl && plates[index].dataset.painterNote) {
      noteEl.textContent = `\u201C${plates[index].dataset.painterNote}\u201D`;
    }
    markers.forEach((marker, i) => {
      if (i === index) marker.setAttribute('aria-current', 'true');
      else marker.removeAttribute('aria-current');
    });
    activeMarkerIndex = index;
  };

  const updateControlStates = (index) => {
    const prevWasFocused = document.activeElement === prevBtn;
    const nextWasFocused = document.activeElement === nextBtn;

    if (prevBtn) prevBtn.disabled = index <= 0;
    if (nextBtn) nextBtn.disabled = index >= total - 1;

    if (prevWasFocused && prevBtn?.disabled && nextBtn && !nextBtn.disabled) {
      nextBtn.focus();
    } else if (nextWasFocused && nextBtn?.disabled && prevBtn && !prevBtn.disabled) {
      prevBtn.focus();
    }
  };

  const settleScroll = (announce = true) => {
    const target = getNearestIndex();
    const index = pendingIndex !== null && Math.abs(track.scrollLeft - getTargetLeftForPlate(pendingIndex)) < 24
      ? pendingIndex
      : target;

    const dir = index >= settledIndex ? 1 : -1;
    pendingIndex = null;
    updateReadoutAndMarkers(index);
    updateControlStates(index);

    if (announce && index !== settledIndex) {
      if (statusEl) {
        statusEl.textContent = `Plate ${index + 1} of ${total}: ${plates[index].dataset.plateName || ''}`;
      }
      atelier3D?.nudgeGallery(dir);
    }
    settledIndex = index;
  };

  const goToPlate = (index) => {
    const clamped = Math.max(0, Math.min(total - 1, index));
    pendingIndex = clamped;
    updateReadoutAndMarkers(clamped);

    const targetLeft = getTargetLeftForPlate(clamped);
    const behavior = prefersReducedMotion.matches ? 'auto' : 'smooth';

    if (Math.abs(track.scrollLeft - targetLeft) < 2) {
      settleScroll(true);
      return;
    }

    track.scrollTo({ left: targetLeft, behavior });
    if (behavior === 'auto') {
      settleScroll(true);
    } else if (!hasScrollEnd) {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => settleScroll(true), 220);
    }
  };

  prevBtn?.addEventListener('click', () => {
    const base = pendingIndex !== null ? pendingIndex : getNearestIndex();
    goToPlate(base - 1);
  });

  nextBtn?.addEventListener('click', () => {
    const base = pendingIndex !== null ? pendingIndex : getNearestIndex();
    goToPlate(base + 1);
  });

  markers.forEach((marker) => {
    marker.addEventListener('click', () => {
      const index = Number(marker.dataset.plateIndex);
      if (Number.isInteger(index)) goToPlate(index);
    });
  });

  track.addEventListener('keydown', (event) => {
    if (event.target.closest('a, button, input, textarea')) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToPlate((pendingIndex !== null ? pendingIndex : getNearestIndex()) + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToPlate((pendingIndex !== null ? pendingIndex : getNearestIndex()) - 1);
    }
  });

  track.addEventListener(
    'scroll',
    () => {
      if (pendingIndex === null && !scrollRaf) {
        scrollRaf = window.requestAnimationFrame(() => {
          scrollRaf = 0;
          const nearest = getNearestIndex();
          if (nearest !== activeMarkerIndex) {
            updateReadoutAndMarkers(nearest);
          }
        });
      }

      if (!hasScrollEnd) {
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => settleScroll(true), 160);
      }
    },
    { passive: true }
  );

  if (hasScrollEnd) {
    track.addEventListener('scrollend', () => {
      if (pendingIndex !== null) {
        const expected = getTargetLeftForPlate(pendingIndex);
        if (Math.abs(track.scrollLeft - expected) > 32) {
          pendingIndex = null;
        }
      }
      settleScroll(true);
    });
  }

  window.addEventListener(
    'resize',
    () => {
      const current = getNearestIndex();
      updateReadoutAndMarkers(current);
      updateControlStates(current);
    },
    { passive: true }
  );

  const initialIndex = getNearestIndex();
  settledIndex = initialIndex;
  updateReadoutAndMarkers(initialIndex);
  updateControlStates(initialIndex);
}

/* The Atelier Lineage: Six Swappable 3D Hats & Props */
const LINEAGE = {
  painter: {
    badge: '01 · The Painter · French Beret',
    title: 'Custom Brand & Editorial Websites',
    kin: 'Brush & Palette · Direct builds and studio handoffs',
    desc: 'Distinctive websites for businesses, brands, and creators designed to hold attention without page-builder weight. Built with semantic HTML, disciplined grids, and typography tuned for desktop and mobile.',
    deliverables: [
      'Brand, showcase, and portfolio websites with crisp pacing',
      'Faithful type hierarchy, optical spacing, and restrained motion',
      'Static-first delivery ready for clean handover'
    ]
  },
  draftsman: {
    badge: '02 · The Twin Draftsman · Visor Cap',
    title: 'White-Label & Overflow Engineering',
    kin: 'Drafting Compass & T-Square · For branding & packaging studios',
    desc: 'Quiet, dependable frontend engineering behind your studio\u2019s client work. You own the art direction and spacing system; we translate Figma files into responsive, maintainable production code without loosening the grid.',
    deliverables: [
      'Faithful Figma-to-code implementation under your studio name',
      'Responsive QA across desktop, tablet, and mobile viewports',
      'Calm, peer-to-peer engineering notes with zero account noise'
    ]
  },
  tinkerer: {
    badge: '03 · The Cousin Tinkerer · Watchmaker Loupe',
    title: 'Web Apps & Digital Products',
    kin: 'Tweezers & Interlocking Gears · Product engineering',
    desc: 'Dashboards, client portals, and custom web tools shaped around how people actually work. Clean browser architecture that makes complex workflows feel calm and obvious.',
    deliverables: [
      'Workspace web applications and client-facing dashboards',
      'Structured interactive flows built for speed and clarity',
      'Maintainable component architecture without framework bloat'
    ]
  },
  alchemist: {
    badge: '04 · The Sibling Automator · Antenna Cap',
    title: 'AI & Workflow Automation',
    kin: 'Conductor Baton & Node Cluster · Practical automation',
    desc: 'Connect repetitive steps behind everyday operations and make knowledge easier to explore. Useful assistants, search experiences, and reliable routing without gimmicks.',
    deliverables: [
      'Enquiry routing and automated notification workflows',
      'Interactive knowledge search and focused AI features',
      'Practical integrations that remove friction instead of adding noise'
    ]
  },
  maitre: {
    badge: '05 · The Family Ma\u00EEtre d\u2019 · Chef\u2019s Toque',
    title: 'Digital Menus & Ordering',
    kin: 'Service Cloche & Menu Card · Inspired by classic bakery hospitality',
    desc: 'Fast, phone-first browsing, catalogue, and ordering experiences for restaurants, bakeries, retail, and service businesses. Easy to read at a table and straightforward to maintain.',
    deliverables: [
      'QR menus and interactive table-ordering previews',
      'Clear digital catalogues for retail and food brands',
      'Low-friction paths from browsing to enquiry or order'
    ]
  },
  pressman: {
    badge: '06 · The Uncle Pressman · Flat Press Cap',
    title: 'Site Care & Performance',
    kin: 'Magnifying Glass & Proof Sheet · Post-launch stewardship',
    desc: 'Launch is not the end of the sheet. We inspect proofs closely, trim unnecessary weight, keep keyboard navigation and contrast solid, and ship steady refinements as your business evolves.',
    deliverables: [
      'Lightweight delivery, font discipline, and layout stability',
      'Accessibility checks for contrast, focus order, and reduced motion',
      'Ongoing updates, copy edits, and careful post-launch enhancements'
    ]
  }
};

function initLineageSwitcher() {
  const tablist = document.querySelector('.lineage-rack');
  const panel = document.getElementById('lineage-panel');
  const badgeEl = document.getElementById('lineage-badge');
  const titleEl = document.getElementById('lineage-title');
  const kinEl = document.getElementById('lineage-kin');
  const descEl = document.getElementById('lineage-desc');
  const listEl = document.getElementById('lineage-list');
  if (!tablist || !panel || !badgeEl || !titleEl || !kinEl || !descEl || !listEl) return;

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  let activeKey = 'painter';
  let swapTimer = 0;

  const applyPersona = (key, tabEl, sync3D = true) => {
    const data = LINEAGE[key];
    if (!data) return;

    if (sync3D) atelier3D?.setPersona(key, true);
    if (key === activeKey) return;
    activeKey = key;

    tabs.forEach((tab) => {
      const selected = tab === tabEl;
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
    });
    if (tabEl) panel.setAttribute('aria-labelledby', tabEl.id);

    const writeContent = () => {
      badgeEl.textContent = data.badge;
      titleEl.textContent = data.title;
      kinEl.textContent = data.kin;
      descEl.textContent = data.desc;

      listEl.textContent = '';
      for (const item of data.deliverables) {
        const li = document.createElement('li');
        li.textContent = item;
        listEl.append(li);
      }
    };

    window.clearTimeout(swapTimer);
    if (prefersReducedMotion.matches) {
      writeContent();
      return;
    }

    panel.classList.add('is-swapping');
    swapTimer = window.setTimeout(() => {
      writeContent();
      window.requestAnimationFrame(() => panel.classList.remove('is-swapping'));
    }, 130);
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => applyPersona(tab.dataset.persona, tab));
  });

  tablist.addEventListener('keydown', (event) => {
    const currentIdx = tabs.indexOf(document.activeElement);
    if (currentIdx === -1) return;

    let nextIdx = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIdx = (currentIdx + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = tabs.length - 1;
    }

    if (nextIdx !== -1) {
      event.preventDefault();
      const targetTab = tabs[nextIdx];
      targetTab.focus();
      applyPersona(targetTab.dataset.persona, targetTab);
    }
  });
}

/* Native project inspection dialog with light-dismiss fallback */
function initProjectDialog() {
  const dialog = document.getElementById('project-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const metaEl = document.getElementById('dialog-meta');
  const imageEl = document.getElementById('dialog-image');
  const titleEl = document.getElementById('dialog-title');
  const briefEl = document.getElementById('dialog-brief');
  const highlightsEl = document.getElementById('dialog-highlights');
  const visitEl = document.getElementById('dialog-visit');
  const domainEl = document.getElementById('dialog-domain');
  const closeBtn = document.getElementById('dialog-close');

  const openProject = (id) => {
    const project = projectsById.get(id);
    if (!project) return;

    metaEl.textContent = `${project.index} / ${project.sector} · ${project.status}`;
    imageEl.src = project.image;
    imageEl.alt = project.alt;
    titleEl.textContent = project.name;
    briefEl.textContent = project.brief;
    domainEl.textContent = project.domain;
    visitEl.href = project.url;
    visitEl.setAttribute('aria-label', `Visit ${project.name} live website`);

    highlightsEl.textContent = '';
    for (const item of project.highlights) {
      const li = document.createElement('li');
      li.textContent = item;
      highlightsEl.append(li);
    }

    dialog.showModal();
    closeBtn?.focus();
  };

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-project]');
    if (!trigger) return;
    event.preventDefault();
    openProject(trigger.dataset.openProject);
  });

  closeBtn?.addEventListener('click', () => dialog.close());

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    });
  }
}

/* Copy studio email address */
function initCopyEmail() {
  const button = document.getElementById('copy-email');
  const status = document.getElementById('copy-status');
  if (!button || !status) return;

  const address = button.dataset.email || '';
  let resetTimer = 0;

  button.addEventListener('click', async () => {
    window.clearTimeout(resetTimer);
    try {
      await navigator.clipboard.writeText(address);
      status.textContent = 'Copied to clipboard.';
    } catch {
      status.textContent = `Copy unavailable. Email ${address}.`;
    }
    resetTimer = window.setTimeout(() => {
      status.textContent = '';
    }, 3200);
  });
}

/* Accessible enquiry form validation + hat-swap topic pills + mailto draft */
function initEnquiryForm() {
  const form = document.getElementById('enquiry-form');
  if (!form) return;

  /* Selecting a topic pill swaps the 3D painter's hat beside the Blank Canvas */
  form.querySelectorAll('input[name="topic"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked && radio.dataset.persona) {
        atelier3D?.setPersona(radio.dataset.persona, true);
      }
    });
  });

  const recipient = (form.dataset.recipient || '').trim();
  const endpoint = (form.dataset.endpoint || '').trim();
  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('submit-enquiry');
  const submitLabel = submitBtn?.querySelector('span');

  const messages = {
    name: 'Enter your name (at least 2 characters).',
    email: 'Enter a valid email address so we can reply.',
    message: 'Add a brief note about the project (at least 10 characters).'
  };

  const fields = Array.from(form.querySelectorAll('input[required], textarea[required]'));
  const touched = new WeakSet();

  const validateField = (field) => {
    const errorEl = form.querySelector(`[data-error-for="${field.name}"]`);
    const value = field.value.trim();
    const min = Math.max(0, field.minLength || 0);
    const valid = field.checkValidity() && value.length >= min;

    field.setAttribute('aria-invalid', valid ? 'false' : 'true');
    if (errorEl) errorEl.textContent = valid ? '' : messages[field.name] || 'Please check this field.';
    return valid;
  };

  for (const field of fields) {
    field.addEventListener('blur', () => {
      touched.add(field);
      validateField(field);
    });

    field.addEventListener('input', () => {
      if (touched.has(field) && field.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
      if (statusEl?.textContent) statusEl.textContent = '';
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    let firstInvalid = null;

    for (const field of fields) {
      touched.add(field);
      if (!validateField(field) && !firstInvalid) {
        firstInvalid = field;
      }
    }

    if (firstInvalid) {
      if (statusEl) statusEl.textContent = 'Please check the highlighted fields above.';
      firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    const topic = String(data.get('topic') || 'Studio enquiry');
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const studio = String(data.get('studio') || '').trim();
    const message = String(data.get('message') || '').trim();

    if (!endpoint) {
      const subject = `Octavane · ${topic}`;
      const lines = [
        `Name: ${name}`,
        `Email: ${email}`,
        studio ? `Studio / company: ${studio}` : null,
        `Topic: ${topic}`,
        '',
        message
      ].filter((line) => line !== null);

      const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
      if (statusEl) {
        statusEl.textContent = `Opening your email draft. If nothing opens, write directly to ${recipient}.`;
      }
      window.location.href = mailto;
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending note';
    if (statusEl) statusEl.textContent = 'Sending your message.';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error('Request failed');
      if (statusEl) statusEl.textContent = 'Message sent. We will reply by email.';
      form.reset();
      for (const field of fields) {
        field.removeAttribute('aria-invalid');
        const errorEl = form.querySelector(`[data-error-for="${field.name}"]`);
        if (errorEl) errorEl.textContent = '';
      }
    } catch {
      if (statusEl) statusEl.textContent = `Could not send right now. Please email ${recipient}.`;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Open email draft';
    }
  });
}

initHeaderTheme();
initReveals();
initMobileNav();
initGalleryCarousel();
initLineageSwitcher();
initProjectDialog();
initCopyEmail();
initEnquiryForm();
