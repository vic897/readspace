# LIBERIUM: COMPLETE REPAIR, STABILIZATION & POLISH PLAN

**Document Version:** 1.0.0-PLANNING  
**Author:** Senior Full-Stack Software Architect, Security Engineer & Technical Lead  
**Date:** November 14, 2026  
**Canonical Product Identity:** **Liberium**  
**Repository Working Directory:** `Z:\projects\library - Copy`  
**Target Plan File:** `LIBERIUM_FINAL_EXECUTION_PLAN.md`  
**Execution Time Budget:** 20–30 Minutes  

---

## 1. EXECUTIVE SUMMARY

This document establishes the definitive, implementation-ready engineering plan to repair, stabilize, and polish **Liberium**. 

Liberium is designed as a calm, distraction-free digital reading platform combining multi-source book discovery (Google Books & Open Library), public-domain full-text reading (Project Gutenberg), dual-inference AI assistance (local Ollama + cloud Groq fallback), and real-time literary discussion communities (Socket.io + MongoDB).

Based on direct source code inspection and verification against `LIBERIUM_TECHNICAL_AUDIT.md`, the platform is functionally rich but suffers from several high-severity security vulnerabilities, critical routing and UI bugs, duplicate message broadcasting, and naming inconsistencies.

### Core Strategic Focus
This plan is tailored for a focused **20–30 minute implementation sprint**. It draws a strict boundary between:
1. **Sprint Scope:** High-impact, zero-regression repairs addressing all critical security flaws, broken core functionality, broken navigation, and canonical branding polish.
2. **Deferred Scope:** Large-scale architectural shifts (such as total sidebar deprecation across legacy pages, full AI streaming overhauls, or large e2e test suites) that would compromise stability or exceed the time budget.

---

## 2. VERIFIED ISSUES MATRIX

All issues below have been verified directly against the active source files.

| ID | Issue Description | Severity / Priority | File Location | Root Cause |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | BOLA / IDOR on Community Messages | **P0 (Critical)** | `src/app/api/messages/[communityId]/route.ts` | `GET` and `POST` routes check user authentication but fail to verify membership in `Community.members`. Any user can read or inject messages into any community. |
| **SEC-02** | Unauthenticated Socket.io Connections | **P0 (Critical)** | `server.js` | `SocketServer` lacks handshake authentication middleware. Anonymous clients can connect and listen to room broadcasts. |
| **SEC-03** | Socket.io Sender Impersonation & Relaying | **P0 (Critical)** | `server.js` & `src/app/community/[id]/page.tsx` | `socket.on("send-message")` relays arbitrary client payload without verifying JWT or author identity; also causes duplicate broadcasting. |
| **SEC-04** | Unauthenticated & Un-Rate-Limited AI API | **P0 (Critical)** | `src/app/api/ai/chat/route.ts` | `/api/ai/chat` requires no auth or rate limiting, exposing host resources and Groq quotas to arbitrary external abuse. |
| **SEC-05** | Insecure Client-Side Cookie Storage | **P0 (Critical)** | `src/components/AuthModal.tsx` & `src/app/api/auth/*` | Tokens written via `document.cookie` without `HttpOnly` or `Secure` flags; backend login/register routes omit `Set-Cookie` headers. |
| **SEC-06** | Wildcard Socket.io CORS | **P0 (Critical)** | `server.js` | Line 24 specifies `cors: { origin: "*" }`, permitting cross-site WebSocket hijacking. |
| **BUG-01** | Broken Discover Search (404) | **P1 (Broken)** | `src/app/discover/page.tsx` | Line 89 calls `/api/search` (non-existent) and parses `response.data.results` instead of calling `/api/books/search` and parsing `response.data.data.books`. |
| **BUG-02** | Invisible Desktop Navigation | **P1 (Broken)** | `src/components/ui/Navbar.tsx` & `src/app/globals.css` | `Navbar.tsx` applies inline `style={{ display: 'none' }}` to `.desktop-nav` and `.desktop-cta`; `globals.css` lacks responsive overrides, rendering the navbar invisible on desktop. |
| **BUG-03** | Inactive "Sign In" and "Get Started" Buttons | **P1 (Broken)** | `src/components/ui/Navbar.tsx` | Default CTA buttons have no `onClick` handlers and no connection to `AuthModal` or `useAuthStore`. |
| **BUG-04** | Duplicate Real-Time Message Broadcast | **P1 (Broken)** | `src/app/community/[id]/page.tsx` & `server.js` | REST endpoint `/api/messages/[communityId]` broadcasts via `global.io`, and then client emits `socket.emit("send-message")`, broadcasting a second time. |
| **UI-01** | Outdated UI Branding ("ReadSpace") | **P2 (Polish)** | `src/components/Sidebar.tsx` | Line 82 displays "ReadSpace" brand name and "Digital Library" subtitle. |
| **UI-02** | Misspelled Brand Name ("Libarium") | **P2 (Polish)** | `src/components/ui/Navbar.tsx`, `Footer.tsx`, `page.tsx` | Displays "Libarium" instead of canonical "Liberium". |
| **UI-03** | Dead Footer Navigation Links | **P2 (Polish)** | `src/components/ui/Footer.tsx` | Links to `/featured`, `/about`, `/help`, `/privacy`, and `/contact` lead to 404 errors. |
| **UI-04** | Missing Community Join Flow in Room Page | **P2 (Polish)** | `src/app/community/[id]/page.tsx` | Users navigating directly to a community room are not prompted to join or notified if they are not members. |
| **CFG-01** | Package Name & Development Script Trap | **P2 (Polish)** | `package.json` | Package name is `"002"`; dev script does not run Socket.io server. |

