import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import App from './App';
import { ExpensesProvider } from '@/context/ExpensesContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ExpensesProvider>
        <App />
        <Toaster position="top-right" theme="dark" closeButton />
      </ExpensesProvider>
    </BrowserRouter>
  </StrictMode>,
);
