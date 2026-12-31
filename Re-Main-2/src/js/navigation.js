import { scrollToTarget } from './motion.js';

export function initNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  const toggleLabel = toggle?.querySelector('.menu-toggle__label');
  const drawer = document.getElementById('mobile-nav');

  const setOpen = (isOpen, restoreFocus = false) => {
    if (!toggle || !drawer) return;
    toggle.setAttribute('aria-expanded', String(isOpen));
    if (toggleLabel) toggleLabel.textContent = isOpen ? 'Close' : 'Menu';
    drawer.hidden = !isOpen;
    if (!isOpen && restoreFocus) toggle.focus();
  };

  if (toggle && drawer) {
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

  /* Smooth in-page anchor links routed through Lenis when active */
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;

    event.preventDefault();
    scrollToTarget(target);
    history.replaceState(null, '', href);
  });
}
