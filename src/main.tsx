
window.addEventListener("error", (e) => {
  fetch("/api/log-error", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: e.message,
      stack: e.error ? e.error.stack : null
    })
  });
});
window.addEventListener("unhandledrejection", (e) => {
  fetch("/api/log-error", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Unhandled Promise Rejection",
      reason: e.reason ? e.reason.toString() : null,
      stack: e.reason && e.reason.stack ? e.reason.stack : null
    })
  });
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
