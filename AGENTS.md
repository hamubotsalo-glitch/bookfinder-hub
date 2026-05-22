# AGENTS.md

This document provides an overview of the BookFinder Hub project for developers and AI agents.

## Project Overview

A one-page book discovery website that lets users search for free, legal books using the Open Library API. Built with TanStack Start and deployed on Netlify. No database, no auth, no backend — purely a frontend that calls the Open Library REST API from the browser.

### Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 + inline styles (CSS custom properties) |
| Fonts | Playfair Display + DM Sans via Google Fonts |
| Data | Open Library API (client-side fetch) |
| Language | TypeScript 5 |
| Deployment | Netlify |

## Directory Structure

```
src/
  routes/
    __root.tsx     — HTML shell, Google Fonts link tags, page meta
    index.tsx      — Entire BookFinder Hub UI (all sections in one file)
  styles.css       — CSS custom properties (design tokens), keyframe animations
public/            — Static assets (favicon)
netlify.toml       — Netlify build config
README.md          — Project overview and local dev instructions
```

## Key Concepts

### Component Architecture (all in src/routes/index.tsx)

- `BookFinderHub` — root component, owns search state, renders navbar + all page sections
- `BookCard` — book card with cover art, metadata, "Read Free" and "Download" CTA buttons  
- `BookCover` — cover image fetched from Open Library; falls back to styled initials box
- `SkeletonCard` — shimmer loading placeholder shaped like a BookCard
- `FEATURED_BOOKS` — hardcoded array of 6 public-domain classics (no API call needed)
- `TRUSTED_SOURCES` — hardcoded array of 4 source library cards

### Search Data Flow

```
User types → handleSubmit/handleQuickSearch
  → fetch https://openlibrary.org/search.json?q={query}&limit=12&fields=...
  → AbortController cancels any in-flight request
  → results rendered as BookCard grid (or SkeletonCard while loading)
```

Cover images: `https://covers.openlibrary.org/b/id/{cover_i}-M.jpg`

### Design System

All design tokens are CSS custom properties on `:root` in `styles.css`:
- Palette: deep navy (`--navy-900` through `--navy-950`) + warm gold (`--accent-gold: #c9a84c`)
- Typography: Playfair Display (display/headings) and DM Sans (body)
- Animations: `fadeUp`, `shimmer`, `float` keyframes used via utility classes

### Styling Approach

Tailwind is used for structural utilities (grid, flex, overflow, etc.). Component-specific visual styles (colors, borders, hover states, typography) use inline `style` props referencing CSS custom properties. This keeps design tokens centralized while avoiding Tailwind's JIT purge complexity for dynamic values.

## Configuration Files

| File | Purpose |
|------|---------|
| `vite.config.ts` | Vite plugins: TanStack Start, Netlify, Tailwind |
| `tsconfig.json` | TypeScript config with `@/*` path alias |
| `netlify.toml` | Build command and output directory |
| `styles.css` | Tailwind import + CSS tokens + animations |

## Development Commands

```bash
npm install
npm run dev       # Start dev server on port 3000
npm run build     # Production build
```

## Conventions

- Inline style mutations (via `onMouseEnter`/`onMouseLeave`) are used for hover effects — this is intentional for performance on scroll-heavy lists
- All external links use `target="_blank" rel="noopener noreferrer"`
- No global state management; `useState` + `useRef` only
- `useCallback` wraps `performSearch` to stabilize the reference

## Directory Structure

