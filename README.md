# React Practice: Machine-Coding Components

A set of React + TypeScript machine-coding exercises, one per component. Each one has a written spec, a demo page, and an implementation built with React hooks only (no UI or data-fetching libraries).

Built with React 19, TypeScript and Vite.

## Getting started

```bash
npm install
npm run dev        # start the dev server
```

Open the URL Vite prints. The nav bar at the top switches between the components; ones not built yet are disabled.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run typecheck` | Run the TypeScript compiler without building |
| `npm run lint` | Run ESLint |
| `npm run preview` | Serve the production build locally |

## Components

Each component's spec, acceptance checklist and interview questions are in its `PROBLEM.md`.

| # | Component | Covers | Status |
|---|---|---|---|
| 1 | [Autocomplete](src/components/Autocomplete/PROBLEM.md) | Debounce, caching, race conditions, keyboard navigation, ARIA combobox | ✅ Done (stretch goals open) |
| 2 | [Infinite list](src/components/InfiniteList/PROBLEM.md) | IntersectionObserver, cursor pagination, list virtualization | ✅ Done (stretch goals open) |

## Project structure

```
src/
├── api/              Mock APIs used by the demos
├── components/
│   └── <Name>/
│       ├── PROBLEM.md       Spec for the exercise
│       ├── <Name>.tsx       The component
│       ├── <Name>Demo.tsx   Demo page
│       └── <Name>.css
├── hooks/            Shared custom hooks
├── types/            Shared types
└── App.tsx           Nav that lists each component's demo
```

## Adding a new component

1. Create `src/components/<Name>/` with a `PROBLEM.md` spec, the component and a `<Name>Demo.tsx`.
2. Register the demo in the `COMPONENTS` list in [`src/App.tsx`](src/App.tsx).
3. Add a row to the Components table above.
