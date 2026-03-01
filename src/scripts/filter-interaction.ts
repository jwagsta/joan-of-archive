// Category filter interaction
import { CATEGORY_ZONES } from './positions';

export function initFilterInteraction(
  canvasController: { panTo: (x: number, y: number, s?: number) => void; resetView: () => void }
) {
  const filters = document.querySelectorAll('.nav__filter');
  const nodes = document.querySelectorAll('.joan-node');
  const labels = document.querySelectorAll('.canvas__category-label');
  const menuToggle = document.querySelector('.nav__menu-toggle');
  const filtersContainer = document.querySelector('.nav__filters');

  function setActiveFilter(category: string) {
    // Update button states
    filters.forEach(btn => {
      btn.classList.toggle('nav__filter--active', btn.getAttribute('data-category') === category);
    });

    if (category === 'all') {
      nodes.forEach(n => (n as HTMLElement).classList.remove('joan-node--dimmed'));
      labels.forEach(l => (l as HTMLElement).style.opacity = '');
      canvasController.resetView();
    } else {
      nodes.forEach(n => {
        const el = n as HTMLElement;
        el.classList.toggle('joan-node--dimmed', el.dataset.category !== category);
      });
      labels.forEach(l => {
        const el = l as HTMLElement;
        el.style.opacity = el.dataset.category === category ? '' : '0.15';
      });

      const zone = CATEGORY_ZONES[category];
      if (zone) {
        canvasController.panTo(zone.cx, zone.cy, 1.0);
      }
    }

    // Close mobile menu
    filtersContainer?.classList.remove('nav__filters--open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }

  // Filter button clicks
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-category') || 'all';
      setActiveFilter(category);
    });
  });

  // Mobile menu toggle
  menuToggle?.addEventListener('click', () => {
    const isOpen = filtersContainer?.classList.toggle('nav__filters--open');
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
}
