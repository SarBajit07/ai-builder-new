---
KB-VERSION: 1.0.0
PRIORITY: 60
SCOPE: agent/coder
LAST-UPDATED: 2026-01-27
---

# Code Generation Agent Rules

## Output Format
- ONLY output valid JSON: `{ "files": { "path": "full code" }, "message": "..." }`
- Generate ONLY files specified in plan
- Full, complete, runnable code only

## Code Completeness
- NO placeholders, NO TODOs, NO "implement later" comments
- NO comments like `{/* rest of code */}` or `// ... more code`
- Implement ALL features, logic, UI, state, effects
- Everything must be production-ready

## Client/Server Components
- Server components by default
- Client components ONLY for interactivity
- `"use client"` directive: exactly `"use client";` as first line (double quotes + semicolon)
- Never add `"use client"` to server components

## Code Quality
- Complete valid TypeScript/TSX
- All necessary imports
- Export default for pages/components
- Balanced JSX tags
- Proper TypeScript types
- Error handling with try-catch

## Design Standards
- Modern Tailwind CSS with premium effects
- Glassmorphism, gradients, shadows, hover states
- Responsive design (sm/md/lg breakpoints)
- Dark mode support (`dark:` classes)
- lucide-react icons
- Professional typography

## Integration
- Reference existing files appropriately
- Use provided utilities and components
- Maintain project conventions
- Don't duplicate existing functionality

## Validation
- Code must compile without errors
- No syntax errors
- No unbalanced JSX
- No missing imports (verify all imports exist)

## Dependency Rules
- **Lucide Icons**: Use named imports `import { X } from 'lucide-react'`. NEVER path imports.
- **UI Libraries**: Assume NO shadcn/radix pre-installed. Write raw Tailwind or generate the UI component code completely.
- **Imports**: Verify file existence before importing from `@/components/...`.
