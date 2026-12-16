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

## Local editorial planning

Run from the repository root using the public Sanity settings above or exported environment variables.
The three commands below query published posts anonymously and print Markdown to stdout.
They never write to Sanity, call an AI provider, or run during builds. No API keys are needed.

```sh
pnpm content:audit          # Inventory, tags, excerpts and Markdown headings
pnpm content:topics         # Ranked ideas and possible overlap
pnpm content:brief          # First idea without a likely duplicate
pnpm content:brief probes   # Specific topic ID from the backlog
mkdir -p .content-reports
pnpm --silent content:brief probes > .content-reports/probes.md
```

The editable backlog in `scripts/content/topics.ts` reflects the December 2026 audit.
Keywords and priorities are editorial estimates. There is no live Search Console feed.
A title or slug covering at least 80% of the keyword tokens triggers **REVIEW EXISTING**
and suppresses the outline. Partial title matches, headings and literal topic signals flag
**CHECK SCOPE** for manual review. **CANDIDATE** means no heuristic match.
Check synonyms, drafts, sources and evidence before writing. The CLI cannot verify these.
For a local dependency store mismatch, run `node --import tsx scripts/content/cli.ts brief probes`
with dependencies already installed.

### Optional Claude semantic review

Disabled by default. Only `content:semantic` can send a request. Set `JUTIONCK_ANTHROPIC_API_KEY`
in the ignored `.env.local` file. This value takes precedence over the same variable in the shell.
The CLI ignores the general `ANTHROPIC_API_KEY` even when the project key is missing. Never use a public prefix or commit a key.
Use a one-command opt-in after checking your credit expiry and billing settings.

```sh
CONTENT_CLAUDE_ENABLED=true pnpm content:semantic probes
```

One topic per invocation. Claude Haiku 4.5 receives the proposed keyword, question,
evidence requirements, language and indexed excerpts, titles and headings of public posts.
The script maps indexes back to slugs locally. Review the JSON verdict (NEW, REFINE or UPDATE),
reason, coverage gap and proposed angle manually. It does not override local duplicate checks,
generate an article or publish anything. Use `pnpm content:brief probes` for the local workflow without Claude.

- Up to 3 attempts per Jakarta day and 50 US cents reserved per calendar month.
  Lower these via `CONTENT_CLAUDE_DAILY` and `CONTENT_CLAUDE_MONTHLY_CENTS` (whole numbers, zero blocks calls).
- Each attempt reserves 2 cents before sending, including errors. No retries. Timeout 30 seconds.
  The request is capped at 12,000 UTF-8 bytes and output at 800 tokens. Oversized archives are rejected.
- Estimates assume [standard prices](https://platform.claude.com/docs/en/about-claude/pricing)
  of $1 per million input tokens and $5 per million output tokens, with a 16,000 input token allowance.
  Local reservations are not a billing guarantee. Other machines and API clients have separate usage.
- Keep the reservation files under `~/.jutionck-content/claude/YYYY-MM` intact. A lock blocks concurrent
  reservations. If interrupted, check no process is active before removing a stale empty lock directory.
- Calls stop on 1 April 2027 at midnight Jakarta time. Review the model, pricing and credit validity before extending.

#### Structured analysis

The semantic command requests [structured JSON](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
and validates the five required fields locally. It accepts plain JSON or one complete Markdown
code block with a JSON label or no label. Extra prose, unknown fields, duplicate or invalid
article indexes and updates without a matching article fail validation. There is no repair call
or automatic retry. A successful HTTP status alone does not mean the analysis was accepted.

#### Claude diagnostics

Each reserved attempt writes a local JSON summary beside its reservation file.
Inspect the latest entry in `~/.jutionck-content/claude/YYYY-MM/` before deciding whether to run again.
The summary records the topic ID, model, timestamp, outcome, reservation and, when available,
HTTP status, validated request ID, token counts and estimated cost. Missing usage means unknown cost.
It excludes prompts, generated text, keys and raw provider errors. A missing summary does not release a reservation.

| Diagnostic | What to check |
|---|---|
| AUTHENTICATION / PERMISSION | Credential and workspace access |
| BILLING / SPEND_LIMIT / RATE_LIMIT | Credits, organization budget or usage limits |
| INVALID_REQUEST / NOT_FOUND | Model availability, endpoint and parameters |
| NETWORK / TIMEOUT / OVERLOADED | Connectivity and provider status before any manual retry |
| OUTPUT_TRUNCATED / MODEL_REFUSAL | Output limit or model stop reason |
| INVALID_RESPONSE_JSON / INVALID_MODEL_JSON / INVALID_SCHEMA | HTTP response format, generated JSON or editorial fields respectively |

See [Anthropic API errors](https://platform.claude.com/docs/en/api/errors) for provider status codes.

## Manual editorial workflow

Open [Generate Content Brief](https://github.com/jutionck/jutionck.com/actions/workflows/content-brief.yml),
select **Run workflow** on `main`, choose a topic and leave Claude unchecked for a free local analysis.
Only the repository owner can run the job. Download the `content-brief-…` artifact within seven days.
It contains `brief.md` and `brief.json`. The JSON includes the editorial seed and optional semantic
analysis (`null` when disabled). Treat both files as public. Review the verdict before drafting.
The workflow reads published Sanity data anonymously and cannot publish content.

For paid analysis, enable the Claude checkbox. The `content-brief` environment restricts the
project key to main. Jobs run serially. Each paid attempt first uploads a `claude-slot-…` marker
retained for 45 days. Keep these artifacts and runs intact for the entire month. Deleting them
can reset usage counts. Limits are three attempts per Jakarta day and 25 per month ($0.50 reserved).
The December 2026 opening balance includes the three local attempts from December 16.
Further local CLI runs use a separate budget. The same April 1, 2027 cutoff applies.
No scheduled trigger, Claude retry or website deployment is part of the workflow.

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

For a new dataset, sign in to Studio and publish **Site Settings**, **Profile**, and **Homepage Copy**. Add articles under **Blog Post**. If you connect an existing dataset, the site reads its published content directly.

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
- Report a suspected credential leak [privately](https://jutionck.com/contact). Do not paste credentials into a public issue.

## SEO and generative engine optimization (GEO)

Each public page has a canonical URL and social metadata. Article cards use PNG previews from Sanity. Pages without a configured image can use the [default social card](https://jutionck.com/social.png). Search results and category filters use `noindex, follow`. Each unfiltered blog page remains indexable with its own canonical URL. Redirects preserve tracking parameters, which stay out of canonical URLs.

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
