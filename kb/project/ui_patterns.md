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
- **Glassmorphism**: `bg-white/70 dark:bg-gray-950/70 backdrop-blur-lg border border-white/20`
- **Gradients**: `bg-gradient-to-r from-indigo-600 to-purple-600`
- **Shadows**: `shadow-2xl` for cards, `shadow-lg` for elevated elements
- **Smooth Transitions**: `transition-all duration-300` for interactions

## Component Patterns

### Buttons
- Primary: `bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:scale-105 transition-all`
- Secondary: `border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800`
- Ghost: `hover:bg-gray-100 dark:hover:bg-gray-800`
- Consistent padding: `px-6 py-3` for default, `px-8 py-4` for large

### Cards
- `bg-white/70 dark:bg-gray-950/70 backdrop-blur-lg`
- `border border-white/20 dark:border-gray-800/50`
- `shadow-2xl rounded-3xl p-6 sm:p-10`
- Hover: `hover:shadow-3xl hover:scale-[1.02] transition-all`

### Forms
- Input: `rounded-2xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500`
- Labels: `text-sm font-medium text-gray-700 dark:text-gray-300`
- Helper text: `text-xs text-gray-500 dark:text-gray-400`

### Typography
- Headings: `text-4xl font-extrabold tracking-tight`
- Gradient text: `bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent`
- Body: `text-gray-900 dark:text-gray-100`
- Muted: `text-gray-500 dark:text-gray-400`

## Icons
- Use `lucide-react` for all icons
- Consistent sizing: `size={20}` for inline, `size={24}` for buttons, `size={32}` for headings
- Color: Match text color or use accent colors

## Interactive States
- Hover: Scale, color change, shadow increase
- Active: Slight scale down `active:scale-95`
- Focus: Ring with `focus-visible:ring-2 focus-visible:ring-offset-2`
- Disabled: `opacity-50 cursor-not-allowed`

## NO PLACEHOLDERS
- Never use placeholder text like "Coming soon" or "TODO"
- Never use placeholder images or empty states without design
- Always implement full functionality and design