---

## 3. SPRINT SCOPE VS. DEFERRED SCOPE

To guarantee delivery of a hardened, fully working product within the 20–30 minute timeframe, the scope is divided as follows:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   SPRINT SCOPE (20–30 MINUTE SPRINT)                   │
├────────────────────────────────────────────────────────────────────────┤
│ 1. SEC-01: Enforce Community Membership in Messages API (BOLA Fix)    │
│ 2. SEC-02 & SEC-06: JWT Handshake Auth & Restrictive CORS in server.js │
│ 3. SEC-03 & BUG-04: Eliminate Duplicate Broadcast & Impersonation      │
│ 4. SEC-04: Require Auth & In-Memory Rate Limiting on /api/ai/chat     │
│ 5. SEC-05: Server-Side HttpOnly Cookie Issuance in Auth Routes        │
│ 6. BUG-01: Fix Discover Search API Endpoint and Data Parsing           │
│ 7. BUG-02: Restore Desktop Navigation in Navbar.tsx & globals.css      │
│ 8. BUG-03: Connect Navbar Auth State & AuthModal Triggers             │
│ 9. UI-01 & UI-02: Normalize all UI Brand References to "Liberium"     │
│ 10. UI-03: Remap Footer Links to Valid In-App Routes                   │
│ 11. UI-04: Add Membership Verification & Join Banner in Room Page     │
│ 12. CFG-01: Standardize package.json Metadata                          │
└────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────┐
│                   DEFERRED SCOPE (POST-SPRINT ROADMAP)                 │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Complete Re-Skinning of Legacy AppShell/Sidebar Pages to Navbar     │
│ 2. AI Response Token Streaming via Web Streams / SSE                   │
│ 3. Reader Virtualization / Chapter Pagination for Gutenberg Plaintext  │
│ 4. Reader Notes, Highlights, and Ambient Player Audio Engine           │
│ 5. Redis Adapter for Horizontal Multi-Server Socket.io Scaling         │
│ 6. Comprehensive Vitest & Playwright Automated Test Suites             │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. DETAILED REPAIR PLANS

---

### 4.1 Security Repair Plan (P0)

#### REPAIR-SEC-01: Enforce Object-Level Authorization on Community Messages
- **File:** `src/app/api/messages/[communityId]/route.ts`
- **Root Cause:** Route authenticates the caller via JWT but never verifies if `community.members` includes `authUser.userId`.
- **Implementation:**
  1. Import `Community` from `@/models/Community`.
  2. In `GET`:
     ```typescript
     const community = await Community.findById(communityId);
     if (!community) return errorResponse("Community not found", 404);
     const isMember = community.members.some(
       (m: any) => m.toString() === authUser.userId
     );
     if (!isMember) {
       return errorResponse("Forbidden: You must join this community to view messages", 403);
     }
     ```
  3. In `POST`: Apply the identical verification check before creating the message.
- **Verification:** Issue `GET` and `POST` requests to `/api/messages/[communityId]` with an auth token of a user who has not joined the community; verify a `403 Forbidden` response is returned.

