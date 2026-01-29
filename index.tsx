
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Debug: Verificar que la API key está disponible
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
console.log('VITE_GEMINI_API_KEY disponible:', !!apiKey);
if (!apiKey) {
  console.warn('⚠️ VITE_GEMINI_API_KEY no está definida. Verifica tu archivo .env');
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
