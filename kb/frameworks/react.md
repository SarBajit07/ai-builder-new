---
KB-VERSION: 1.0.0
PRIORITY: 80
SCOPE: framework/react
LAST-UPDATED: 2026-01-27
---

# React 19 Patterns

## Hooks Rules
- Only call hooks at the top level
- Only call hooks from React functions
- Use `useState` for simple state
- Use `useReducer` for complex state logic
- Use `useEffect` sparingly; prefer server components when possible
- Clean up effects with return function
- Specify dependencies array correctly

## Common Hooks
- `useState` - Local component state
- `useEffect` - Side effects (DOM updates, subscriptions, timers)
- `useContext` - Consume context
- `useMemo` - Memoize expensive calculations
- `useCallback` - Memoize functions
- `useRef` - Mutable refs and DOM access

## Component Patterns
- Functional components only (no class components)
- Export default for pages, named exports for reusable components
- Use destructuring for props
- Provide prop types with TypeScript interfaces
- Use children prop for composition

## Rendering
- Avoid inline object/array creation in render
- Use keys for lists (stable, unique identifiers)
- Conditional rendering with ternary or &&
- Fragment `<>` for multiple elements without wrapper

## State Updates
- State updates are asynchronous
- Use functional updates when new state depends on old: `setState(prev => prev + 1)`
- Batch state updates automatically
- Never mutate state directly
