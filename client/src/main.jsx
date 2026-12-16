import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './styles/style.css';
import './styles/id-card.css';
import './styles/icons.css';
import './styles/typography.css';

import { AppProvider } from './context/AppContext.jsx';
import App from './App.jsx';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>
);
