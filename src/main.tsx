import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register service worker for offline caching & PWA installability
registerSW({
  immediate: true,
  onOfflineReady() {
    console.info('Keya Tailors Management is ready to work offline.');
  },
});

createRoot(document.getElementById('root')!).render(<App />);
