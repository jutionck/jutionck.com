import Link from 'next/link';
import { staticPageMetadata } from '@/lib/metadata';

export const generateMetadata = staticPageMetadata(
  '/terms',
  'Terms of Use',
  'Terms and conditions governing the use of jutionck.com, including content usage, disclaimers, and liability.'
);

export default function TermsPage() {
  return (
    <article className='legal-document'>
      <h1>Terms of Use</h1>
      <p>
        Last updated: <time dateTime='2026-07-20'>July 20, 2026</time>
      </p>

      <div>
        <p>
          By accessing <strong>jutionck.com</strong>, you agree to the following
          terms. If you do not agree, please discontinue use of the site.
        </p>

        <section>
          <h2>Purpose of Content</h2>
          <p>
            Articles, tutorials, and code snippets published here are provided
            for educational and informational purposes only. They reflect the
            personal experience and opinions of the author and should not be
            treated as professional advice for production systems without
            independent verification.
          </p>
        </section>

        <section>
          <h2>No Warranty</h2>
          <p>
            Content is provided &quot;as is&quot; without warranties of any
            kind, express or implied, including accuracy, completeness, or
            fitness for a particular purpose. Technology recommendations, code
            examples, and configurations may become outdated over time.
          </p>
        </section>

        <section>
          <h2>Limitation of Liability</h2>
          <p>
            The author is not liable for any direct, indirect, incidental, or
            consequential damages arising from the use of, or inability to use,
            content on this site.
          </p>
        </section>

        <section>
          <h2>Intellectual Property</h2>
          <p>
            Unless otherwise noted, articles and original code snippets are the
            intellectual property of Jution Candra Kirana. You may reference or
            quote content with attribution and a link back to the original
            article; reproducing full articles elsewhere without permission is
            not allowed.
          </p>
        </section>

        <section>
          <h2>External Links</h2>
          <p>
            This site may link to third-party resources, tools, or articles. We
            do not control and are not responsible for the content or practices
            of external sites.
          </p>
        </section>

        <section>
          <h2>Advertising</h2>
          <p>
            This site may display advertisements through Google AdSense and
            similar networks to support its operation. See our{' '}
            <Link href='/privacy'>Privacy Policy</Link> for details on
            advertising cookies.
          </p>
        </section>

        <section>
          <h2>Changes to These Terms</h2>
          <p>
            These Terms of Use may be revised periodically. Continued use of the
            site after changes are posted constitutes acceptance of the updated
            terms.
          </p>
        </section>

        <section>
          <h2>Governing Law</h2>
          <p>
            These terms are governed by the laws of the Republic of Indonesia,
            without regard to conflict-of-law principles.
          </p>
        </section>

        <section>
          <h2>Contact</h2>
          <p>
            Questions about these terms can be sent to{' '}
            <a href='mailto:jutionck@gmail.com'>jutionck@gmail.com</a>.
          </p>
        </section>
      </div>
    </article>
  );
}
