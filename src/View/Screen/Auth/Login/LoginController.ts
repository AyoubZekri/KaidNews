import { useState } from 'react';
import { useAuth } from '../../../../core/context/AuthContext';

/** The sign-in form (shared by the computer's page and the phone's) */
export const useLoginController = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email.trim(), password, remember);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تسجيل الدخول');
      setIsLoading(false);
    }
  };

  return { email, setEmail, password, setPassword, remember, setRemember, error, isLoading, handleLogin };
};

export type LoginController = ReturnType<typeof useLoginController>;
