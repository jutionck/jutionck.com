'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function CopyEmail({ email }: { email: string }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage('Copied');
    } catch {
      setMessage('Select the email to copy it');
    }
  }

  return (
    <button
      onClick={copy}
      aria-label='Copy email address'
      title='Copy email address'
    >
      {message === 'Copied' ? <Check /> : <Copy />}
      <span role='status'>{message}</span>
    </button>
  );
}
