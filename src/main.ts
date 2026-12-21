import '@fontsource/space-grotesk/400.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/jetbrains-mono/700.css'
import './styles/main.css'
import './styles/screens.css'
import './styles/dashboard.css'
import './styles/games.css'
import { App } from './app'

const root = document.getElementById('app')

if (root) {
  if (new URLSearchParams(location.search).has('stage')) {
    import('./devStage').then((m) => m.startDevStage())
  } else {
    const app = new App(root)
    ;(window as unknown as { __app?: App }).__app = app
    app.start()
  }
}
