import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig(({ mode }) => {
    // Load env file based on `mode` in the current working directory.
    // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
    const env = loadEnv(mode, process.cwd(), '')

    const PORT = parseInt(env.PORT || '3000')
    const API_URL = env.VITE_API_PROXY_TARGET || 'http://localhost:3001'

    return {
        plugins: [react(), tailwindcss()],
        resolve: {
            alias: {
                '@': path.resolve(__dirname, './src'),
            },
        },
        server: {
            port: PORT,
            proxy: {
                '/api': {
                    target: API_URL,
                    changeOrigin: true,
                },
            },
        },
    }
})
