import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { siteHost } from '@/lib/site.mjs';

export const dynamic = 'force-static';

export async function GET() {
  const icon = await readFile(join(process.cwd(), 'public/icon-192.png'), 'base64');
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: 82,
        background: '#faf9f5',
        color: '#20221e',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', fontSize: 38 }}>
        {/* A data URI keeps this static preview independent of network access. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${icon}`} width={96} height={96} alt='' />
        <span style={{ marginLeft: 24 }}>{siteHost}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 90, letterSpacing: -4 }}>Jution Candra Kirana</div>
        <div style={{ fontSize: 46, color: '#2158ca', marginTop: 18 }}>
          Builder &amp; Educator
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 }
  );
}
