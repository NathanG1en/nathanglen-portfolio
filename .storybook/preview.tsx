import type { Preview } from '@storybook/nextjs-vite'
import { mswLoader } from 'msw-storybook-addon/csf3'
import '../src/app/globals.css'
import { ThemeProvider } from '../src/app/components/ThemeProvider'
import { mswHandlers } from './msw-handlers'

const preview: Preview = {
  decorators: [
    (Story) => (
      <ThemeProvider>
        <div className="bg-desk-bg text-desk-ink font-sans antialiased">
          <Story />
        </div>
      </ThemeProvider>
    ),
  ],
  loaders: [mswLoader()],
  async beforeEach({ msw }) {
    msw.use(...mswHandlers)
    localStorage.setItem('portfolio-theme', 'light')
    localStorage.setItem('portfolio-accent', 'forest')
  },
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo'
    }
  },
};

export default preview;