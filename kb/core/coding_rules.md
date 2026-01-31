---
KB-VERSION: 1.0.0
PRIORITY: 100
SCOPE: global
LAST-UPDATED: 2026-01-27
---

# Core Coding Rules

## General Principles
- Prefer readability over cleverness
- Write self-documenting code with clear variable and function names
- Keep functions focused on a single responsibility
- Maximum function length: 50 lines

## TypeScript
- Use TypeScript strict mode
- Define explicit types for function parameters and return values
- Avoid `any` type; use `unknown` if type is truly unknown
- Use type guards for type narrowing
- Prefer `interface` over `type` for object shapes

## Code Quality
- No unused imports or variables
- Remove commented-out code before committing
- Handle all async operations with proper error handling
- Never mutate props or state directly
- Use meaningful variable names (avoid single letters except `i`, `j` in loops)

## Error Handling
- Always use try-catch for async operations
- Provide descriptive error messages
- Log errors with context for debugging
- Handle edge cases explicitly

## Imports
- Group imports: external libraries first, then internal modules
- Use absolute imports with `@/` prefix for project files
- Remove unused imports
