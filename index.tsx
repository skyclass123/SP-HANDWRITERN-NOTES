
import React from 'react';
import ReactDOM from 'react-dom/client';
// Fix: Remove the explicit extension to resolve the casing conflict with APP.tsx
// This allows the module resolution algorithm to correctly identify App.tsx.
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
