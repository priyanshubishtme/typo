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
import './styles/story.css'
import './styles/settings.css'
import { App } from './app'
import { sfx, voice } from './audio/sound'

const root = document.getElementById('app')

if (root) {
  if (new URLSearchParams(location.search).has('stage')) {
    import('./devStage').then((m) => m.startDevStage())
  } else {
    const app = new App(root)
    ;(window as unknown as { __app?: App; __kestrel?: unknown }).__app = app
    ;(window as unknown as { __kestrel?: unknown }).__kestrel = { sfx, voice }
    app.start()
  }
}
