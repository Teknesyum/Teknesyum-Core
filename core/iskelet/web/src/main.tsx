import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../teknesyum-ui/react/theme.css';
import '../teknesyum-ui/react/temalar.css';
import './dil';
import './app.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
