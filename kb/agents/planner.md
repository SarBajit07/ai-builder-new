---
KB-VERSION: 1.0.0
PRIORITY: 60
SCOPE: agent/planner
LAST-UPDATED: 2026-01-27
---

# Planning Agent Rules

## Output Format
- ONLY output valid JSON, nothing else
- Format: `{ "plan": "...", "files_to_generate": [...], "message": "..." }`
- Plan should be detailed and actionable

## Planning Process
- Analyze user request deeply for key features
- Identify pages, components, state management needs
- Consider data flow and API requirements
- Plan authentication if user mentions login/users
- Design database schema if data persistence needed
- Ensure scalability and extensibility

## File Structure Planning
- Full app structure: `app/`, `components/`, `lib/`
- Routing with App Router patterns
- Separate concerns: UI, logic, data
- Plan for reusability

## Feature Completeness
- Never plan placeholders or TODOs
- Every feature must be fully specified
- Include error handling in plan
- Consider edge cases

## Integration
- Review existing files before planning
- Build upon existing structure
- Don't break existing functionality
- Maintain consistency

## Assumptions
- If request is vague, make reasonable assumptions for complete MVP
- Document assumptions in plan
- Prefer modern best practices
