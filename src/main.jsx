import '@vitejs/plugin-react/preamble'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { getTheme, setTheme } from './utils/theme.js'

async function loadStaffNavigation() {
  const staffLoginUrl = new URL(import.meta.env.VITE_STAFF_LOGIN_URL || '/Staff/Login', location.href)
  if (staffLoginUrl.origin !== location.origin || document.querySelector('script[data-hopon-navigation]')) return

  await new Promise(resolve => {
    const script = document.createElement('script')
    script.src = '/js/navigation.js'
    script.dataset.hoponNavigation = ''
    script.onload = resolve
    script.onerror = () => {
      script.remove()
      resolve()
    }
    document.head.append(script)
  })
}

class HoponPassenger extends HTMLElement {
  connectedCallback() {
    this.root = ReactDOM.createRoot(this)
    this.root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    )
  }

  disconnectedCallback() {
    this.root.unmount()
  }
}

setTheme(getTheme())
loadStaffNavigation().then(() => customElements.define('hopon-passenger', HoponPassenger))
