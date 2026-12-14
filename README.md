# Jution Candra Kirana - Personal Website & Portfolio

A modern, responsive personal website and blog built with Next.js 16 and Tailwind CSS v4. This project serves as a professional portfolio and content platform for Jution Candra Kirana, a Full-stack Developer and Tech Educator.

## 🚀 Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router)
- **CMS:** [Sanity](https://www.sanity.io/) (embedded Studio at `/studio`)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Fonts:** DM Sans, Lora, Caveat and Geist Mono for code
- **Package Manager:** pnpm

## ✨ Features

- **Modern Landing Page:** Selected projects and teaching, with profile links and recent writing from Sanity.
- **Blog System:** Markdown-based blog with listing and detail pages, per-post SEO metadata, and a dynamic sitemap.
- **Theme System:** System-aware light and dark mode support with reduced-motion support.
- **Responsive Design:** Fully optimized for mobile, tablet, and desktop.
- **Performance:** Optimized with Next.js Speed Insights and Analytics.

## 🛠️ Getting Started

### Prerequisites

- Node.js (v22.12 or higher)
- pnpm (recommended) or npm/yarn

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/jutionck/jutioncandrakirana.site.git
   cd jutioncandrakirana.site
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables — copy the Sanity project ID/dataset and tokens into `.env.local` (see [Content Management](#-content-management-sanity) below).

### Development

Run the development server:

```bash
pnpm dev
```

Open [http://localhost:3001](http://localhost:3001) with your browser to see the result.

### Build

To build the application for production:

```bash
pnpm build
```

To start the production server:

```bash
pnpm start
```

## 📂 Project Structure

```
├── app/
│   ├── (public)/       # Public pages, shared navigation, footer and site metadata
│   │   ├── (pages)/    # About, contact and legal pages
│   │   ├── blog/       # Archive and articles, sharing the homepage editorial layout
│   │   └── page.tsx    # Homepage sections
│   ├── api/revalidate/ # Signed Sanity webhook
│   ├── studio/         # Embedded Sanity Studio with separate metadata
│   ├── globals.css     # Tailwind imports, global rules and component utilities
│   └── layout.tsx      # Document, fonts, theme provider and analytics
├── components/         # Shared controls, structured data and article components
├── lib/
│   ├── site.mjs        # Public origin and article URLs
│   └── metadata.ts     # Site, page and article metadata helpers
├── sanity/
│   ├── lib/            # Content readers, result types, GROQ queries and client
│   └── schemaTypes/    # Sanity documents
├── scripts/            # One-off migration tooling
├── styles/tokens.css   # Editorial colors and code typography
├── tests/              # Regression tests run with pnpm test
└── public/             # Static assets and favicons
```

The `(public)` route group does not change public URLs. Page components read through `sanity/lib/content.ts`. Shared reads use React's request-scoped cache. Next.js keeps tagged results for an hour, and the webhook can mark them stale earlier. Match new cache tags to the document type sent by Sanity.

## ✏️ Content Management (Sanity)

The homepage uses Sanity for the profile, contact links and latest writing. Its introduction and selected products live in `app/(public)/page.tsx`, with local assets under `public/products`. Sanity retains the previous homepage copy, portfolio entries and social images. The public origin in `lib/site.mjs` takes precedence over the historical Sanity site URL. The previous domain must reach this deployment or have an equivalent permanent redirect at its own host. Preserve paths and query strings when configuring it.

### Setup

1. Create a free project at [sanity.io/manage](https://www.sanity.io/manage) (no CLI login needed).
2. Copy `.env.local` values from your project:
   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=
   NEXT_PUBLIC_SANITY_DATASET=production
   NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01
   SANITY_STUDIO_PROJECT_ID=       # same as NEXT_PUBLIC_SANITY_PROJECT_ID
   SANITY_STUDIO_DATASET=production
   SANITY_API_WRITE_TOKEN=          # Editor-role token, manage.sanity.io > API > Tokens — used only by the seed script, never exposed client-side
   SANITY_REVALIDATE_SECRET=        # any random string — used to verify the webhook below
   ```
3. Seed only a new, empty dataset. The script replaces documents with matching IDs and can overwrite published edits.
   ```bash
   pnpm migrate:sanity            # writes to Sanity
   pnpm migrate:sanity --dry-run  # preview only, no writes
   ```
4. Edit content at `/studio` (e.g. `http://localhost:3001/studio` in dev).

### Editing content

Studio has three singleton documents (**Site Settings**, **Profile**, **Homepage Copy**) plus collections for **Blog Post**, **Stat**, **Skill Category**, **Portfolio Project**, **Experience**, **Education**, and **Certification**. The public site refreshes this content through the tagged cache described above.

### On-demand revalidation (webhook)

The webhook marks matching data stale. The next visit may receive the previous result while Next.js refreshes it in the background.

1. In manage.sanity.io → API → Webhooks, add a webhook:
   - URL: `https://<your-domain>/api/revalidate`
   - Trigger on: Create, Update, Delete — all document types
   - HTTP method: `POST`
   - Projection: `{"_type": _type, "slug": slug.current}`
   - Secret: same value as `SANITY_REVALIDATE_SECRET`
2. Also add your production domain, `http://localhost:3001`, and `https://*.vercel.app` to CORS Origins in the same project (needed for the Studio to talk to the API from those hosts).

## 👤 Author

**Jution Candra Kirana**

- Website: [jutionck.com](https://jutionck.com)
- GitHub: [@jutionck](https://github.com/jutionck)
- LinkedIn: [Jution Candra Kirana](https://linkedin.com/in/jutionck)

## 📄 License

This project is open source and available under the [MIT License](LICENSE).