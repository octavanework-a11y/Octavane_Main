import gsap from 'gsap';
import { projectsById } from '../data/projects.js';
import { isReducedMotion, refreshScroll } from './motion.js';

export function initArchive() {
  const toggle = document.getElementById('archive-toggle');
  const panel = document.getElementById('client-archive-panel');
  const preview = document.getElementById('archive-preview');
  const previewImg = document.getElementById('archive-preview-img');
  const previewIdx = document.getElementById('archive-preview-idx');
  const previewName = document.getElementById('archive-preview-name');

  if (!toggle || !panel) return;

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)');
  let hidePreviewFn = () => {};

  /* Expandable Full Client Archive (04) disclosure */
  toggle.addEventListener('click', () => {
    const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
    const nextState = !isExpanded;
    toggle.setAttribute('aria-expanded', String(nextState));

    if (nextState) {
      panel.hidden = false;
      if (!isReducedMotion()) {
        gsap.fromTo(
          panel,
          { opacity: 0, height: 0 },
          {
            opacity: 1,
            height: 'auto',
            duration: 0.42,
            ease: 'power3.out',
            clearProps: 'height,opacity',
            onComplete: refreshScroll
          }
        );
      } else {
        refreshScroll();
      }
    } else {
      hidePreviewFn();
      if (!isReducedMotion()) {
        gsap.to(panel, {
          opacity: 0,
          height: 0,
          duration: 0.3,
          ease: 'power2.inOut',
          onComplete: () => {
            panel.hidden = true;
            gsap.set(panel, { clearProps: 'height,opacity' });
            refreshScroll();
          }
        });
      } else {
        panel.hidden = true;
        refreshScroll();
      }
    }
  });

  /* Cursor-tracked floating preview plate for desktop pointer-fine devices */
  if (!preview || !previewImg || !previewIdx || !previewName) return;

  const rows = Array.from(panel.querySelectorAll('[data-archive-row]'));
  const xTo = gsap.quickTo(preview, 'x', { duration: 0.32, ease: 'power3.out' });
  const yTo = gsap.quickTo(preview, 'y', { duration: 0.32, ease: 'power3.out' });

  let activeId = null;

  const positionAt = (clientX, clientY, immediate = false) => {
    const offsetX = 28;
    const previewWidth = preview.offsetWidth || 328;
    const previewHeight = preview.offsetHeight || 220;
    const margin = 16;

    const rawX = clientX + offsetX;
    const clampedX =
      rawX + previewWidth + margin > window.innerWidth
        ? Math.max(margin, clientX - previewWidth - 28)
        : Math.max(margin, rawX);
    const preferredTop = clientY - previewHeight - 24;
    const clampedY =
      preferredTop < margin + 64
        ? Math.min(window.innerHeight - previewHeight - margin, clientY + 28)
        : preferredTop;

    if (immediate) {
      gsap.set(preview, { x: clampedX, y: clampedY });
    } else {
      xTo(clampedX);
      yTo(clampedY);
    }
  };

  const showPreview = (id, clientX, clientY) => {
    if (!canHover.matches || panel.hidden) return;
    const project = projectsById.get(id);
    if (!project) return;

    const wasHidden = !preview.classList.contains('is-visible');
    if (activeId !== id) {
      activeId = id;
      previewImg.src = project.image;
      previewIdx.textContent = project.index;
      previewName.textContent = project.name;
    }

    positionAt(clientX, clientY, wasHidden);
    preview.classList.add('is-visible');
  };

  hidePreviewFn = () => {
    preview.classList.remove('is-visible');
    activeId = null;
  };

  for (const row of rows) {
    const id = row.dataset.archiveRow;

    row.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      showPreview(id, event.clientX, event.clientY);
    });

    row.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || !canHover.matches) return;
      positionAt(event.clientX, event.clientY);
    });

    row.addEventListener('pointerleave', () => {
      hidePreviewFn();
    });

    row.addEventListener('focusin', () => {
      if (!canHover.matches || panel.hidden) return;
      const rect = row.getBoundingClientRect();
      showPreview(id, rect.right - 360, rect.top + rect.height / 2);
    });

    row.addEventListener('focusout', (event) => {
      if (!row.contains(event.relatedTarget)) {
        hidePreviewFn();
      }
    });
  }

  panel.addEventListener('pointerleave', hidePreviewFn);
  window.addEventListener('scroll', hidePreviewFn, { passive: true });
  window.addEventListener('resize', hidePreviewFn, { passive: true });
  canHover.addEventListener('change', (event) => {
    if (!event.matches) hidePreviewFn();
  });
}
