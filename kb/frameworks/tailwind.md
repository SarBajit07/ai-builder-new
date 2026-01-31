---
KB-VERSION: 1.0.0
PRIORITY: 75
SCOPE: framework/tailwind
LAST-UPDATED: 2026-01-27
---

## Tailwind CSS v4 (Standard)
- **CRITICAL**: Tailwind v4 uses CSS variables and `@theme` blocks instead of `tailwind.config.js`.
- Always include the following in `app/globals.css`:
```css
@import "tailwindcss";

@theme {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-border: var(--border);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-input: var(--input);
  --color-ring: var(--ring);
}

:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --border: oklch(0.922 0 0);
  /* ... other variables ... */
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --border: oklch(1 0 0 / 10%);
}
```
- **Utility Approach**: Use `border-border`, `bg-background`, `text-primary` etc. sparingly only if the theme variables are defined.
- **Glassmorphism**: Use `bg-white/10 backdrop-blur-md border border-white/20`.
- **Animations**: Use `animate-in`, `fade-in`, `zoom-in` (requires `tw-animate-css`).
