---
KB-VERSION: 1.0.0
PRIORITY: 90
SCOPE: domain/dashboards
LAST-UPDATED: 2026-02-01
---

# Dashboard & SaaS Domain Patterns

## Layout Patterns
- **Sidebar Navigation**: Fixed or collapsible, with active state highlighting and group headers.
- **Top Bar**: Search, notifications, and user profile dropdown.
- **Stats Overview**: A "grid of 4" cards showing key metrics (Revenue, Users, etc.) with trend indicators.

## Data Display
- **Data Tables**: Paginated, sortable, with row actions (Edit/Delete) and status badges.
- **Charts**: Use `recharts` for clean, interactive data visualization (Line, Bar, Pie).
- **Empty States**: Helpful illustrations and clear CTAs when no data is present.

## Feature Components
- **User Management**: Role-based views, invited users list, and permission toggles.
- **Settings**: Categorized forms (General, Profile, Billing) with save confirmation.
- **Activity Feed**: Chronological list of events with icons.

## UX Principles
- **Density**: Balance information density with whitespace to avoid overcrowding.
- **Loading States**: Scaffolding/Skeletons for tables and charts.
- **Quick Actions**: Prominent buttons for common tasks (e.g., "Create New Project").
