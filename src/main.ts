import '@fontsource/space-grotesk/400.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/jetbrains-mono/700.css'
import './styles/main.css'

const root = document.getElementById('app')
if (root) root.innerHTML = '<main style="padding:48px;font:16px system-ui;color:#eaf1ff">Kestrel Station is booting…</main>'

if (new URLSearchParams(location.search).has('stage')) {
  import('./devStage').then((m) => m.startDevStage())
}
