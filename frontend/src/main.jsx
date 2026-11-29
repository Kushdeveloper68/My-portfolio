import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

/* No <StrictMode>: its dev-only double mount would start the GPU/ScrollTrigger engines twice. Production is unaffected either way. */
createRoot(document.getElementById('root')).render(<App />)
