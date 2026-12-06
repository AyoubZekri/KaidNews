import { useState } from 'react';
import { useAuth } from '../../../../core/context/AuthContext';

/** «تذكرني»: the last sign-in's email and password, filled in again on the next visit to the sign-in page */
const SAVED = 'kn-remember-login';

const readSaved = (): { email: string; password: string } | null => {
  try {
    const v = JSON.parse(localStorage.getItem(SAVED) || 'null');
    return v && typeof v.email === 'string' ? { email: v.email, password: String(v.password || '') } : null;
  } catch {
    return null;
  }
};

/** The sign-in form (shared by the computer's page and the phone's) */
export const useLoginController = () => {
  const { login } = useAuth();
  const [saved] = useState(readSaved);
  const [email, setEmail] = useState(saved?.email ?? '');
  const [password, setPassword] = useState(saved?.password ?? '');
  // Ticked by default, and as it was left last time
  const [remember, setRemember] = useState(() => {
    try { return localStorage.getItem('kn-remember-off') === null; } catch { return true; }
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email.trim(), password, remember);
      try {
        if (remember) {
          localStorage.setItem(SAVED, JSON.stringify({ email: email.trim(), password }));
          localStorage.removeItem('kn-remember-off');
        } else {
          localStorage.removeItem(SAVED);
          localStorage.setItem('kn-remember-off', '1');
        }
      } catch { /* storage blocked: only not remembered */ }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تسجيل الدخول');
      setIsLoading(false);
    }
  };

  return { email, setEmail, password, setPassword, remember, setRemember, error, isLoading, handleLogin };
};

export type LoginController = ReturnType<typeof useLoginController>;
