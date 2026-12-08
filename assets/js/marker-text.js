/* Vanilla-JS marker underline. Decorative only; the original heading text stays accessible. */
(() => {
  const targets = document.querySelectorAll('.hero-copy h1 em, .taste-hero h1 em');
  if (!targets.length) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let observer = null;
  const reveal = (element) => element.classList.add('marker-text--visible');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
  }
  targets.forEach((element) => {
    if (element.dataset.markerTextReady === 'true') return;
    element.dataset.markerTextReady = 'true';
    element.classList.add('marker-text');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'marker-text__svg');
    svg.setAttribute('viewBox', '0 0 100 12');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M2 8 C 18 3, 34 11, 51 7 S 82 4, 98 7');
    path.setAttribute('pathLength', '1');
    svg.appendChild(path);
    element.appendChild(svg);
    if (observer) observer.observe(element);
    else reveal(element);
  });
})();
