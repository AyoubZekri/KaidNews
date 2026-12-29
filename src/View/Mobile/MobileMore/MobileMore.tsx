import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useAuth } from '../../../core/context/AuthContext';
import { MobileAppBar } from '../widgets/MobileAppBar';
import { useNavPages } from '../MobileBottomNav/MobileBottomNav';
import './MobileMore.css';

/**
 * The phone's «المزيد» (OEO's): who I am, then the pages the bottom bar has no room for, under «الإدارة»
 * (opened from the bar's last button when the pages are more than five).
 */
export const MobileMore: React.FC<{ onNavigate: (name: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { more } = useNavPages();
  const name = user?.fullName || 'المستخدم';
  const roleName = user?.role_name || user?.position || 'مستخدم';

  return (
    <div className="mo-page" dir="rtl">
      <MobileAppBar title="المزيد" />

      <section className="mo-account">
        <span className="mo-avatar">
          {user?.photo ? <img src={user.photo} alt="" /> : name.charAt(0)}
        </span>
        <div className="mo-account-text">
          <strong>{name}</strong>
          <span>{roleName}</span>
        </div>
      </section>

      <section className="mo-group">
        <h2>الإدارة</h2>
        <div className="mo-grid">
          {more.map(({ name: page, label, icon: Icon, color }) => (
            <button
              key={page}
              type="button"
              className="mo-tile"
              style={{ '--mo-color': color } as React.CSSProperties}
              onClick={() => onNavigate(page)}
            >
              <span className="mo-tile-icon"><Icon size={22} /></span>
              <span className="mo-tile-label">{label}</span>
              <ChevronLeft size={18} className="mo-tile-go" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
