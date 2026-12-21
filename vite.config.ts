import react from '@vitejs/plugin-react';
import UnoCSS from 'unocss/vite';
import { defineConfig } from 'vite';

import { slim } from './vite/slim.ts';

export default defineConfig({
	// Relative Pfade: Die Anwendung wird unter wechselnden Unterverzeichnissen ausgeliefert.
	base: './',
	plugins: [react(), UnoCSS(), slim({ fontTexts: { 'fira-sans/latin-700.css': 'KoliBri' } })],
	build: {
		// Schriften als Dateien: Eingebettete data:-URLs blockiert eine strenge Content Security Policy.
		assetsInlineLimit: 0,
	},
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
});
