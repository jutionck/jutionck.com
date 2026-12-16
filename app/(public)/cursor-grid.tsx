'use client';

import { useEffect, useRef } from 'react';
import styles from './home.module.css';

export default function CursorGrid() {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = grid.current;
    if (!layer) return;

    const motion = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)',
    );
    let timer: number;
    let frame = 0;
    let x = 0;
    let y = 0;

    const hide = () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = 0;
      layer.removeAttribute('data-active');
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // Keep the dots anchored while the reveal moves across them.
        layer.style.transform = `translate(${x}px, ${y}px)`;
        layer.style.backgroundPosition = `${-x}px ${-y}px`;
        layer.dataset.active = '';
        window.clearTimeout(timer);
        timer = window.setTimeout(hide, 240);
      });
    };

    function sync() {
      hide();
      if (motion.matches) window.addEventListener('pointermove', move);
      else window.removeEventListener('pointermove', move);
    }

    sync();
    motion.addEventListener('change', sync);
    window.addEventListener('blur', hide);
    document.documentElement.addEventListener('pointerleave', hide);
    return () => {
      hide();
      motion.removeEventListener('change', sync);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('blur', hide);
      document.documentElement.removeEventListener('pointerleave', hide);
    };
  }, []);

  return <div ref={grid} aria-hidden='true' className={styles.cursorGrid} />;
}
