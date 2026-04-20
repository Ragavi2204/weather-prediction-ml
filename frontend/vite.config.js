import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        // Proxy API requests to backend during development
        proxy: {
            '/api': {
                target: 'http://localhost:8010',
                changeOrigin: true,
                // The line `setAlerts(alertsRes || []);` is not valid Vite configuration.
                // Assuming it was intended for a different file or was a mistake in this context.
                // Retaining `secure: false` as it's a valid proxy option and no explicit removal was given for it.
                secure: false,
            },
        },
    },
});
