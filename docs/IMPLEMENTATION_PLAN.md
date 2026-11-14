# Libarium Frontend Redesign - Implementation Plan

## Objective

Rebuild the entire frontend while preserving the existing backend functionality.

The redesign must faithfully implement the official design references without altering application logic.

Frontend and backend should remain loosely coupled so visual changes never break business logic.

---

# Implementation Order

## Phase 1 — Design System

Build reusable UI components before building pages.

Components include:

- Button
- IconButton
- Input
- Search Bar
- Card
- Section Header
- Navigation Bar
- Footer
- Book Card
- Community Card
- Discussion Card
- Quote Card
- Bookshelf
- Avatar Group
- Progress Bar
- Timeline
- Modal
- Tabs
- Dropdown
- Tooltip
- Skeleton Loader

Goal:
A reusable component library that matches the design references.

---

## Phase 2 — Core Pages

Implement in this exact order:

1. Landing
2. Discover
3. Book Details
4. Reader
5. Community Discovery
6. Community Detail
7. My Library

Do not skip pages.

Complete one page before beginning the next.

---

## Phase 3 — Shared Layout

Create:

- Global Navigation
- Footer
- Shared spacing system
- Typography system
- Color palette
- Responsive container
- Animation utilities

---

## Phase 4 — Backend Integration

Reconnect existing functionality.

Includes:

Authentication

Book Search

Book Saving

Communities

Messages

Reading Progress

Bookmarks

Highlights

Notes

User Profile

Search

Notifications

Do not modify backend APIs unless necessary.

---

## Phase 5 — Polish

Improve:

Hover animations

Page transitions

Loading skeletons

Empty states

Responsive layouts

Accessibility

Performance

Dark mode support (future)

---

## Phase 6 — AI

Implement the Reading Companion.

Features:

Explain passage

Historical context

Vocabulary

Character map

Discussion prompts

Chapter summary

AI should remain contextual.

Never become the primary interface.

---

## Phase 7 — Ambient Reading

Implement after everything else works.

Possible environments:

Rain

Fireplace

Library

Forest

Cafe

Ocean

Night

Wind

Future Spotify integration.

---

# Engineering Rules

Never redesign.

Never simplify the layouts.

Do not replace editorial layouts with generic dashboards.

Reuse components whenever possible.

Minimize duplicate code.

Maintain clean architecture.

Separate UI from business logic.

---

# Definition of Done

Every reference page has been recreated accurately.

Backend functionality remains intact.

Application is responsive.

Animations are polished.

Performance is optimized.

The experience feels premium and consistent across every page.