/**
 * Type declarations for Module Federation remotes consumed by the host.
 * These modules are resolved at runtime by webpack (remotes config), so TS
 * needs an ambient declaration to type-check the dynamic import.
 */

declare module 'BILLING/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}

declare module 'BILLING/nav' {
  /** Module navigation manifest (see the MFE's src/nav.ts contract). */
  export interface ModuleNavItem {
    label: string;
    path: string;
    icon?: string;
  }
  export interface ModuleNav {
    moduleId: string;
    moduleName: string;
    logo?: string;
    items: ModuleNavItem[];
  }
  const nav: ModuleNav;
  export default nav;
}
declare module 'HR/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'HR/nav' {
  export interface ModuleNavItem {
    label: string;
    path: string;
    icon?: string;
  }
  export interface ModuleNav {
    moduleId: string;
    moduleName: string;
    logo?: string;
    items: ModuleNavItem[];
  }
  const nav: ModuleNav;
  export default nav;
}
declare module 'CRM/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'CRM/nav' {
  export interface ModuleNavItem {
    label: string;
    path: string;
    icon?: string;
  }
  export interface ModuleNav {
    moduleId: string;
    moduleName: string;
    logo?: string;
    items: ModuleNavItem[];
  }
  const nav: ModuleNav;
  export default nav;
}
declare module 'ASSETS/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'ASSETS/nav' {
  export interface ModuleNavItem {
    label: string;
    path: string;
    icon?: string;
  }
  export interface ModuleNav {
    moduleId: string;
    moduleName: string;
    logo?: string;
    items: ModuleNavItem[];
  }
  const nav: ModuleNav;
  export default nav;
}
declare module 'PROM/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'PROM/nav' {
  export interface ModuleNavItem {
    label: string;
    path: string;
    icon?: string;
  }
  export interface ModuleNav {
    moduleId: string;
    moduleName: string;
    logo?: string;
    items: ModuleNavItem[];
  }
  const nav: ModuleNav;
  export default nav;
}
declare module 'HIS/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'HIS/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}
declare module 'OPD/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'OPD/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}
declare module 'ANALYTICS/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'ANALYTICS/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'SUPPLY/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'SUPPLY/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'MAINT/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'MAINT/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'PES/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'PES/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'PHYSIO/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'PHYSIO/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'IP/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'IP/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'CSSD/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'CSSD/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'PULMONARY/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'PULMONARY/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'LIMS/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'LIMS/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'PACS/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'PACS/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'REHAB/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'REHAB/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'PATIENT_PORTAL/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'PATIENT_PORTAL/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'CALL_CENTER/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'CALL_CENTER/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'COMMUNICATION/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'COMMUNICATION/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'ENTERPRISE/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'ENTERPRISE/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'PREM/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'PREM/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

declare module 'WHATSAPP_EMAIL/App' {
  import type { ComponentType } from 'react';
  const App: ComponentType;
  export default App;
  export { App };
}
declare module 'WHATSAPP_EMAIL/nav' {
  export interface ModuleNavItem { label: string; path: string; icon?: string; }
  export interface ModuleNav { moduleId: string; moduleName: string; logo?: string; items: ModuleNavItem[]; }
  const nav: ModuleNav;
  export default nav;
}

// Webpack Module Federation globals
declare const __webpack_init_sharing__: (scope: string) => Promise<void>;
declare const __webpack_share_scopes__: { default: Record<string, unknown> };
