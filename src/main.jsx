import '@vitejs/plugin-react/preamble'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { getTheme, setTheme } from './utils/theme.js'

const staffLoginUrl = new URL(import.meta.env.VITE_STAFF_LOGIN_URL || '/Staff/Login', location.href)
if (staffLoginUrl.origin === location.origin && !document.querySelector('[data-hopon-navigation]')) {
  const script = document.createElement('script')
  script.src = '/js/navigation.js'
  script.dataset.hoponNavigation = ''
  document.head.append(script)
}

class HoponPassenger extends HTMLElement {
  connectedCallback() {
    setTheme(getTheme())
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

customElements.define('hopon-passenger', HoponPassenger)
