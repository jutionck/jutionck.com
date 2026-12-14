# jutionck.com

[Jution Candra Kirana](https://jutionck.com/about)’s portfolio and technical blog. The site brings together software projects, teaching experience, and articles in English and Indonesian about engineering and building products.

[Website](https://jutionck.com) · [Blog](https://jutionck.com/blog) · [RSS](https://jutionck.com/rss.xml) · [Sitemap](https://jutionck.com/sitemap.xml) · [llms.txt](https://jutionck.com/llms.txt)

## Features

- **Portfolio** — selected projects, teaching highlights, contact links, and recent writing.
- **Blog** — server-rendered articles with Markdown, syntax highlighting, comparison tables, a table of contents, reading progress, and related posts.
- **Discovery** — search, category filters, pagination, RSS, and a machine-readable guide to the site.
- **Reading experience** — responsive layouts, system-aware light and dark themes, keyboard navigation, and reduced-motion support.
- **Publishing** — embedded Sanity Studio with signed webhooks that refresh cached content without a new deployment.

## Tech stack

| Area | Tools |
| --- | --- |
| Web application | Next.js 16 App Router, React 19, TypeScript |
| Interface | Tailwind CSS 4, CSS Modules, Lucide React, next-themes |
| Content | Sanity Studio, GROQ, next-sanity, Sanity Image CDN |
| Article rendering | react-markdown, remark-gfm, rehype-sanitize, rehype-highlight |
| Hosting and monitoring | Vercel, Web Analytics, Speed Insights |
| Development | pnpm, ESLint, Node.js test runner, tsx |

## Local development

Use Node.js 22.12 or newer, pnpm, and a Sanity project with a **public dataset**. The website reads published content without a token. For a fork, use a separate Sanity project and dataset that you control.

```sh
git clone https://github.com/jutionck/jutionck.com.git
cd jutionck.com
pnpm install --frozen-lockfile
```

Create an untracked `.env.local` in the repository root. Replace the example identifiers with your own values.

```dotenv
NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01
```

```sh
pnpm dev
```

Open [localhost:3001](http://localhost:3001) for the site or [localhost:3001/studio](http://localhost:3001/studio) to sign in and edit content. In [Sanity Manage](https://www.sanity.io/manage), allow the exact Studio origin `http://localhost:3001` with credentials. Add only trusted deployment origins, such as `https://jutionck.com`, to the production project.

### Checks and production build

| Command | Purpose |
| --- | --- |
| `pnpm test` | Run regression tests with mocked content |
| `pnpm lint` | Check the code with ESLint |
| `pnpm exec tsc --noEmit` | Check TypeScript types |
| `pnpm build` | Build the production site using published Sanity data |
| `pnpm start` | Serve the production build locally on port 3000 by default |

The build needs network access to Sanity and Google Fonts. The connected Vercel project deploys pushes to `main`. For a separate deployment, configure the environment variables in Vercel and update the public origin in [lib/site.mjs](lib/site.mjs).

## Content and Sanity

| Content | Source of truth |
| --- | --- |
| Author, biography, avatar, and social links | **Profile** in Studio |
| Site name, social preview override, and verification metadata | **Site Settings** in Studio |
| Blog archive introduction | **Homepage Copy** in Studio |
| Articles, slugs, categories, images, and SEO overrides | **Blog Post** in Studio |
| Featured products and their structured data | [lib/products.ts](lib/products.ts) and [public/products](public/products) |
| Homepage introduction and teaching section | [Homepage component](app/%28public%29/page.tsx) |

The Studio configuration lives in [sanity.config.ts](sanity.config.ts). The [schemas](sanity/schemaTypes) define the editor fields. Public pages and feeds use [shared readers](sanity/lib/content.ts) and [GROQ queries](sanity/lib/queries.ts).

### Publishing and cache refresh

Next.js caches tagged Sanity reads for one hour. To refresh content sooner, configure a Sanity webhook for the production dataset.

| Setting | Value |
| --- | --- |
| Method and endpoint | `POST https://jutionck.com/api/revalidate` |
| Triggers | Create, update, and delete on published documents |
| Projection | `{"_type": _type, "slug": slug.current}` |
| Secret | Match the server-only `SANITY_REVALIDATE_SECRET` in Vercel |

The [webhook handler](app/api/revalidate/route.ts) verifies the signature before marking matching cache tags stale. The next visit can receive the previous version while the cache refreshes in the background. RSS and `llms.txt` share the post and profile tags.

### Environment and data safety

- Treat all `NEXT_PUBLIC_*` variables and published fields in a public dataset as public. Keep credentials out of Sanity documents, Git, and client-side code.
- Only the webhook needs `SANITY_REVALIDATE_SECRET`. The website and embedded Studio do not need a write token.
- The optional Sanity CLI configuration reads `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET`. Set them to match your own project when using the CLI.
- The [legacy seed script](scripts/migrate-to-sanity.ts) contains sample content and can **replace documents with matching IDs**. It is not part of installation. Use `pnpm migrate:sanity --dry-run` to preview its actions. Only use a dedicated `SANITY_API_WRITE_TOKEN` for an intentional import into a new, empty dataset.
- Report a suspected credential leak [privately](https://jutionck.com/contact). Do not paste credentials into a public issue.

## SEO and generative engine optimization (GEO)

Each public page has a canonical URL and social metadata. Article cards use PNG previews from Sanity. Pages without a configured image can use the [default social card](https://jutionck.com/social.png). Search results and empty category archives use `noindex`. Populated archives retain their own canonical URLs.

The [JSON-LD components](components/structured-data.tsx) connect the author, website, projects, and articles through stable identifiers. The About page identifies the author with `ProfilePage`. Article pages use `BlogPosting` and `BreadcrumbList`. Blog archives describe the posts visible on each page with `CollectionPage` and `ItemList`.

The interface uses English. [Article language metadata](lib/article-language.ts) currently maps the Indonesian post by slug and defaults to English. Update this mapping when adding Indonesian articles or changing their slugs.

| Endpoint | What it provides |
| --- | --- |
| [robots.txt](https://jutionck.com/robots.txt) | Public crawl rules and the sitemap location |
| [sitemap.xml](https://jutionck.com/sitemap.xml) | Main pages and published article URLs with modification dates for articles |
| [rss.xml](https://jutionck.com/rss.xml) | RSS 2.0 feed with article titles, summaries, links, and publication dates |
| [llms.txt](https://jutionck.com/llms.txt) | Experimental Markdown directory of the profile, writing, and projects |

Selected crawlers receive metadata in the HTML head. These signals help readers and crawlers discover content. Search engines and AI services decide what to index or cite.

## Author

**Jution Candra Kirana** · [GitHub](https://github.com/jutionck) · [LinkedIn](https://linkedin.com/in/jutionck) · [Contact](https://jutionck.com/contact)
