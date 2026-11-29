import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { ROLES } from '../utils/constants';
import LanguageToggle from './LanguageToggle';

const LINKS = {
  [ROLES.CUSTOMER]: [
    { to: '/', key: 'nav.home' },
    { to: '/my-bookings', key: 'nav.myBookings' }
  ],
  [ROLES.PANDIT]: [
    { to: '/pandit/bookings', key: 'nav.panditBookings' },
    { to: '/pandit/profile', key: 'nav.profile' }
  ],
  [ROLES.ADMIN]: [
    { to: '/admin', key: 'nav.dashboard', end: true },
    { to: '/admin/bookings', key: 'nav.bookings' },
    { to: '/admin/pandits', key: 'nav.pandits' },
    { to: '/admin/users', key: 'nav.users' },
    { to: '/admin/locations', key: 'nav.locations' },
    { to: '/admin/pujas', key: 'nav.home' }
  ]
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const links = user ? LINKS[user.role] ?? [] : [];

  return (
    <header className="site-header">
      <div className="nav">
        <Link to="/" className="brand" aria-label="PanditJi home">
          <span className="brand-mark" aria-hidden="true" />
          PanditJi
        </Link>
        <nav className="nav-links" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>{t(l.key)}</NavLink>
          ))}
        </nav>
        <div className="nav-user">
          <LanguageToggle />
          {user ? (
            <>
              <span className="nav-name">{user.fullName} <small>({t(`role.${user.role}`)})</small></span>
              <button className="btn btn-ghost" onClick={() => { logout(); navigate('/'); }}>{t('nav.logout')}</button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/login">{t('nav.login')}</Link>
              <Link className="btn btn-primary" to="/register">{t('nav.register')}</Link>
            </>
          )}
        </div>
      </div>
      <div className="toran" aria-hidden="true" />
    </header>
  );
}
