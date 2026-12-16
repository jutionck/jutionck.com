import { recoveryFonts } from '../app/recovery-fonts';
import type { NextPageContext } from 'next';
import Head from 'next/head';
import Recovery from '../app/recovery';

function HttpError({ statusCode }: { statusCode: number }) {
  return (
    <>
      <Head>
        <title>{`Error ${statusCode} | Jution Candra Kirana`}</title>
        <meta name='robots' content='noindex' />
        <style>{'body { margin: 0; }'}</style>
      </Head>
      <div className={recoveryFonts}>
        <Recovery
          status={statusCode}
          retry={statusCode >= 500 ? () => window.location.reload() : undefined}
        />
      </div>
    </>
  );
}

HttpError.getInitialProps = ({ res, err }: NextPageContext) => ({
  statusCode: res?.statusCode ?? err?.statusCode ?? 500,
});

export default HttpError;
