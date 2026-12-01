import React from 'react';
import { LogIn } from 'lucide-react';
import { CustomInput } from '../../../widget/CustomInput';
import { useIsMobile } from '../../../../core/functions/useIsMobile';
import { useLoginController } from './LoginController';
import { MobileLogin } from './MobileLogin';
import './Login.css';

const APP_NAME = 'القائد NEWS';

/** The sign-in page — OEO's: a card on the computer, the logo's header and a rising sheet on a phone */
export const Login: React.FC = () => {
  const c = useLoginController();
  const isMobile = useIsMobile();

  if (isMobile) return <MobileLogin c={c} />;

  return (
    <div className="login-wrapper" dir="rtl">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">
            <img src="/icon-192.png" alt={APP_NAME} />
          </div>
          <h1>مرحباً بعودتك</h1>
          <p>قم بتسجيل الدخول للوصول إلى لوحة التحكم</p>
        </div>

        <form className="login-form" onSubmit={c.handleLogin}>
          <CustomInput
            label="البريد الإلكتروني"
            type="email"
            dir="ltr"
            autoComplete="username"
            placeholder="example@kaidnews.com"
            required
            value={c.email}
            onChange={e => c.setEmail(e.target.value)}
          />

          <CustomInput
            label="كلمة المرور"
            type="password"
            dir="ltr"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            value={c.password}
            onChange={e => c.setPassword(e.target.value)}
          />

          <div className="login-options">
            <label className="checkbox-label" style={{ fontSize: '0.85rem' }}>
              <input type="checkbox" checked={c.remember} onChange={e => c.setRemember(e.target.checked)} />
              <span>تذكرني</span>
            </label>
          </div>

          {c.error && <div className="login-error" role="alert">{c.error}</div>}

          <button type="submit" className={`btn-login ${c.isLoading ? 'loading' : ''}`} disabled={c.isLoading}>
            {c.isLoading ? <span className="spinner"></span> : <><LogIn size={20} />تسجيل الدخول</>}
          </button>
        </form>
      </div>
    </div>
  );
};