#### REPAIR-SEC-02: Authenticate Socket.io Connections & Restrict CORS
- **File:** `server.js`
- **Root Cause:** No authentication middleware on `SocketServer`; `cors.origin` set to `*`.
- **Implementation:**
  1. Import `jwt` and configure secret resolution:
     ```javascript
     const jwt = require("jsonwebtoken");
     const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production-min-32-chars";
     ```
  2. Set CORS origin to `process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"`.
  3. Add connection authentication middleware:
     ```javascript
     io.use((socket, next) => {
       const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace("Bearer ", "");
       if (!token) {
         return next(new Error("Authentication error: Token required"));
       }
       try {
         const decoded = jwt.verify(token, JWT_SECRET);
         socket.user = decoded;
         next();
       } catch (err) {
         return next(new Error("Authentication error: Invalid token"));
       }
     });
     ```
- **Verification:** Attempt socket connection without token -> connection rejected. Connect with valid token -> connection accepted.

#### REPAIR-SEC-03: Eliminate Socket Impersonation & Duplicate Broadcasts
- **Files:** `server.js`, `src/app/community/[id]/page.tsx`
- **Root Cause:**
  - Client sends message via REST `POST /api/messages/[id]` (which broadcasts via `global.io`).
  - Client then emits `socket.emit("send-message")` with client-provided message data.
  - `server.js` relays this event unconditionally to the room.
- **Implementation:**
  1. In `src/app/community/[id]/page.tsx`:
     - Pass `auth: { token }` in `io(socketUrl, { ..., auth: { token } })`.
     - In `sendMessage`, remove `socket?.emit("send-message", { communityId, message: msg });`.
  2. In `server.js`: Remove the unauthenticated `socket.on("send-message")` relay. The REST API route remains the single source of truth for persistence and broadcasting via `global.io`.
- **Verification:** Send a message in a community chat room; verify only one message appears across all connected browser sessions.

#### REPAIR-SEC-04: Authenticate & Rate-Limit AI Chat Endpoint
- **File:** `src/app/api/ai/chat/route.ts`
- **Root Cause:** Route allows anonymous, unlimited requests, risking host CPU/GPU starvation or Groq API quota exhaustion.
- **Implementation:**
  1. Add `const authUser = getAuthUser(req); if (!authUser) return errorResponse("Unauthorized", 401);`.
  2. Add an in-memory sliding window rate limiter (max 20 requests per minute per `userId`):
     ```typescript
     const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
     ```
  3. Reduce Ollama connection timeout from 30,000ms to 6,000ms (`AbortSignal.timeout(6000)`). If local Ollama is offline, failover to Groq happens in 6s rather than 30s.
  4. Update system prompt brand string from "Digital Reading Platform" to "Liberium".
- **Verification:** Call `/api/ai/chat` without auth header -> 401; with auth header -> valid response; rapid fire >20 requests -> 429 Too Many Requests.

#### REPAIR-SEC-05: Server-Side HttpOnly Cookie Issuance
- **Files:** `src/app/api/auth/login/route.ts`, `src/app/api/auth/register/route.ts`
- **Root Cause:** JWT was stored via client-side `document.cookie` (accessible to XSS).
- **Implementation:**
  In both route handlers, append a `Set-Cookie` header to the successful response:
  ```typescript
  const response = successResponse({ token, user });
  response.cookies.set("drp_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return response;
  ```
- **Verification:** Inspect browser storage cookies after login; verify `drp_token` has the `HttpOnly` flag enabled.

---

### 4.2 Functional Repair Plan (P1)

#### REPAIR-BUG-01: Fix Discover Page Search
- **File:** `src/app/discover/page.tsx`
- **Root Cause:** Line 89 requests `/api/search` (which returns 404) and parses `response.data.results`.
- **Implementation:**
  Update `search` function:
  ```typescript
  const response = await axios.get("/api/books/search", {
    params: {
      q: searchQuery,
      source: searchSource,
    },
  });
  setBooks(response.data.data?.books || []);
  ```
- **Verification:** Navigate to `/discover`, type "Philosophy", press enter; verify search results load and render properly.

#### REPAIR-BUG-02: Restore Desktop Navigation in `Navbar.tsx`
- **Files:** `src/components/ui/Navbar.tsx`, `src/app/globals.css`
- **Root Cause:** Inline `display: 'none'` on `.desktop-nav` and `.desktop-cta` without CSS overrides.
- **Implementation:**
  1. In `src/app/globals.css`, add responsive media query rules:
     ```css
     @media (min-width: 768px) {
       .desktop-nav {
         display: flex !important;
       }
       .desktop-cta {
         display: flex !important;
       }
       .mobile-menu-btn {
         display: none !important;
       }
     }
     ```
