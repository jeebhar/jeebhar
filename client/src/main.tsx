import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './app/App';
import { I18nProvider } from './i18n';
import { RegionProvider } from './region';
// Inter (text) and Gabarito (headings), served from our own domain. Loading it from Google Fonts would send
// every visitor's IP address to Google, which German courts have ruled a GDPR
// violation without consent (LG München, 20.01.2022, 3 O 17493/20).
// Latin subset only: covers English and German (ä, ö, ü, ß).
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/gabarito/latin-700.css';
import '@fontsource/gabarito/latin-800.css';
import './assets/styles/index.css';

/** Entry point: mount the app. Nothing else belongs in this file. */

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element #root was not found in index.html.');
}

createRoot(container).render(
  <StrictMode>
    <I18nProvider>
      <RegionProvider>
        <App />
      </RegionProvider>
    </I18nProvider>
  </StrictMode>
);
