# XO-Knee Homepage Crm Module (`@xo-knee/crm`)

Crm Micro-Frontend module for XO-Knees Healthcare Enterprise OS.

---

## 🚀 Standalone Launch Instructions

This micro-frontend can be launched independently in standalone mode without requiring the host application or back-end orchestration.

```bash
cd xo-knee-crm
npm run dev
# or pnpm dev
```

- **Standalone Localhost URL**: [http://localhost:3005](http://localhost:3005)

---

## 🏗 Standardized Architecture & Configuration

This module strictly adheres to the enterprise XO-Knee MFE standards:

1. **Standalone Entry Boundary (`src/bootstrap.tsx`)**:
   Uses `@xo-knee/core`'s `StandaloneProvider` to supply local navigation, auth context, query caching, and theme styling.

2. **TypeScript & Module Resolution (`tsconfig.json`)**:
   - Target: `ES2022`
   - Module: `ESNext`
   - JSX: `react-jsx`
   - Path Aliases: Mapped to `@xo-knee/core`, `@xo-knee/shared-ui`, and local `@/*`.

3. **Module Federation (`webpack.config.cjs`)**:
   - Exposes `./App`, `./nav`, and `./routes`.
   - Port: `3005`
   - Shared singletons for React, MUI, `@xo-knee/core`, and `@tanstack/react-query`.

---

## 🛠 Commands

| Command | Action |
| :--- | :--- |
| `npm run dev` | Launch local dev server with Hot Module Replacement on Port `3005` |
| `npm run build` | Build production bundle and Module Federation `remoteEntry.js` |
| `npm run type-check` | Validate TypeScript types (`tsc --noEmit`) |
