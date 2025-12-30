# UI Replication Guide: Employee Nest Design System

This guide details the styling, colors, typography, and animation systems used in the "Employee Nest" application. Follow these instructions to replicate the exact UI in another project.

## 1. Technology Stack Requirements

To fully replicate the design, ensure your project uses the following core dependencies:

- **Framework**: Next.js (App Router recommended)
- **Styling**: Tailwind CSS **v4.0+** (CSS-first configuration)
- **Icons**: `lucide-react`
- **Animation**: `tailwindcss-animate`
- **Fonts**: `next/font/google` (Inter & Geist Mono)

## 2. Typography

The application uses a modern, clean font stack.

### Font Families

- **Primary (Sans)**: `Inter` (Google Fonts)
- **Monospace**: `Geist Mono` (Google Fonts)

### Implementation (`app/layout.tsx`)

```tsx
import { Inter, Geist_Mono } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body className={`${inter.variable} ${geistMono.variable} font-sans antialiased`}>
                {children}
            </body>
        </html>
    )
}
```

## 3. Color Palette (OKLCH)

The design system uses the **OKLCH** color space for superior perceptual uniformity. These values are defined as CSS variables in `globals.css`.

### Light Mode Theme

| Token           | OKLCH Value       | Description                       |
| --------------- | ----------------- | --------------------------------- |
| **Background**  | `0.985 0.002 260` | Very light cool gray/white        |
| **Foreground**  | `0.145 0.01 260`  | Deep gray/black text              |
| **Card**        | `1 0 0`           | Pure white                        |
| **Primary**     | `0.45 0.15 265`   | **Deep Indigo** - Brand color     |
| **Secondary**   | `0.96 0.005 260`  | Light gray for secondary elements |
| **Accent**      | `0.7 0.14 180`    | **Vibrant Teal** - Highlights     |
| **Destructive** | `0.55 0.22 25`    | Red - Errors/Delete               |
| **Success**     | `0.65 0.18 155`   | Emerald Green - Success states    |
| **Muted**       | `0.965 0.005 260` | Backgrounds for muted sections    |
| **Border**      | `0.92 0.005 260`  | Subtle borders                    |

### Dark Mode Theme

| Token          | OKLCH Value      | Description                      |
| -------------- | ---------------- | -------------------------------- |
| **Background** | `0.11 0.015 265` | Deep midnight blue/gray          |
| **Foreground** | `0.96 0.005 260` | Off-white text                   |
| **Primary**    | `0.7 0.12 265`   | Brighter Indigo for dark mode    |
| **Card**       | `0.15 0.015 265` | Slightly lighter dark background |

## 4. CSS Configuration (`app/globals.css`)

This is the **critical** file to copy. It defines the Tailwind v4 theme, variables, and custom animations.

