import { AppRouter } from './routes'
import { ThemeToggle } from './components/ui/theme-toggle'

export function App() {
    return (
        <>
            <div className="fixed top-4 right-4 z-50">
                <ThemeToggle />
            </div>
            <AppRouter />
        </>
    )
}
