/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
	],
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px',
			},
		},
		extend: {
			colors: {
				// Design tokens - Primary colors
				primary: {
					50: '#E6F2FF',
					100: '#CCE5FF',
					500: '#3B82F6',
					600: '#2563EB',
					900: '#1E3A8A',
					DEFAULT: '#3B82F6',
					foreground: '#FFFFFF',
				},
				// Design tokens - Secondary colors
				secondary: {
					50: '#F5F3FF',
					100: '#EDE9FE',
					500: '#8B5CF6',
					600: '#7C3AED',
					DEFAULT: '#8B5CF6',
					foreground: '#FFFFFF',
				},
				// Design tokens - Accent colors
				accent: {
					50: '#FFF7ED',
					500: '#F97316',
					600: '#EA580C',
					DEFAULT: '#F97316',
					foreground: '#FFFFFF',
				},
				// Design tokens - Neutral colors
				neutral: {
					0: '#FFFFFF',
					50: '#F9FAFB',
					100: '#F3F4F6',
					200: '#E5E7EB',
					400: '#9CA3AF',
					600: '#4B5563',
					800: '#1F2937',
					900: '#111827',
				},
				// Semantic colors
				success: '#10B981',
				warning: '#F59E0B',
				error: '#EF4444',
				info: '#3B82F6',
				// Shadcn UI compatibility
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))',
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))',
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))',
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))',
				},
			},
			// Design tokens - Spacing (4pt grid)
			spacing: {
				'1': '4px',
				'2': '8px',
				'3': '12px',
				'4': '16px',
				'6': '24px',
				'8': '32px',
				'12': '48px',
				'16': '64px',
				'24': '96px',
			},
			// Design tokens - Border radius
			borderRadius: {
				'sm': '8px',
				'md': '12px',
				'lg': '16px',
				'xl': '24px',
				'full': '9999px',
			},
			// Design tokens - Box shadow
			boxShadow: {
				'sm': '0 1px 2px rgba(0, 0, 0, 0.05)',
				'md': '0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.05)',
				'lg': '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
				'xl': '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',
			},
			// Design tokens - Font family
			fontFamily: {
				sans: ['Inter', 'PingFang SC', 'Microsoft YaHei', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
			},
			// Design tokens - Font size
			fontSize: {
				'hero': '48px',
				'h1': '32px',
				'h2': '24px',
				'h3': '18px',
				'body': '16px',
				'small': '14px',
				'caption': '12px',
			},
			// Design tokens - Animation duration
			transitionDuration: {
				'fast': '200ms',
				'normal': '300ms',
				'slow': '400ms',
			},
			keyframes: {
				'accordion-down': {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
}