- **Verification:** Load home page in desktop browser (>768px width); verify "Discover", "Community", and "Library" links and CTA buttons are visible and aligned.

#### REPAIR-BUG-03: Connect Navbar Authentication State & Modals
- **File:** `src/components/ui/Navbar.tsx`
- **Root Cause:** "Sign In" and "Get Started" buttons are static without click handlers or user awareness.
- **Implementation:**
  1. Import `useAuthStore` from `@/store` and `AuthModal` from `@/components/AuthModal`.
  2. Read `{ isAuthenticated, user, logout }`.
  3. When `!isAuthenticated`:
     - "Sign In" opens `AuthModal` in login mode.
     - "Get Started" opens `AuthModal` in register mode.
  4. When `isAuthenticated`:
     - Render user's name/initials and a subtle "Sign Out" button that invokes `logout()`.
- **Verification:** Click "Sign In" in Navbar -> modal opens; log in -> Navbar updates to display user name and "Sign Out" button; click "Sign Out" -> session clears.

---

### 4.3 UI, Navigation & Branding Repair Plan (P2)

#### REPAIR-UI-01: Standardize UI Branding to "Liberium"
- **Files:** `src/components/Sidebar.tsx`, `src/components/ui/Navbar.tsx`, `src/components/ui/Footer.tsx`, `src/app/page.tsx`, `src/app/layout.tsx`
- **Root Cause:** Codebase contains mixed references to "ReadSpace", "Libarium", and "Digital Reading Platform".
- **Implementation:**
  1. `src/components/Sidebar.tsx` (Line 82): Change `ReadSpace` to `Liberium`, and subtitle from `Digital Library` to `Reading Sanctuary`.
  2. `src/components/ui/Navbar.tsx` (Line 61): Change `Libarium` to `Liberium`.
  3. `src/components/ui/Footer.tsx` (Lines 51, 145): Change `Libarium` to `Liberium`.
  4. `src/app/page.tsx` (Line 118): Change testimonial quote `Libarium has completely transformed...` to `Liberium has completely transformed...`.
  5. `src/app/layout.tsx` (Lines 5, 10): Update title to `Liberium — Digital Reading Sanctuary`.
- **Verification:** Inspect browser tab titles, header logos, sidebar header, and footer text; confirm uniform presentation of **Liberium**.

#### REPAIR-UI-02: Fix Dead Footer Links
- **File:** `src/components/ui/Footer.tsx`
- **Root Cause:** Links to `/featured`, `/about`, `/help`, `/privacy`, `/contact` result in 404 errors.
- **Implementation:**
  Update `DEFAULT_SECTIONS` in `Footer.tsx` to point to valid internal pages or non-breaking anchors:
  - "Browse Books": `/discover`
  - "Communities": `/community`
  - "My Library": `/library`
  - Replace external dead links with valid routes (`/discover`, `/community`, `/`) or disabled cursor styling with "Coming Soon" tooltips.
- **Verification:** Click all footer links; confirm zero 404 errors.

#### REPAIR-UI-03: Add Community Membership Check & Join Flow to Room Page
- **File:** `src/app/community/[id]/page.tsx`
- **Root Cause:** If a user visits `/community/[id]` without having joined, there is no join prompt; after SEC-01 is applied, the API will reject message fetching with 403.
- **Implementation:**
  1. After fetching community details, check if `user?.id` is in `community.members`.
  2. If not a member, display a clean, non-intrusive banner at the top of the chat area:
     *"You are viewing this community. Join to participate in discussions."* with a **"Join Community"** button.
  3. Clicking the button calls `POST /api/community/[id]/join`, updates local state and auth store, and immediately unlocks chat input and message history.
- **Verification:** Log in with an account, navigate to an unjoined community room; verify "Join Community" banner is displayed and input is disabled; click "Join" -> joined successfully, input unlocks, message history loads.

#### REPAIR-CFG-01: Clean Up `package.json` Metadata
- **File:** `package.json`
- **Implementation:**
  Update `"name": "002"` to `"name": "liberium"`.
- **Verification:** Check `package.json`.

---

## 5. EXACT FILE MODIFICATION SPECIFICATION

The sprint will modify exactly **11 files**. No files will be deleted or renamed.

