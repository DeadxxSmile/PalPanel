// PalPanel — renderer entry point.
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './renderer/App.jsx'
import './renderer/styles/global.css'

const appRoot = ReactDOM.createRoot(document.getElementById('root'))

appRoot.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
