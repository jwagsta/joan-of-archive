// Profile card expand/collapse interaction

export function initCardInteraction(
  canvas: HTMLElement,
  canvasController: { didDrag: boolean }
) {
  let activeCard: HTMLElement | null = null;
  let activeNode: HTMLElement | null = null;

  function openCard(joanId: string) {
    closeCard();

    const node = canvas.querySelector(`[data-joan="${joanId}"].joan-node`) as HTMLElement;
    const card = document.getElementById(`card-${joanId}`);
    if (!card) return;

    card.hidden = false;
    if (node) {
      node.style.visibility = 'hidden';
      activeNode = node;
    }
    activeCard = card;

    // Focus the card for accessibility
    card.setAttribute('tabindex', '-1');
    card.focus({ preventScroll: true });
  }

  function closeCard() {
    if (activeCard) {
      activeCard.hidden = true;
      activeCard.removeAttribute('tabindex');
    }
    if (activeNode) {
      activeNode.style.visibility = '';
      activeNode.focus({ preventScroll: true });
    }
    activeCard = null;
    activeNode = null;
  }

  // Click on a Joan node
  canvas.addEventListener('click', (e) => {
    const node = (e.target as HTMLElement).closest('.joan-node') as HTMLElement;
    if (node) {
      // Don't open card if we just finished a drag
      if (canvasController.didDrag) return;
      e.stopPropagation();
      const joanId = node.dataset.joan;
      if (joanId) openCard(joanId);
      return;
    }

    // Click on canvas background closes card (but not if clicking inside card)
    if (activeCard && !(e.target as HTMLElement).closest('.joan-card')) {
      closeCard();
    }
  });

  // Close button inside cards
  document.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('.joan-card__close')) {
      e.stopPropagation();
      closeCard();
    }
  });

  // Escape key closes card
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeCard) {
      closeCard();
    }
  });

  // Enter/Space on a focused Joan node opens the card
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const node = e.target as HTMLElement;
      if (node.classList.contains('joan-node')) {
        e.preventDefault();
        const joanId = node.dataset.joan;
        if (joanId) openCard(joanId);
      }
    }
  });

  return { closeCard, openCard };
}
