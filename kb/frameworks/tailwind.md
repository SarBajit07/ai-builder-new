---
KB-VERSION: 1.0.0
PRIORITY: 75
SCOPE: framework/tailwind
LAST-UPDATED: 2026-01-27
---

# Tailwind CSS Conventions

## Utility-First Approach
- Use utility classes instead of custom CSS
- Compose utilities to build designs
- Extract repeated patterns into components, not @apply
- Use `cn()` utility from `@/lib/utils` for conditional classes

## Responsive Design
- Mobile-first approach (base styles are mobile)
- Use breakpoint prefixes: `sm:`, `md:`, `lg:`, `xl:`, `2xl:`
- Stack elements vertically on mobile, horizontally on desktop

## Dark Mode
- Always support dark mode with `dark:` prefix
- Use semantic color tokens (e.g., `bg-background`, `text-foreground`)
- Test both light and dark themes

## Spacing & Sizing
- Use consistent spacing scale (4px increments)
- Prefer: `p-4`, `px-6`, `py-2`, `gap-4`, `space-y-4`
- Use `w-full`, `h-full` for full dimensions
- Use `max-w-*` for content width constraints

## Colors
- Use color palette with opacity modifiers: `bg-blue-500/50`
- Semantic colors from theme: `bg-primary`, `text-muted-foreground`
- Gradients: `bg-gradient-to-r from-blue-500 to-purple-600`

## Effects & Interactions
- Hover states: `hover:bg-gray-100`, `hover:scale-105`
- Transitions: `transition-all duration-300`
- Shadows: `shadow-lg`, `shadow-2xl`
- Borders: `border`, `rounded-lg`, `rounded-2xl`

## Modern UI Effects
- Glassmorphism: `bg-white/70 dark:bg-gray-950/70 backdrop-blur-lg`
- Card styling: `border border-white/20 shadow-2xl rounded-2xl`
- Button gradients: `bg-gradient-to-r from-indigo-600 to-purple-600`
