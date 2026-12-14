import '@vitejs/plugin-react/preamble'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { getTheme, setTheme } from './utils/theme.js'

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
