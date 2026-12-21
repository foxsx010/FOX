/*! React Bits GooeyNav copyright (c) 2026 David Haz. See ReactBits-LICENSE.txt. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import GooeyNav from './GooeyNav';
import './fox-gooey-nav.css';

const navigation = [
  { id: 'intro', en: 'Home', zh: '首页' },
  { id: 'portfolio', en: 'Work', zh: '作品' },
  { id: 'about', en: 'About', zh: '关于' },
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

  function handleChange(index, item) {
    pending.current = { index, until: performance.now() + 1200 };
    setActiveIndex(index);
    console.log(index, item.label);
  }

  return (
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