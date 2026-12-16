import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/inter'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import './index.css'
import { Theme } from '@astryxdesign/core/theme'
import { saiTheme } from './sai-theme.ts'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* mode="light" is deliberate and permanent: Vasee's approved
        design is the light pale-mint site, always. Without this the
        theme follows the visitor's system scheme and the site renders
        black on dark-mode devices, which he rejected. */}
    <Theme theme={saiTheme} mode="light">
      <App />
    </Theme>
  </StrictMode>,
)
