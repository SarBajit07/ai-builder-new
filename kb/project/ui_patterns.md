---
KB-VERSION: 1.0.0
PRIORITY: 65
SCOPE: project/ui
LAST-UPDATED: 2026-01-27
---

# Premium UI/UX Patterns

## Design Principles
- **Premium First**: Every component should feel polished and professional
- **Visual Hierarchy**: Clear distinction between primary, secondary, tertiary elements
- **Consistency**: Use design tokens and reusable components
- **Responsiveness**: Mobile-first, works beautifully on all screen sizes

## Modern Effects
- **Glassmorphism**: `backdrop-blur-md bg-white/70 dark:bg-gray-950/70 border border-white/20 dark:border-gray-800/50`
- **Gradients (Brand)**: `bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600`
- **Gradients (Subtle)**: `bg-gradient-to-b from-transparent to-gray-50/50 dark:to-gray-900/50`
- **Shadows**: `shadow-xl shadow-indigo-500/10` (colored shadows)
- **Soft Border**: `border border-gray-200/50 dark:border-gray-800/50`

## Animation & Micro-interactions
- **Entry**: `animate-in fade-in slide-in-from-bottom-4 duration-500`
- **Hover Card**: `hover:scale-[1.02] hover:shadow-2xl transition-all duration-300 ease-out`
- **Click**: `active:scale-[0.98] transition-transform`
- **Shimmer**: Use `animate-pulse` or custom shorthand `animate-shimmer`

## Component Patterns

### Buttons
- **Primary**: `h-10 px-6 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition-all shadow-lg shadow-primary/20`
- **Outline**: `h-10 px-6 rounded-full border border-input hover:bg-accent hover:text-accent-foreground`
- **Ghost**: `h-10 px-4 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-sm font-medium`

### Cards
- **Base**: `rounded-3xl p-6 sm:p-8 bg-card text-card-foreground border shadow-sm`
- **Interactive**: `cursor-pointer hover:border-primary/50 transition-colors group relative overflow-hidden`

### Typography (Inter/Geist)
- **H1**: `text-4xl sm:text-5xl font-extrabold tracking-tight`
- **H2**: `text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100`
- **Gradient Text**: `bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-600`

## Icons
- **Library**: `lucide-react` (stroke-width={1.5} for elegance)
- **Import**: `import { IconName } from 'lucide-react'` (Named imports ONLY)
- **FORBIDDEN**: `import Icon from 'lucide-react/icons/icon-name'` (Path imports cause build errors)
- **Sizing**: `w-4 h-4` (sm), `w-5 h-5` (d), `w-6 h-6` (lg)

## UI Components (Shadcn/Generative)
- **No Assumptions**: Do NOT import from `@/components/ui/*` unless you have explicitly generated that file.
- **Self-Contained**: If you need a Button, write a Tailwind `<button>` or generate the full `Button.tsx` component first.
- **Paths**: Use standard `@/components/` alias.

## DATA DISPLAY
- **Empty States**: Must include icon, title, description, and action button.
- **Loading**: Use Skeletons (`components/ui/skeleton`), never text "Loading..."

## NO PLACEHOLDERS
- **Images**: Use `https://placehold.co/600x400` or generated gradients if needed temporarily.
- **Copy**: Use realistic data (e.g., "Acme Corp" not "Company Name").
- **Function**: Click handlers must verify auth or log "Not implemented" via toast.