```
z:\projects\library - Copy\
├── server.js                                    [SEC-02, SEC-03, SEC-06]
├── package.json                                 [CFG-01]
├── src\
│   ├── app\
│   │   ├── globals.css                          [BUG-02]
│   │   ├── layout.tsx                           [UI-01]
│   │   ├── page.tsx                             [UI-01]
│   │   ├── discover\page.tsx                    [BUG-01]
│   │   ├── community\[id]\page.tsx              [SEC-03, BUG-04, UI-04]
│   │   └── api\
│   │       ├── ai\chat\route.ts                 [SEC-04]
│   │       ├── auth\login\route.ts              [SEC-05]
│   │       ├── auth\register\route.ts           [SEC-05]
│   │       └── messages\[communityId]\route.ts  [SEC-01]
│   └── components\
│       ├── Sidebar.tsx                          [UI-01]
│       └── ui\
│           ├── Navbar.tsx                       [BUG-02, BUG-03, UI-01]
│           └── Footer.tsx                       [UI-01, UI-02]
```

---

## 6. SPRINT EXECUTION ORDER & TIME BUDGET

Total Estimated Implementation Time: **24 Minutes**

```
┌────────────────────────────────────────────────────────────────────────────┐
│ STEP 1: CRITICAL SECURITY REPAIRS (Estimated: 8 mins)                      │
├────────────────────────────────────────────────────────────────────────────┤
│ 1.1 Update src/app/api/messages/[communityId]/route.ts (BOLA check)        │
│ 1.2 Update server.js (Socket auth middleware, restrict CORS, remove relay) │
│ 1.3 Update src/app/api/ai/chat/route.ts (Auth check, rate limit, timeout)  │
│ 1.4 Update src/app/api/auth/login/route.ts & register/route.ts (Cookies)   │
└────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ STEP 2: CORE FUNCTIONAL BUG FIXES (Estimated: 6 mins)                      │
├────────────────────────────────────────────────────────────────────────────┤
│ 2.1 Update src/app/discover/page.tsx (Route URL & response parsing)        │
│ 2.2 Update src/app/globals.css (Add .desktop-nav / .desktop-cta queries)   │
│ 2.3 Update src/app/community/[id]/page.tsx (Socket auth token & de-dup)    │
└────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ STEP 3: NAVIGATION, AUTH & UX POLISH (Estimated: 6 mins)                   │
├────────────────────────────────────────────────────────────────────────────┤
│ 3.1 Update src/components/ui/Navbar.tsx (Auth awareness, modal wiring)     │
│ 3.2 Update src/app/community/[id]/page.tsx (Join Community banner/button)  │
│ 3.3 Update src/components/ui/Footer.tsx (Dead link remapping)              │
└────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ STEP 4: BRANDING UNIFICATION & METADATA (Estimated: 2 mins)                │
├────────────────────────────────────────────────────────────────────────────┤
│ 4.1 Update src/components/Sidebar.tsx ("ReadSpace" -> "Liberium")          │
│ 4.2 Update src/components/ui/Navbar.tsx & Footer.tsx ("Libarium" -> ...)   │
│ 4.3 Update src/app/layout.tsx & src/app/page.tsx (Metadata & testimonials) │
│ 4.4 Update package.json (name -> "liberium")                               │
└────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ STEP 5: REGRESSION & BUILD VERIFICATION (Estimated: 2 mins)                 │
├────────────────────────────────────────────────────────────────────────────┤
│ 5.1 Run npx tsc --noEmit to guarantee 0 TypeScript errors                  │
│ 5.2 Validate Next.js build / server startup                                │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. TESTING, VALIDATION & VERIFICATION PROTOCOL

### Verification Test Cases

| Test Case | Steps to Execute | Expected Behavior |
| :--- | :--- | :--- |
| **TC-01: BOLA Authorization** | Send GET request to `/api/messages/[communityId]` for a community the logged-in user hasn't joined. | Response status `403 Forbidden` with error message. |
| **TC-02: Socket Authentication** | Attempt Socket.io connection without auth token payload. | Connection rejected with `Authentication error: Token required`. |
| **TC-03: AI Route Protection** | Send POST request to `/api/ai/chat` without `Authorization` header. | Response status `401 Unauthorized`. |
| **TC-04: AI Rate Limiting** | Send 21 rapid POST requests to `/api/ai/chat` from authenticated user. | Request 21 returns `429 Too Many Requests`. |
| **TC-05: Discover Search** | Visit `/discover`, enter "Dune", submit search. | Search results render cards matching "Dune"; zero 404 network errors. |
| **TC-06: Desktop Navigation** | View `/` in browser at 1280px screen width. | Top navigation links ("Discover", "Community", "Library") and CTA buttons are clearly visible. |
| **TC-07: Navbar Auth Flow** | Click "Sign In" in Navbar. Log in with test account. | Modal opens cleanly; upon login, Navbar displays user name and "Sign Out" button. |
| **TC-08: Community Chat Relay** | Open community chat room in two browser windows. Send message from Window A. | Message appears exactly once in both windows; no duplicate messages. |
| **TC-09: Unjoined Community** | Navigate directly to a community URL that user has not joined. | "Join Community" banner is displayed; message input is disabled until "Join" is clicked. |
| **TC-10: Branding Check** | Inspect page titles, Navbar logo, Sidebar logo, and Footer. | "Liberium" appears consistently; zero occurrences of "ReadSpace" in active UI. |
| **TC-11: TypeScript Cleanliness**| Run `npx tsc --noEmit` from project root. | Exit code 0, 0 type errors. |

---

## 8. DEFERRED IMPROVEMENTS (POST-SPRINT ROADMAP)

The following items are deliberately deferred from the 20–30 minute sprint to protect stability:

1. **Full Redesign Migration of Legacy Pages (`/library`, `/community`, `/chat`):**
   *Reason for Deferral:* Replacing `AppShell` and `Sidebar` with `Navbar`/`Footer` across all four legacy pages requires extensive CSS refactoring and component layout restructuring. The sprint unifies the brand identity and navigation links immediately, leaving full page re-skinning for Phase 2.
2. **AI Streaming via Server-Sent Events / Web Streams:**
   *Reason for Deferral:* Requires refactoring `route.ts`, `useChatStore`, and UI chunk parsers. The 6-second timeout optimization in the sprint already eliminates the 30-second hang without risking client stream buffering bugs.
3. **Gutenberg Reader Text Virtualization:**
   *Reason for Deferral:* Requires integrating a virtualizer (e.g., `@tanstack/react-virtual`) or building custom chapter pagination. Current plain text loading works reliably for standard-length literature.
4. **Reader Ambient Player & Interactive Annotations:**
   *Reason for Deferral:* Feature expansion beyond current scope; placeholders remain cleanly styled.
5. **Horizontal Socket.io Scaling (Redis Adapter):**
   *Reason for Deferral:* Requires standing up a Redis instance and configuring `@socket.io/redis-adapter`. Unnecessary for single-server or development deployments.

---

## 9. CONCISE IMPLEMENTATION CHECKLIST

This checklist will be executed sequentially once implementation is authorized:

- [ ] **Step 1: Security Hardening**
  - [ ] Add community membership check to `src/app/api/messages/[communityId]/route.ts` (GET & POST).
  - [ ] Add JWT authentication middleware & restricted CORS in `server.js`.
  - [ ] Remove unauthenticated `socket.on("send-message")` broadcast relay in `server.js`.
  - [ ] Add `getAuthUser` check, in-memory rate limiter, and 6s timeout in `src/app/api/ai/chat/route.ts`.
  - [ ] Add `HttpOnly` cookie setting in `src/app/api/auth/login/route.ts` & `register/route.ts`.
- [ ] **Step 2: Functional Bug Fixes**
  - [ ] Fix endpoint URL (`/api/books/search`) and data response parsing in `src/app/discover/page.tsx`.
  - [ ] Add responsive `.desktop-nav` and `.desktop-cta` display rules in `src/app/globals.css`.
  - [ ] Pass `auth: { token }` to `io()` and remove duplicate socket emit in `src/app/community/[id]/page.tsx`.
- [ ] **Step 3: Navigation, Auth & Community UX**
  - [ ] Wire `Navbar.tsx` to `useAuthStore` and `AuthModal`; add Sign Out action.
  - [ ] Add "Join Community" banner and action in `src/app/community/[id]/page.tsx`.
  - [ ] Remap dead links in `src/components/ui/Footer.tsx`.
- [ ] **Step 4: Branding Unification**
  - [ ] Replace "ReadSpace" with "Liberium" in `src/components/Sidebar.tsx`.
  - [ ] Replace "Libarium" with "Liberium" in `Navbar.tsx`, `Footer.tsx`, and `page.tsx`.
  - [ ] Update title and meta description in `src/app/layout.tsx`.
  - [ ] Update package name to `"liberium"` in `package.json`.
- [ ] **Step 5: Quality & Regression Verification**
  - [ ] Run `npx tsc --noEmit` and confirm 0 errors.
  - [ ] Verify test cases TC-01 through TC-11.

---

*End of Plan — LIBERIUM Final Execution Plan complete. Awaiting user authorization to proceed to implementation.*
