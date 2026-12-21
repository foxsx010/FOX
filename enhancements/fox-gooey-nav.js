// Liquid pill and droplets for the static portfolio header.
(() => {
  const header = document.querySelector('.site-header');
  const headerNote = header?.querySelector('.header-note');
  const sections = ['intro', 'about', 'portfolio', 'contact'].map(id => document.getElementById(id));
  if (!headerNote || sections.some(section => !section)) return;

  const words = [['首页', 'Home'], ['关于', 'About'], ['作品', 'Work'], ['联系', 'Contact']];
  const nav = document.createElement('nav');
  nav.className = 'fox-gooey-nav';
  nav.innerHTML = `
    <svg class="fox-gooey-filter" width="0" height="0" aria-hidden="true">
      <defs><filter id="fox-gooey" x="-25%" y="-125%" width="150%" height="350%">
        <feGaussianBlur stdDeviation="3"/>
        <feColorMatrix mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"/>
      </filter></defs>
    </svg>
    <span class="fox-gooey-effect" aria-hidden="true"><span class="fox-gooey-pill"></span></span>
    <ul class="fox-gooey-links"></ul>`;
  const list = nav.querySelector('ul');
  const effect = nav.querySelector('.fox-gooey-effect');
  const pill = nav.querySelector('.fox-gooey-pill');
  const links = sections.map(section => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + section.id;
    item.append(link);
    list.append(item);
    return link;
  });
  headerNote.before(nav);

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const droplets = new Set();
  let current = -1;
  let transition;
  let scrollFrame = 0;
  let pendingSection = null;
  let selectionTimer;

  function measure(link) {
    const origin = effect.getBoundingClientRect();
    const bounds = link.getBoundingClientRect();
    return { x: bounds.left - origin.left, y: bounds.top - origin.top, width: bounds.width, height: bounds.height };
  }

  function pillFrame({ x, y, width, height }) {
    return { transform: `translate(${x}px, ${y}px)`, width: width + 'px', height: height + 'px' };
  }

  function scatter(from, to) {
    const startX = from.x + from.width / 2;
    const endX = to.x + to.width / 2;
    const startY = from.y + from.height / 2;
    const endY = to.y + to.height / 2;
    for (let index = 0; index < 8; index += 1) {
      const drop = document.createElement('span');
      drop.className = 'fox-gooey-drop';
      const diameter = [9, 12, 15, 10][index % 4];
      const arc = (index % 2 ? 1 : -1) * (13 + index * 2);
      drop.style.width = drop.style.height = diameter + 'px';
      effect.append(drop);
      droplets.add(drop);
      const place = (x, y, scale = 1) => `translate(${x - diameter / 2}px, ${y - diameter / 2}px) scale(${scale})`;
      const flight = drop.animate([
        { transform: place(startX, startY) },
        { transform: place((startX + endX) / 2, (startY + endY) / 2 + arc), offset: 0.52 },
        { transform: place(endX, endY, 0.2) }
      ], { duration: 420 + index * 21, easing: 'ease-in-out' });
      const retire = () => { droplets.delete(drop); drop.remove(); };
      flight.addEventListener('finish', retire, { once: true });
      flight.addEventListener('cancel', retire, { once: true });
    }
  }

  function activate(index, animate) {
    const changing = index !== current;
    const previous = current < 0 ? null : measure(links[current]);
    const next = measure(links[index]);
    transition?.cancel();
    for (const drop of droplets) {
      for (const animation of drop.getAnimations()) animation.cancel();
      drop.remove();
    }
    droplets.clear();
    Object.assign(pill.style, pillFrame(next));
    links.forEach((link, position) => {
      if (position === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    current = index;
    if (!changing || !animate || motion.matches || !previous || !pill.animate) return;
    transition = pill.animate([pillFrame(previous), pillFrame(next)], {
      duration: 450, easing: 'cubic-bezier(.34, 1.32, .55, 1)'
    });
    scatter(previous, next);
  }

  function refreshLabels() {
    const english = document.documentElement.lang.toLowerCase().startsWith('en');
    nav.setAttribute('aria-label', english ? 'Section navigation' : '章节导航');
    links.forEach((link, index) => { link.textContent = words[index][Number(english)]; });
  }

  function followViewport() {
    scrollFrame = 0;
    const line = Math.min(window.innerHeight * 0.36, 260);
    const visible = sections.reduce((active, section, index) =>
      section.getBoundingClientRect().top <= line ? index : active, 0);
    if (pendingSection !== null && visible !== pendingSection) return;
    pendingSection = null;
    if (visible !== current) activate(visible, true);
  }

  function scheduleScrollCheck() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(followViewport);
  }

  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    clearTimeout(selectionTimer);
    pendingSection = index;
    activate(index, true);
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    sections[index].scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' });
    selectionTimer = setTimeout(() => { pendingSection = null; scheduleScrollCheck(); }, 1150);
  }));

  refreshLabels();
  const initial = sections.findIndex(section => '#' + section.id === location.hash);
  activate(Math.max(0, initial), false);
  scheduleScrollCheck();
  window.addEventListener('scroll', scheduleScrollCheck, { passive: true });
  window.addEventListener('hashchange', () => {
    pendingSection = null;
    scheduleScrollCheck();
  });
  new ResizeObserver(() => activate(current, false)).observe(list);
  new MutationObserver(refreshLabels).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  motion.addEventListener('change', () => activate(current, false));
})();