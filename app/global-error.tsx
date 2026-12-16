'use client';

import './globals.css';
import Recovery from './recovery';

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang='en'>
      <head>
        <title>Something went wrong | Jution Candra Kirana</title>
        <meta name='robots' content='noindex' />
      </head>
      <body>
        <Recovery status={500} retry={retry} />
      </body>
    </html>
  );
}
