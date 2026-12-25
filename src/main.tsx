import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { loadBackend } from './services/backend';
import { applyMode, applyTheme, getSavedMode, getSavedThemeId } from './lib/theme';
import './index.css';

applyTheme(getSavedThemeId());
applyMode(getSavedMode());

loadBackend().then(backend => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App backend={backend} />
    </StrictMode>
  );
});
