import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RootProvider } from '@xo-knee/host-config';
import App from './App';
import { registerFederationRemotes } from './services/federationLoader';

// Host environment configuration
const env = {
  APP_TITLE: 'XO-Knee ERP',
  BASE_URL: window.location.origin,
  APP_BASE_PATH: '/app',
  ENDPOINT_HIS: import.meta.env.XO_ENDPOINT_HIS || 'http://localhost:3022',
  ENDPOINT_OPD: import.meta.env.XO_ENDPOINT_OPD || 'http://localhost:3001',
  ENDPOINT_AUTH: import.meta.env.XO_ENDPOINT_AUTH || '/auth',
};

// Pre-load federation remotes to register them in window
registerFederationRemotes().catch((err) => {
  console.warn('[bootstrap] Failed to pre-register federation remotes:', err);
  // Don't block app initialization if remotes fail to load
});

// Create QueryClient for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RootProvider env={env}>
        <Router>
          <App />
        </Router>
      </RootProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