```css
@import 'tailwindcss';
@import 'tw-animate-css';

@custom-variant dark (&:is(.dark *));

:root {
    /* Core Colors */
    --background: oklch(0.985 0.002 260);
    --foreground: oklch(0.145 0.01 260);
    --card: oklch(1 0 0);
    --card-foreground: oklch(0.145 0.01 260);
    --popover: oklch(1 0 0);
    --popover-foreground: oklch(0.145 0.01 260);

    /* Brand Colors */
    --primary: oklch(0.45 0.15 265);
    --primary-foreground: oklch(0.99 0 0);
    --secondary: oklch(0.96 0.005 260);
    --secondary-foreground: oklch(0.25 0.01 260);
    --accent: oklch(0.7 0.14 180);
    --accent-foreground: oklch(0.15 0.01 180);

    /* Status Colors */
    --destructive: oklch(0.55 0.22 25);
    --destructive-foreground: oklch(0.99 0 0);
    --success: oklch(0.65 0.18 155);
    --success-foreground: oklch(0.99 0 0);
    --warning: oklch(0.8 0.15 85);
    --warning-foreground: oklch(0.25 0.05 85);
    --info: oklch(0.6 0.15 240);
    --info-foreground: oklch(0.99 0 0);

    /* UI Elements */
    --muted: oklch(0.965 0.005 260);
    --muted-foreground: oklch(0.45 0.01 260);
    --border: oklch(0.92 0.005 260);
    --input: oklch(0.92 0.005 260);
    --ring: oklch(0.45 0.15 265);

    /* Radius */
    --radius: 0.625rem;

    /* Sidebar Specifics */
    --sidebar: oklch(0.985 0.002 260);
    --sidebar-foreground: oklch(0.145 0.01 260);
    --sidebar-primary: oklch(0.45 0.15 265);
    --sidebar-primary-foreground: oklch(0.99 0 0);
    --sidebar-accent: oklch(0.95 0.01 265);
    --sidebar-accent-foreground: oklch(0.25 0.01 260);
    --sidebar-border: oklch(0.92 0.005 260);
    --sidebar-ring: oklch(0.45 0.15 265);
}

.dark {
    --background: oklch(0.11 0.015 265);
    --foreground: oklch(0.96 0.005 260);
    --card: oklch(0.15 0.015 265);
    --card-foreground: oklch(0.96 0.005 260);
    --popover: oklch(0.15 0.015 265);
    --popover-foreground: oklch(0.96 0.005 260);
    --primary: oklch(0.7 0.12 265);
    --primary-foreground: oklch(0.11 0.015 265);
    --secondary: oklch(0.2 0.015 265);
    --secondary-foreground: oklch(0.96 0.005 260);
    --muted: oklch(0.2 0.015 265);
    --muted-foreground: oklch(0.6 0.01 260);
    --accent: oklch(0.6 0.12 180);
    --accent-foreground: oklch(0.96 0.005 260);
    --destructive: oklch(0.5 0.2 25);
    --destructive-foreground: oklch(0.96 0.005 260);
    --success: oklch(0.55 0.15 155);
    --success-foreground: oklch(0.96 0.005 260);
    --warning: oklch(0.7 0.13 85);
    --warning-foreground: oklch(0.11 0.015 265);
    --info: oklch(0.55 0.13 240);
    --info-foreground: oklch(0.96 0.005 260);
    --border: oklch(0.25 0.015 265);
    --input: oklch(0.25 0.015 265);
    --ring: oklch(0.7 0.12 265);
    --sidebar: oklch(0.13 0.015 265);
    --sidebar-foreground: oklch(0.96 0.005 260);
    --sidebar-primary: oklch(0.7 0.12 265);
    --sidebar-primary-foreground: oklch(0.11 0.015 265);
    --sidebar-accent: oklch(0.2 0.015 265);
    --sidebar-accent-foreground: oklch(0.96 0.005 260);
    --sidebar-border: oklch(0.25 0.015 265);
    --sidebar-ring: oklch(0.7 0.12 265);
}

@theme inline {
    --font-sans: 'Inter', 'Geist', 'Geist Fallback', system-ui, sans-serif;
    --font-mono: 'Geist Mono', 'Geist Mono Fallback', monospace;
    --color-background: var(--background);
    --color-foreground: var(--foreground);
    --color-card: var(--card);
    --color-card-foreground: var(--card-foreground);
    --color-popover: var(--popover);
    --color-popover-foreground: var(--popover-foreground);
    --color-primary: var(--primary);
    --color-primary-foreground: var(--primary-foreground);
    --color-secondary: var(--secondary);
    --color-secondary-foreground: var(--secondary-foreground);
    --color-muted: var(--muted);
    --color-muted-foreground: var(--muted-foreground);
    --color-accent: var(--accent);
    --color-accent-foreground: var(--accent-foreground);
    --color-destructive: var(--destructive);
    --color-destructive-foreground: var(--destructive-foreground);
    --color-success: var(--success);
    --color-success-foreground: var(--success-foreground);
    --color-warning: var(--warning);
    --color-warning-foreground: var(--warning-foreground);
    --color-info: var(--info);
    --color-info-foreground: var(--info-foreground);
    --color-border: var(--border);
    --color-input: var(--input);
    --color-ring: var(--ring);
    --radius-sm: calc(var(--radius) - 4px);
    --radius-md: calc(var(--radius) - 2px);
    --radius-lg: var(--radius);
    --radius-xl: calc(var(--radius) + 4px);
    --color-sidebar: var(--sidebar);
    --color-sidebar-foreground: var(--sidebar-foreground);
    --color-sidebar-primary: var(--sidebar-primary);
    --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
    --color-sidebar-accent: var(--sidebar-accent);
    --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
    --color-sidebar-border: var(--sidebar-border);
    --color-sidebar-ring: var(--sidebar-ring);
}

@layer base {
    * {
        @apply border-border outline-ring/50;
    }
    body {
        @apply bg-background text-foreground antialiased;
    }
}
```

## 5. Animation System

The app adds "premium" feel micro-animations. Add these to `@layer utilities` in your CSS:

```css
@layer utilities {
    .animate-fade-in {
        animation: fadeIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
    .animate-slide-up {
        animation: slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
    .animate-pulse-soft {
        animation: pulseSoft 2s ease-in-out infinite;
    }
    .hover-lift {
        transition:
            transform 0.2s cubic-bezier(0.4, 0, 0.2, 1),
            box-shadow 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .hover-lift:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px -5px rgba(0, 0, 0, 0.1);
    }
}

@keyframes fadeIn {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}
@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(16px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
```

## 6. Components Configuration (`components.json`)

If initializing Shadcn UI, use these settings:

- **Style**: New York
- **Base Color**: Neutral
- **CSS Variables**: Yes
- **Border Radius**: 0.625rem (approx 10px)

## 7. Key Design Principles to Follow

- **Glassmorphism**: Use `bg-white/50 backdrop-blur-md` for floating headers or overlays.
- **Borders**: Extremely subtle borders (`oklch(0.92 0.005 260)`), relying more on spacing and shadows.
- **Shadows**: Soft, diffused shadows (`shadow-sm`, `shadow-md`) rather than harsh outlines.
- **Spacing**: Generous padding (`p-6` or `p-8` for container cards) to create breathing room.
