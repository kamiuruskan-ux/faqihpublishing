
window.addEventListener("error", (e) => {
  console.error("Global error caught:", e.message);
});
window.addEventListener("unhandledrejection", (e) => {
  console.warn("Handled unhandled promise rejection:", e.reason);
  if (e && typeof e.preventDefault === "function") {
    e.preventDefault();
  }
});


import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
