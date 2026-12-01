'use client';
import { useEffect, useRef } from 'react';

// Modern cursor: a dot that follows exactly + a ring that eases behind it.
// Grows over links/buttons; shows a label over elements with data-cursor="Label".
// Only on fine pointers (mouse/trackpad) and when reduced motion is off.
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    const html = document.documentElement;
    html.classList.add('has-cursor');
    let x = -100, y = -100, rx = -100, ry = -100, raf;

    const move = (e) => {
      x = e.clientX; y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      html.classList.remove('cursor-hidden');
    };
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    const over = (e) => {
      const t = e.target;
      const lab = t.closest?.('[data-cursor]');
      const link = t.closest?.('a,button,summary,label,[role=button],.seg span,select');
      const dark = t.closest?.('.hero,.page-hero,.cta,.footer,.topbar,.dark-card,.post-cta');
      html.classList.toggle('cursor-label', !!lab);
      if (label.current) label.current.textContent = lab ? lab.getAttribute('data-cursor') : '';
      html.classList.toggle('cursor-link', !lab && !!link);
      html.classList.toggle('on-dark', !!dark);
    };
    const down = () => html.classList.add('cursor-down');
    const up = () => html.classList.remove('cursor-down');
    const leave = () => html.classList.add('cursor-hidden');

    window.addEventListener('mousemove', move, { passive: true });
    document.addEventListener('mouseover', over, { passive: true });
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    document.addEventListener('mouseleave', leave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', move);
      document.removeEventListener('mouseover', over);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
      document.removeEventListener('mouseleave', leave);
      html.classList.remove('has-cursor', 'cursor-link', 'cursor-label', 'on-dark', 'cursor-down', 'cursor-hidden');
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true"><span ref={label} /></div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
