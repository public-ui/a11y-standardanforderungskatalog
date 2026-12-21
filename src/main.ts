import 'uno.css'; // https://github.com/antfu/unocss

// Schriften und Icons
import '@fontsource/fira-sans/latin-400.css';
import '@fontsource/fira-sans/latin-500.css';
import '@fontsource/fira-sans/latin-600.css';
import '@fontsource/fira-sans/latin-700.css';
import '@public-ui/components/assets/kolicons/style.css';
import '@public-ui/theme-kern/assets/material-symbols-subset/style.css';

// Style
import './style.scss';

// App
import './react.main';

// PWA (optional, nur mit `pnpm build:pwa`)
if (import.meta.env.MODE === 'pwa') {
	void import('./services/pwa').then(({ registerServiceWorker }) => registerServiceWorker());
}
