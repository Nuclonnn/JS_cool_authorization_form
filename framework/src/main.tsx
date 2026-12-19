import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './form.css';
import { App } from './App';

const rootElement = document.querySelector('#root');
if (!rootElement) {
  throw new Error('Контейнер #root не найден на странице.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
