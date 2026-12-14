'use client';

import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export type Heading = {
  id: string;
  text: string;
  level: 2 | 3;
};

export default function TableOfContents({ headings }: { headings: Heading[] }) {
  const [expanded, setExpanded] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-100px 0px -70% 0px' }
    );

    headings.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label='Table of contents'>
      <strong>On this page</strong>
      <button
        type='button'
        aria-expanded={expanded}
        aria-controls='article-outline'
        onClick={() => setExpanded(!expanded)}
      >
        On this page <ChevronDown size={17} />
      </button>
      <ul id='article-outline'>
        {headings.map(({ id, text, level }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              data-level={level}
              aria-current={activeId === id ? 'location' : undefined}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
