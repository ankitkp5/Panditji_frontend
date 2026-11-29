import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

/** Email verified nahi to upar chhota banner (sirf jab backend ne emailVerified: false bheja ho) */
export default function EmailBanner() {
  const { user } = useAuth();
  const { t } = useLang();
  const { pathname } = useLocation();
  if (!user || user.emailVerified !== false || pathname === '/verify-email') return null;
  return (
    <div className="email-banner" role="status">
      <span>✉️ {t('ev.banner')}</span>
      <Link className="btn btn-sm btn-primary" to="/verify-email">{t('ev.bannerBtn')}</Link>
    </div>
  );
}
