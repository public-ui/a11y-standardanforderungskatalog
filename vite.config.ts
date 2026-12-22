import react from '@vitejs/plugin-react';
import UnoCSS from 'unocss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	// Relative Pfade: Die Anwendung wird unter wechselnden Unterverzeichnissen ausgeliefert.
	base: './',
	plugins: [react(), UnoCSS()],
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
