(() => {
  const panels = [...document.querySelectorAll('.panel')];
  const nav = [...document.querySelectorAll('.navigation a')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function show(scroll) {
    const id = location.hash.slice(1) || 'overview';
    const active = panels.find(panel => panel.id === id);
    if (!active) return;
    document.body.classList.add('tabbed');
    panels.forEach(panel => {
      panel.hidden = panel !== active;
      panel.classList.remove('entering');
    });
    nav.forEach(link => {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (scroll) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      // Move keyboard focus with the new content, including in-page CTA navigation.
      const heading = active.querySelector('h1');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      if (!reducedMotion.matches) active.classList.add('entering');
    }
  }
  window.addEventListener('hashchange', () => show(true));
  show(false);
  const card = document.querySelector('.spotlight');
  if (card && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    card.addEventListener('pointermove', event => {
      if (reducedMotion.matches) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--light-x', `${((event.clientX - rect.left) / rect.width) * 100}%`);
      card.style.setProperty('--light-y', `${((event.clientY - rect.top) / rect.height) * 100}%`);
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--light-x');
      card.style.removeProperty('--light-y');
    });
  }
})();
