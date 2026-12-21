export const registerServiceWorker = () => {
	if ('serviceWorker' in navigator) {
		navigator.serviceWorker.register('sw.js').catch((error: unknown) => {
			console.warn('Error during service worker registration:', error);
		});
	}
};
