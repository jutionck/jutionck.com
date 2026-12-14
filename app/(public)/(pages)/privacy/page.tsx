import { staticPageMetadata } from '@/lib/metadata';

export const generateMetadata = staticPageMetadata(
  '/privacy',
  'Privacy Policy',
  'How Jution Candra Kirana collects, uses, and protects information on this site, including the use of analytics and advertising cookies.'
);

export default function PrivacyPolicyPage() {
  return (
    <article className='legal-document'>
      <h1>Privacy Policy</h1>
      <p>
        Last updated: <time dateTime='2026-07-20'>July 20, 2026</time>
      </p>

      <div>
        <p>
          This Privacy Policy explains how <strong>jutionck.com</strong>{' '}
          (&quot;this site&quot;, &quot;we&quot;, &quot;us&quot;) collects,
          uses, and protects information when you visit. By using this site, you
          agree to the practices described here.
        </p>

        <section>
          <h2>Information We Collect</h2>
          <p>
            This site does not require account registration and does not collect
            personal information directly from visitors, other than what you
            voluntarily share when contacting us by email. We use the following
            services that may collect limited, non-identifying technical data
            automatically:
          </p>
          <ul>
            <li>
              <strong>Vercel Analytics &amp; Speed Insights</strong> —
              aggregated, privacy-friendly page-view and performance metrics (no
              cookies, no cross-site tracking).
            </li>
            <li>
              <strong>Theme preference</strong> — a small value stored in your
              browser&apos;s local storage to remember whether you prefer light
              or dark mode. This never leaves your device.
            </li>
          </ul>
        </section>

        <section>
          <h2>Advertising &amp; Cookies</h2>
          <p>
            This site may display advertisements served by Google AdSense and
            its advertising partners. Google, as a third-party vendor, uses
            cookies (such as the DoubleClick DART cookie) to serve ads based on
            your visits to this site and other sites on the internet. These
            cookies allow Google and its partners to serve ads based on your
            prior visits to this or other websites.
          </p>
          <p>
            You may opt out of personalized advertising by visiting{' '}
            <a
              href='https://adssettings.google.com'
              target='_blank'
              rel='noopener noreferrer'
            >
              Google Ads Settings
            </a>
            . You can also learn more about how Google uses data in the context
            of advertising at{' '}
            <a
              href='https://policies.google.com/technologies/partner-sites'
              target='_blank'
              rel='noopener noreferrer'
            >
              Google&apos;s Privacy &amp; Terms site
            </a>
            . Third-party vendors, including Google, may also use cookies to
            serve ads based on prior visits, and third-party sites or apps that
            partner with Google to serve ads may also use cookies.
          </p>
        </section>

        <section>
          <h2>Third-Party Links</h2>
          <p>
            This site may link to external websites (portfolio projects, social
            profiles, referenced sources in blog articles). We are not
            responsible for the privacy practices or content of third-party
            sites. We encourage you to review the privacy policy of any site you
            visit.
          </p>
        </section>

        <section>
          <h2>Children&apos;s Privacy</h2>
          <p>
            This site is not directed at children under 13, and we do not
            knowingly collect personal information from children.
          </p>
        </section>

        <section>
          <h2>Changes to This Policy</h2>
          <p>
            This Privacy Policy may be updated from time to time to reflect
            changes in our practices or for legal, regulatory, or operational
            reasons. The &quot;Last updated&quot; date above indicates when it
            was last revised.
          </p>
        </section>

        <section>
          <h2>Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy, contact us at{' '}
            <a href='mailto:jutionck@gmail.com'>jutionck@gmail.com</a>.
          </p>
        </section>
      </div>
    </article>
  );
}
