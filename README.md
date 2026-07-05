# Vertex — Admin Dashboard & Product Management Console

Vertex is a premium, developer-themed SaaS-style Admin Dashboard and Product Management application built against the public DummyJSON products API. The application uses a custom-coded 3D Canvas interactive particle background, 3D card tilt animations, and a dark cybernetic color scheme. It features role-based access control, real-time WebSocket state simulations, client-side caching, URL state synchronization, and a custom column manager (with Drag-and-Drop column sorting).

## Tech Stack
* **Framework:** React 19 + Vite + TypeScript 6
* **Routing:** React Router v7 (with URL query parameters via `useSearchParams` for state preservation)
* **Styling & Layout:** Tailwind CSS v4 (configured with direct `@theme` CSS variables)
* **Data Fetching & Cache:** TanStack Query (React Query) v5
* **Charts:** Recharts
* **Icons:** Lucide React
* **State Management:** React Context (for Mock Authentication session) + LocalStorage overrides (simulating database state persistence client-side)

---

## Quick Start & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Compile Production Bundle
```bash
npm run build
```

---

## Demo Credentials & Access Privileges

You can log in by entering any username and selecting a role tier, or click **"Demo Credentials"** at the bottom of the form to bypass input fields:

### 1. Administrator Tier (Admin)
* **Preset Username:** `AdminDeveloper`
* **Privileges:**
  * Sees the Dashboard Home (mock server logs, telemetry feeds).
  * Sees Products Catalog and Analytics Pages.
  * Can inspect ALL products (published + hidden).
  * Can toggle any product's published status via row switches. Toggles are persisted across refreshes via `localStorage` overrides.

### 2. Operator Tier (User)
* **Preset Username:** `StandardUser`
* **Privileges:**
  * Can only access the Products Catalog and Product Specification pages (Dashboard Home and Analytics routes are blocked).
  * Can only view and search products where `published` is true.
  * Direct bookmarking or entering URL coordinates to unpublished products redirects to a restricted 403 screen.

---

## Production Feature Checklist

- [x] **Role-Based Access Control (RBAC):** Login portal, Protected routes, and redirection.
- [x] **3D Interactive Layout:** 3D Canvas rotating particle network (runs at 60fps), 3D card tilts, and 3D login card flip.
- [x] **Product Catalog:** High-performance list view (table) and grid view.
- [x] **Catalog Queries:** Debounced search, multi-category checklist (OR logic), sorting (Price/Rating/Name), pagination (10/20/50 limits).
- [x] **URL Sync:** Bookmarkable links (`/products?search=phone&category=smartphones,laptops&page=2`).
- [x] **Specification View:** Image carousel, product detail properties, and reviews list.
- [x] **Analytics Dashboard:** Chart category distributions, total catalog count, average ratings, and inventory totals.
- [x] **Advanced Columns Configuration (Bonus):** Drag-and-Drop column reordering and visibility show/hide toggles.
- [x] **Real-Time Simulation (Bonus):** Live mock WebSocket updates which flash update highlights on changed cells (rating and stock).
- [x] **Performance Optimizations:** `React.memo` cell elements, `useMemo` calculation filters, and lazy loaded submodules.

---

## Performance Architectures

1. **Debounced Search:** Utilizes custom `useDebounce` hook (350ms delay) to prevent redundant queries on keystrokes.
2. **Memoized Rendering:** Wrap `ProductCard`, `ProductRow`, and `StatCard` in `React.memo` to eliminate cascade renders when unrelated parent frames (like the collapsible sidebar) shift.
3. **Optimized Aggregates:** Computes mathematical averages and filters using `useMemo` to skip recalculating on every layout update.
4. **Lazy Loaded Bundling:** Employs `React.lazy` + `Suspense` code splitting on routes (Analytics, Product Detail, Dashboard Home) to accelerate initial load time.