```
├── public
│   ├── favicon.ico
│   ├── logo.png
│   ├── tanstack-circle-logo.png
│   └── tanstack-word-logo-white.svg  # TanStack wordmark logo (white) used in header/nav.
├── src
│   ├── components
│   │   ├── Header.tsx  # Header.
│   │   ├── HeaderNav.tsx  # Navigation sidebar template: mobile menu, Home link, add-on routes; EJS-driven for dynamic route generation.
│   │   ├── ProductAIAssistant.tsx  # AI marketing assistant.
│   │   └── ProductRecommendation.tsx  # Product recommendation card.
│   ├── data
│   │   └── products.ts  # Product catalog data template.
│   ├── lib
│   │   ├── product-ai-hook.ts  # useProductChat hook.
│   │   └── product-tools.ts  # AI tools: getProducts, recommendProduct.
│   ├── routes
│   │   ├── products
│   │   │   └── $productId.tsx  # Product detail page with recommendation.
│   │   ├── __root.tsx  # Root layout: Header, styles.
│   │   ├── api.product-chat.ts  # POST handler for product AI chat.
│   │   └── index.tsx  # Marketing home with ProductAIAssistant.
│   ├── store
│   │   └── product-assistant.ts  # Zustand store for assistant state.
│   ├── router.tsx  # TanStack Router setup: creates router from generated routeTree with scroll restoration.
│   └── styles.css  # Global styles.
├── .gitignore  # Template for .gitignore: node_modules, dist, .env, .netlify, .tanstack, etc.
├── AGENTS.md  # This document provides an overview of the project structure for developers and AI agents working on this codebase.
├── netlify.toml  # Netlify deployment config: build command (vite build), publish directory (dist/client), and dev server settings (port 8888, target 3000).
├── package.json  # Project manifest with TanStack Start, React 19, Vite 7, Tailwind CSS 4, and Netlify plugin dependencies; defines dev and build scripts.
├── pnpm-lock.yaml
├── tsconfig.json  # TypeScript config: ES2022 target, strict mode, @/* path alias for src/*, bundler module resolution.
└── vite.config.ts  # Vite config template: TanStack Start, React, Tailwind, Netlify plugin, and optional add-on integrations; processed by EJS.
```

## Key Concepts

### File-Based Routing (TanStack Router)

Routes are defined by files in `src/routes/`:

- `__root.tsx` - Root layout wrapping all pages
- `index.tsx` - Route for `/`
- `api.*.ts` - Server API endpoints (e.g., `api.resume-chat.ts` → `/api/resume-chat`)

### Component Architecture

**UI Primitives** (`src/components/ui/`):
- Radix UI-based, Tailwind-styled
- Card, Badge, Checkbox, Separator, HoverCard

**Feature Components** (`src/components/`):
- Header, HeaderNav, ResumeAssistant

## Configuration Files

| File | Purpose |
|------|---------|
| `vite.config.ts` | Vite plugins: TanStack Start, Netlify, Tailwind, Content Collections |
| `tsconfig.json` | TypeScript config with `@/*` path alias for `src/*` |
| `netlify.toml` | Build command, output directory, dev server settings |
| `content-collections.ts` | Zod schemas for jobs and education frontmatter |
| `styles.css` | Tailwind imports + CSS custom properties (oklch colors) |

## Development Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run preview  # Preview production build
```

## Conventions

### Naming
- Components: PascalCase
- Utilities/hooks: camelCase
- Routes: kebab-case files

### Styling
- Tailwind CSS utility classes
- `cn()` helper for conditional class merging
- CSS variables for theme tokens in `styles.css`

### TypeScript
- Strict mode enabled
- Import paths use `@/` alias
- Zod for runtime validation
- Type-only imports with `type` keyword

### State Management
- React hooks for local state
- Zustand if you need it for global state
### Marketing Site with AI Assistant

Marketing site with TanStack AI chat assistant. No Stripe checkout.

**AI tools available:**
- `getProducts` - Get all products from catalog
- `recommendProduct` - Display product recommendation card (MUST use for recommendations)

**Components:** ProductAIAssistant, ProductRecommendation

**Dependencies:** @tanstack/ai, streamdown

## Environment Variables

For AI: ANTHROPIC_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, or OLLAMA_BASE_URL (same as ai add-on).

## Application Name

This starter uses "Application Name" as a placeholder throughout the UI and metadata. Replace it with the user's desired application name in the following locations:

### UI Components
- `src/components/Header.tsx` — app name displayed in the header
- `src/components/HeaderNav.tsx` — app name in the mobile navigation header

### SEO Metadata
- `src/routes/__root.tsx` — the `title` field in the `head()` configuration

Search for all occurrences of "Application Name" in the `src/` directory and replace with the user's application name.
