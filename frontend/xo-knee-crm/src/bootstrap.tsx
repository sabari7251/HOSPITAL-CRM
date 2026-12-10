import React from 'react';
import ReactDOM from 'react-dom/client';
import 'reflect-metadata';
import { StandaloneProvider } from '@xo-knee/core';
import App from './App';
import nav from './nav';
import './styles.css';

const rootElement = document.getElementById('root');
if (rootElement && !rootElement.innerHTML.includes('__webpack')) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <StandaloneProvider appName="XO-Knee Homepage Crm Module" nav={nav}>
        <App />
      </StandaloneProvider>
    </React.StrictMode>
  );
}

export default App;
