import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/client';
import { ErrorBox } from '../../components/Feedback';
import { ROLES } from '../../utils/constants';

export function homeForRole(role) {
  if (role === ROLES.ADMIN) return '/admin';
  if (role === ROLES.PANDIT) return '/pandit/bookings';
  return '/';
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ phoneOrEmail: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login(form.phoneOrEmail, form.password);
      navigate(params.get('next') || homeForRole(user.role), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-card">
      <h1>Login</h1>
      {params.get('expired') && <p className="muted">Session khatam ho gaya. Dobara login karein.</p>}
      <form onSubmit={submit} className="form">
        <label>Mobile number ya email
          <input className="input" required autoComplete="username" value={form.phoneOrEmail}
                 onChange={(e) => setForm({ ...form, phoneOrEmail: e.target.value })} />
        </label>
        <label>Password
          <input className="input" type="password" required autoComplete="current-password" value={form.password}
                 onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <ErrorBox message={error} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Login ho raha hai…' : 'Login karein'}</button>
      </form>
      <p className="muted">Naya account? <Link to="/register">Account banayein</Link></p>
    </div>
  );
}
