---
KB-VERSION: 1.0.0
PRIORITY: 85
SCOPE: framework/nextjs
LAST-UPDATED: 2026-01-27
---

# Next.js 16 App Router Rules

## Routing
- Use App Router exclusively, never Pages Router
- File-based routing in `app/` directory
- Dynamic segments use `[param]` syntax
- Catch-all routes use `[...slug]` syntax
- Use `(groups)` for logical organization without affecting URL
- Parallel routes with `@folder` syntax for layouts

## Components
- Server components by default
- Client components ONLY for interactivity (use `"use client"` directive)
- Place `"use client"` directive at the top of file, exactly: `"use client";`
- Server components can fetch data directly
- Client components receive data via props

## Data Fetching
- Use `async/await` directly in server components
- No need for `getServerSideProps` or `getStaticProps`
- Use `fetch()` with Next.js caching options
- Streaming with `loading.tsx` for instant loading states

## Special Files
- `layout.tsx` - Shared layouts
- `page.tsx` - Route pages
- `loading.tsx` - Loading UI
- `error.tsx` - Error boundaries
- `not-found.tsx` - 404 pages

## Metadata
- Use Metadata API, never `<Head>` component
- Export `metadata` object or `generateMetadata` function
- Include title, description, and Open Graph data

## API Routes
- Prefer server actions over API routes for mutations
- API routes in `app/api/[route]/route.ts`
- Export named functions: GET, POST, PUT, DELETE, PATCH
- Use `NextRequest` and `NextResponse` types

## Imports
- Use `next/server` for server-side utilities
- Use `next/navigation` for client-side routing
- Never import from `next/router` (Pages Router)
