import React from 'react';
import { createRoot } from 'react-dom/client';
import './monacoSetup';
import App from './App';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
