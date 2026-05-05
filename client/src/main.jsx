import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import { injectColors } from './styles/injectColors'
import App from './App.jsx'

injectColors()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
