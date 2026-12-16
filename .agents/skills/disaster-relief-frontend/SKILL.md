---
name: disaster-relief-frontend
description: >-
  Guides React, Vite, JavaScript, and CSS frontend development for the
  Volunteer Disaster Relief Coordination System. Use when building pages,
  reusable components, API service modules, auth context, or frontend tests.
---

# Disaster Relief Frontend Skill

## Stack & Structure
- React + Vite + plain CSS (`src/styles/`), JavaScript (`.jsx`/`.js`).
- Folders under `frontend/src/`: `assets/`, `components/`, `pages/`, `layouts/`, `services/`, `hooks/`, `styles/`, `context/`, `utils/`.

## UI & Integration Rules
1. **Emergency-Management Visual System:** Clean, high-contrast operational dashboard palette (deep slate navigation, crisp neutral surfaces, clear semantic status badges for `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, and accessible contrast).
2. **Responsive Layouts:** Every public page and role dashboard (`Admin`, `Volunteer`, `Relief Coordinator`) must adapt cleanly across desktop, tablet, and mobile viewports using CSS Grid/Flexbox and collapsible sidebar navigation.
3. **Real API Integration:** Use centralized fetch/API client in `src/services/api.js` attaching the JWT token (`Authorization: Bearer <token>`) and handling `401`/`403`/validation errors gracefully.
4. **No Fake UI:** Every button, filter, modal, form, and chart must trigger real backend calls or real client-side state derived from live API responses.
5. **Testing:** Verify form validation, role-based navigation guards, API error states, and component behavior with Vitest + React Testing Library before committing.
