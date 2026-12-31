import gsap from 'gsap';
import { isReducedMotion, scrollToTarget } from './motion.js';

export function initPartnering() {
  const tablist = document.querySelector('.workbench-tabs[role="tablist"]');
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => {
    const modeId = tab.dataset.modeTab;
    return document.getElementById(`panel-${modeId}`);
  });

  const selectTab = (nextIndex, focusTab = false) => {
    const clamped = (nextIndex + tabs.length) % tabs.length;

    tabs.forEach((tab, idx) => {
      const isSelected = idx === clamped;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;

      const panel = panels[idx];
      if (!panel) return;

      if (isSelected) {
        panel.hidden = false;
        panel.setAttribute('tabindex', '0');
        const inner = panel.querySelector('.workbench-panel__inner');
        if (inner && !isReducedMotion()) {
          gsap.fromTo(
            inner,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.34, ease: 'power3.out', clearProps: 'transform,opacity' }
          );
        }
      } else {
        panel.hidden = 'until-found';
        panel.removeAttribute('tabindex');
      }
    });

    const activeTab = tabs[clamped];
    activeTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (focusTab) activeTab.focus();
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      selectTab(idx, false);
    });

    tab.addEventListener('keydown', (event) => {
      switch (event.key) {
        case 'ArrowRight':
          event.preventDefault();
          selectTab(idx + 1, true);
          break;
        case 'ArrowLeft':
          event.preventDefault();
          selectTab(idx - 1, true);
          break;
        case 'Home':
          event.preventDefault();
          selectTab(0, true);
          break;
        case 'End':
          event.preventDefault();
          selectTab(tabs.length - 1, true);
          break;
        default:
          break;
      }
    });
  });

  /* Sync tab selection when find-in-page reveals a hidden="until-found" panel */
  panels.forEach((panel, idx) => {
    if (!panel) return;
    panel.addEventListener('beforematch', () => {
      selectTab(idx, false);
    });
  });

  /* Wire each mode CTA button to pre-select the matching radio topic in Contact */
  document.addEventListener('click', (event) => {
    const cta = event.target.closest('[data-select-topic]');
    if (!cta) return;

    const topicValue = cta.dataset.selectTopic;
    const radio = document.querySelector(
      `#enquiry-form input[type="radio"][name="topic"][value="${CSS.escape(topicValue)}"]`
    );
    if (radio) radio.checked = true;

    scrollToTarget('#contact');
    window.setTimeout(() => {
      const nameInput = document.getElementById('contact-name');
      nameInput?.focus({ preventScroll: true });
    }, isReducedMotion() ? 50 : 650);
  });
}
