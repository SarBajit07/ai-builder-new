---
KB-VERSION: 1.0.0
PRIORITY: 95
SCOPE: global
LAST-UPDATED: 2026-01-27
---

# Architecture Patterns

## Component Structure
- Separate concerns: presentation components vs container components
- Keep components small and focused (< 200 lines)
- Extract reusable logic into custom hooks
- Use composition over inheritance

## File Organization
- Group related files by feature, not by type
- Keep related files close in the directory structure
- Use index files for clean exports

## State Management
- Use local state by default
- Lift state only when necessary for sharing
- Consider server state vs client state separation
- Minimize state duplication

## Data Flow
- Unidirectional data flow
- Props down, events up
- Avoid prop drilling beyond 2-3 levels
- Use context for truly global state only

## Performance
- Lazy load heavy components
- Memoize expensive calculations
- Avoid premature optimization
- Profile before optimizing
