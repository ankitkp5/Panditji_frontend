import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';

const LINKS = {
  [ROLES.CUSTOMER]: [
    { to: '/', label: 'Pujayein' },
    { to: '/my-bookings', label: 'Meri bookings' }
  ],
  [ROLES.PANDIT]: [
    { to: '/pandit/bookings', label: 'Meri pujayein' },
    { to: '/pandit/profile', label: 'Profile' }
  ],
  [ROLES.ADMIN]: [
    { to: '/admin', label: 'Dashboard', end: true },
    { to: '/admin/bookings', label: 'Bookings' },
    { to: '/admin/pandits', label: 'Pandit ji' },
    { to: '/admin/users', label: 'Log' },
    { to: '/admin/locations', label: 'Locations' },
    { to: '/admin/pujas', label: 'Pujayein' }
  ]
};

export default function Navbar() {
  const { user, logout } = useAuth();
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
            <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
          ))}
        </nav>
        <div className="nav-user">
          {user ? (
            <>
              <span className="nav-name">{user.fullName} <small>({user.role === 'Pandit' ? 'Pandit ji' : user.role})</small></span>
              <button className="btn btn-ghost" onClick={() => { logout(); navigate('/'); }}>Logout</button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/login">Login</Link>
              <Link className="btn btn-primary" to="/register">Account banayein</Link>
            </>
          )}
        </div>
      </div>
      <div className="toran" aria-hidden="true" />
    </header>
  );
}
