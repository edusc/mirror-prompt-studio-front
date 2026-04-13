# Copilot Instructions - Frontend (Angular)

## Stack and Conventions
- Use Angular standalone components and typed services/models.
- Keep page-level features under `src/app/pages` and reusable logic under `src/app/core`.
- Keep HTML/SCSS/TS split per component.

## UI and Theming
- Respect existing dark theme tokens and Material customizations.
- Prefer CSS variables already defined in `src/styles.scss`.
- Preserve accessibility states (focus, contrast, keyboard navigation).

## Performance
- Prefer lazy loading for routes and heavy dependencies.
- Avoid unnecessary Angular Material imports in standalone components.
- Keep bundle impact in mind for any new dependency.

## API Integration
- Use existing core services (`ApiService`, `SessionService`, `PersonaService`, `AgentSocketService`).
- Maintain current backend contract for sessions, iterations, and insights.
- Handle loading and error states in UI flows.

## Code Quality
- Keep changes minimal and focused.
- Avoid unrelated visual or architectural refactors in the same patch.
- Ensure production build passes before finalizing changes.
