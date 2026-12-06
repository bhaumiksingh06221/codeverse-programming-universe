# CODEVERSE Frontend (`client/`)

React 19 + TypeScript + Vite + Tailwind CSS + Framer Motion + Monaco Editor.

## Scripts
- `npm run dev` — Start Vite dev server on `http://localhost:5173` (proxies `/api` to `:4000`)
- `npm run build` — Typecheck (`tsc -b`) and build optimized code-split production bundle in `dist/`
- `npm run preview` — Preview production build locally

## Features
- Route-level `React.lazy` code splitting & manual vendor chunks (`react-vendor`, `motion-vendor`, `monaco-vendor`, `icons-vendor`)
- Global `ErrorBoundary` and retro 404 recovery page
- Grouped dropdown navigation (**Learn**, **Practice**, **Community**), Guided Projects (`/projects`), Builds Studio (`/builds`), Community Hub (`/community`), and Live HTML/CSS/JS preview iframe
