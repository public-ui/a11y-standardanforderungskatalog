import react from '@vitejs/plugin-react';
import UnoCSS from 'unocss/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => ({
	// Relative Pfade: Die Anwendung wird unter wechselnden Unterverzeichnissen ausgeliefert.
	base: './',
	plugins: [
		react(),
		UnoCSS(),
		// Die PWA ist vorbereitet, aber nicht Teil des normalen Builds: nur mit `pnpm build:pwa`.
		mode === 'pwa' &&
			VitePWA({
				filename: 'sw.js',
				// Die Registrierung übernimmt src/services/pwa.ts.
				injectRegister: false,
				// Die Icons erfasst schon globPatterns, doppelte Einträge lassen den Service Worker abbrechen.
				includeManifestIcons: false,
				manifestFilename: 'manifest.json',
				manifest: {
					name: 'Standardanforderungskatalog für die Barrierefreiheit',
					short_name: 'BMI StAB',
					description: 'Die Anwendung erstellt einen Anforderungskatalog zum Testen der Barrierefreiheit.',
					lang: 'de-DE',
					start_url: './',
					scope: './',
					display: 'standalone',
					theme_color: '#fff',
					background_color: '#fff',
					icons: [{ src: 'assets/kolibri.png', sizes: '1280x1280', type: 'image/png' }],
				},
				workbox: {
					skipWaiting: true,
					clientsClaim: true,
					globPatterns: ['**/*.{js,css,html,ico,png,svg,ttf,woff2}'],
					// Nur Dateien mit Hash im Namen gelten als unveränderlich, nicht die Dateien aus public/assets.
					dontCacheBustURLsMatching: /-[\w-]{8}\.\w+$/,
					// Die Icon-Schriften hängen Parameter an ihre URL, z. B. "?2xhh9z".
					ignoreURLParametersMatching: [/.*/],
					maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
					// Katalog, Konfiguration und Texte werden getrennt gepflegt: immer zuerst aus dem Netz laden.
					runtimeCaching: [{ urlPattern: /\/(config|locales)\/[^/]+\.(json|xlsx)$/, handler: 'NetworkFirst' }],
				},
			}),
	],
	server: {
		proxy: {
			'/oidc': {
				target: 'http://localhost:15000',
				changeOrigin: true,
				secure: false,
				ws: true,
			},
		},
	},
}));
