import React from 'react';

// Lazy-load AppContent to defer react-router-dom import until after shared scope is initialized
const AppContent = React.lazy(() => import('./AppContent'));

export function App() {
  return (
    <React.Suspense fallback={<div>Loading CRM...</div>}>
      <AppContent />
    </React.Suspense>
  );
}

export default App;
