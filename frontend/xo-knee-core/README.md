# @xo-knee/core

Headless Kernel SDK and Modular Runtime for the XO-Knees Healthcare Enterprise Operating System.

---

## 💡 Overview

`@xo-knee/core` provides zero-UI business logic, state management, event bus infrastructure, authentication session context, singleton state containers, and RPC API client abstractions consumed by all micro-frontends.

### Key Responsibilities:
- **`StandaloneProvider`**: Standalone runtime wrapper providing local context, routing, query client, and fallback shell for independent module launches.
- **Authentication Context (`@xo-knee/host-config/auth`)**: Token storage, user session state, and security permissions.
- **API Client (`@xo-knee/api-client`)**: Unified fetcher, inter-module HTTP client, and error handling.
- **State & Singleton (`@xo-knee/core/contexts`)**: Shared state container using `react-singleton-context`.
- **Type Definitions (`@xo-knee/types`)**: Core domain models, user scopes, and navigational definitions.

---

## 📦 Usage in MFEs

```tsx
import { StandaloneProvider, useAuth } from '@xo-knee/core';
```

---

## 🛠 Commands

| Command | Description |
| :--- | :--- |
| `pnpm build` | Build production ESM and CJS kernel bundles |
| `npm run type-check` | Validate TypeScript types |
