import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import './i18n';
import { AuthProvider, useAuth } from './core/context/AuthContext';
import { Login } from './View/Screen/Auth/Login/Login';
import { watchDataChanges } from './core/api/dataChanged';
import { startLatinDigits } from './core/functions/latinDigits';

// Western digits (0123456789) everywhere, whatever the phone's language
startLatinDigits();
watchDataChanges();

/** Signed in: the app; else the sign-in page */
const Root = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <App /> : <Login />;
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <Root />
    </AuthProvider>
  </StrictMode>,
)
