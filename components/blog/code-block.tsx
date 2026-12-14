'use client';

import {
  isValidElement,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Check, Copy } from 'lucide-react';

import { extractReactText } from '@/lib/react-text';

export default function CodeBlock({ children }: { children: ReactNode }) {
  const [copied, setCopied] = useState(false);

  const codeElement = isValidElement<{
    className?: string;
    children?: ReactNode;
  }>(children)
    ? (children as ReactElement<{ className?: string; children?: ReactNode }>)
    : null;
  const className = codeElement?.props.className || '';
  const match = /language-(\w+)/.exec(className);
  const language = match ? match[1] : 'text';
  const codeText = extractReactText(
    codeElement?.props.children ?? children
  ).replace(/\n$/, '');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable (e.g. insecure context) — fail silently
    }
  };

  return (
    <div className='my-8 overflow-hidden rounded-lg bg-code-background text-sm'>
      <div className='flex items-center justify-between px-4 border-b border-white/15 text-gray-300'>
        <span className='font-mono text-xs'>{language}</span>
        <button
          type='button'
          onClick={handleCopy}
          aria-label='Copy code'
          className='flex items-center gap-2 py-3 text-xs hover:text-white'
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          <span role='status'>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre tabIndex={0} className='overflow-x-auto leading-relaxed'>
        {children}
      </pre>
    </div>
  );
}
