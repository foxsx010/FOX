/*! React Bits GooeyNav copyright (c) 2026 David Haz. See ReactBits-LICENSE.txt. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import GooeyNav from './GooeyNav';
import './fox-gooey-nav.css';

const navigation = [
  { id: 'intro', en: 'Home', zh: '首页' },
  { id: 'about', en: 'About', zh: '关于' },
  { id: 'portfolio', en: 'Work', zh: '作品' },
  { id: 'contact', en: 'Contact', zh: '联系' },
];

function getLanguage() {
  return document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'zh';
}

function SectionNavigation({ sections }) {
  const [language, setLanguage] = useState(getLanguage);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, navigation.findIndex(({ id }) => location.hash === '#' + id))
  );
  const pending = useRef(null);
  const dock = useRef(null);
  const trigger = useRef(null);
  const [open, setOpen] = useState(false);
  const items = useMemo(() => navigation.map(item => ({
    label: item[language], href: '#' + item.id,
  })), [language]);

  useEffect(() => {
    const observer = new MutationObserver(() => setLanguage(getLanguage()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      const readingLine = Math.min(innerHeight * 0.36, 260);
      let closestTop = -Infinity;
      let index = 0;
      sections.forEach((section, candidate) => {
        const top = section.getBoundingClientRect().top;
        if (top <= readingLine && top >= closestTop) {
          closestTop = top;
          index = candidate;
        }
      });
      if (pending.current && index !== pending.current.index &&
          performance.now() < pending.current.until) return;
      pending.current = null;
      setActiveIndex(index);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function onHashChange() {
      const index = navigation.findIndex(({ id }) => '#' + id === location.hash);
      if (index >= 0) {
        pending.current = { index, until: performance.now() + 1200 };
        setActiveIndex(index);
      } else {
        pending.current = null;
      }
      schedule();
    }

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [sections]);

  useEffect(() => {
    const edge = 24;
    const leaveRoom = 12;
    const keyboardFocus = () => dock.current?.contains(document.activeElement) &&
      document.activeElement.matches(':focus-visible');

    function followPointer(event) {
      if (event.pointerType !== 'mouse') return;
      if (event.clientY <= edge) setOpen(true);
      else if (event.clientY > dock.current.getBoundingClientRect().bottom + leaveRoom &&
          !keyboardFocus()) setOpen(false);
    }

    function leaveViewport() {
      if (!keyboardFocus()) setOpen(false);
    }

    document.addEventListener('pointermove', followPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', leaveViewport);
    window.addEventListener('blur', leaveViewport);
    return () => {
      document.removeEventListener('pointermove', followPointer);
      document.documentElement.removeEventListener('pointerleave', leaveViewport);
      window.removeEventListener('blur', leaveViewport);
    };
  }, []);

  function handleEscape(event) {
    if (event.key !== 'Escape' || !open) return;
    event.stopPropagation();
    trigger.current.focus();
    setOpen(false);
  }

  function handleLink(event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash === link.hash) document.getElementById(link.hash.slice(1)).scrollIntoView();
    else location.hash = link.hash;
    if (matchMedia('(hover: none)').matches) setOpen(false);
  }

  function handleChange(index, item) {
    pending.current = { index, until: performance.now() + 1200 };
    setActiveIndex(index);
    console.log(index, item.label);
  }

  return (
    <div ref={dock} className="fox-gooey-dock" data-open={open ? '' : undefined}
      onKeyDown={handleEscape}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
      <button ref={trigger} type="button" className="fox-gooey-trigger"
        aria-expanded={open} aria-controls="fox-gooey-panel" onClick={() => setOpen(!open)}>
        {language === 'en' ? 'Menu' : '导航'}
      </button>
      <div id="fox-gooey-panel" className="fox-gooey-panel" onClick={handleLink} inert={!open}>
        <GooeyNav
          items={items}
          initialActiveIndex={0}
          activeIndex={activeIndex}
          theme="dark"
          size="md"
          frame={true}
          particleCount={15}
          spread={56}
          animationTime={600}
          timeVariance={300}
          gooeyness={0.5}
          wobble={0.5}
          hoverEffect={true}
          onChange={handleChange}
        />
      </div>
    </div>
  );
}

const note = document.querySelector('.site-header .header-note');
const sections = navigation.map(({ id }) => document.getElementById(id));
if (note && sections.every(Boolean)) {
  const mount = document.createElement('div');
  mount.className = 'fox-gooey-mount';
  note.before(mount);
  createRoot(mount).render(<SectionNavigation sections={sections} />);
}