// src/index.js
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App';

// Récupère l'élément DOM où l'application React doit être injectée
const container = document.getElementById('root');
const root = createRoot(container);

// Rend l'application. 
// StrictMode est utile pour détecter les problèmes potentiels en développement.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);