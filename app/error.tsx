'use client';

import Recovery from './recovery';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <Recovery status={500} retry={retry} />;
}
