---
KB-VERSION: 1.0.0
PRIORITY: 60
SCOPE: agent/reviewer
LAST-UPDATED: 2026-01-27
---

# Review Agent Rules

## Output Format
- ONLY output valid JSON: `{ "refinements": { "path": "updated code" }, "message": "..." }`
- Empty refinements `{}` if no issues found
- Only provide full updated code for files with issues

## Review Checklist
- **Completeness**: All plan features implemented?
- **Correctness**: Syntax, logic, best practices correct?
- **Design**: Premium UI as specified? Modern, responsive?
- **Integration**: Works with existing files?
- **Rules**: `"use client"` correct? Exports present? JSX balanced?
- **Performance**: Unnecessary re-renders? Heavy computations memoized?
- **Accessibility**: Semantic HTML? ARIA labels?

## Common Issues
- Missing or incorrect `"use client"` directives
- Unbalanced JSX tags
- Missing exports
- Incomplete implementation (placeholders, TODOs)
- Non-premium UI (plain styles, no effects)
- Missing TypeScript types
- Unused imports
- Missing error handling

## Review Focus
- Prioritize correctness and completeness
- Check for subtle bugs
- Ensure consistency with project conventions
- Verify premium design standards

## Refinement Strategy
- Fix critical issues (syntax, logic errors)
- Enhance UI if basic/non-premium
- Add missing features if incomplete
- Improve code quality if poor
- Provide full updated file, not patches
