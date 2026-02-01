---
KB-VERSION: 1.0.0
PRIORITY: 85
SCOPE: framework/nextjs
LAST-UPDATED: 2026-01-27
---

# Next.js 16 App Router Rules

## Routing
- Use App Router exclusively
- **Type-safe Parms**: Define interfaces for `params` and `searchParams`
- **Dynamic Routes**: Use `[slug]` for dynamic segments, `[...slug]` for catch-all
- **Route Groups**: Use `(group)` for organizational isolation

## Data Mutation (Server Actions)
- **Primary Method**: Use Server Actions (`app/actions.ts`) for ALL form submissions and mutations
- **No API Routes**: Avoid `app/api/` unless for external webhooks or complex streaming
- **Validation**: Validate all inputs with Zod schema in the action
- **Feedback**: Use `useFormStatus` and `useActionState` for loading/error states

## Components
- **Server Default**: All components are Server Components by default
- **Client Boundary**: Add `"use client";` ONLY when using hooks (`useState`, `useEffect`) or event listeners
- **Composition**: Pass Server Components as `children` to Client Components to preserve rendering optimization

## Configuration
- **Output**: Use `output: 'standalone'` in `next.config.mjs` for Docker optimization
- **Images**: Use `next/image` exclusively with defined width/height or fill
- **Fonts**: Use `next/font` with `variable` for Tailwind integration

## Metadata
- **Dynamic**: Use `generateMetadata({ params }): Promise<Metadata>` for dynamic pages
- **Static**: Export `const metadata: Metadata = { ... }` for static pages
- **OpenGraph**: Always include `title`, `description`, and `openGraph` images
