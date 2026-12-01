import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import './i18n';
import { AuthProvider, useAuth } from './core/context/AuthContext';
import { Login } from './View/Screen/Auth/Login/Login';
import { watchDataChanges } from './core/api/dataChanged';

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
