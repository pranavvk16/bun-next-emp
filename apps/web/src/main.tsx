import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './App'
import { ThemeProvider } from './components/ui/theme-provider'
import './styles/globals.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
    throw new Error('Root element not found. Make sure there is a div with id="root" in your HTML.')
}

// @ts-ignore - CreateRoot type definition issue
ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
            <App />
        </ThemeProvider>
    </React.StrictMode>
)
