import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AccountDayPage } from './features/movements/AccountDayPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AccountDayPage />
  </StrictMode>,
);
