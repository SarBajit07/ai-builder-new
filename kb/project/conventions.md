---
KB-VERSION: 1.0.0
PRIORITY: 70
SCOPE: project/ai-builder
LAST-UPDATED: 2026-01-27
---

# AI Builder Project Conventions

## File Naming
- Components: PascalCase (e.g., `ChatPanel.tsx`)
- Utilities: camelCase (e.g., `formatDate.ts`)
- API routes: lowercase with hyphens (e.g., `route.ts`)
- UI components: lowercase (e.g., `button.tsx`, `card.tsx`)

## Import Aliases
- Use `@/` for absolute imports from project root
- Example: `import { Button } from '@/components/ui/button'`

## Component Structure
- UI components in `components/ui/`
- Feature components in `components/[feature]/`
- Layout components in `components/layout/`
- Shared utilities in `lib/`

## API Conventions
- All API routes in `app/api/`
- Use standard HTTP methods: GET, POST, PUT, DELETE
- Return JSON with consistent structure: `{ success: boolean, data?: any, error?: string }`
- Handle errors with try-catch and return proper status codes

## Database
- Use Prisma for database access
- Models defined in `prisma/schema.prisma`
- Database client exported from `@/lib/db`

## Authentication
- NextAuth.js for authentication
- Session management with JWT
- Protected routes check session in middleware or component
