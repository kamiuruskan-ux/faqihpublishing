import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ThemeProvider } from './context/ThemeContext';

window.addEventListener("error", (e) => {
  if (e.message && e.message.includes("Expected static flag was missing")) {
    e.stopImmediatePropagation();
  } else {
    console.error("Global error caught:", e.message);
  }
});
window.addEventListener("unhandledrejection", (e) => {
  console.warn("Handled unhandled promise rejection:", e.reason);
  if (e && typeof e.preventDefault === "function") {
    e.preventDefault();
  }
});

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <ThemeProvider>
      <App />
    </ThemeProvider>
  );
}
