import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { getErrorMessage } from '../../api/client';
import { ErrorBox } from '../../components/Feedback';
import { ROLES } from '../../utils/constants';
import AuthShell from '../../components/AuthShell';
import PasswordInput from '../../components/PasswordInput';

export function homeForRole(role) {
  if (role === ROLES.ADMIN) return '/admin';
  if (role === ROLES.PANDIT) return '/pandit/bookings';
  return '/';
}

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useLang();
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
    <AuthShell deity="ganesha">
    <div className="auth-card">
      <h1>{t('login.title')}</h1>
      <p className="auth-sub">{t('login.sub')}</p>
      {params.get('expired') && <p className="muted">{t('login.expired')}</p>}
      {params.get('reset') && <p className="alert alert-success">{t('login.resetDone')}</p>}
      <form onSubmit={submit} className="form">
        <label>{t('login.id')}
          <input className="input" required autoComplete="username" value={form.phoneOrEmail}
                 onChange={(e) => setForm({ ...form, phoneOrEmail: e.target.value })} />
        </label>
        <label>{t('login.password')}
          <PasswordInput required autoComplete="current-password" value={form.password}
                 onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <p className="forgot-link"><Link to="/forgot-password">{t('login.forgot')}</Link></p>
        <ErrorBox message={error} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? t('login.busy') : t('login.submit')}</button>
      </form>
      <p className="muted auth-foot">{t('login.newHere')} <Link to="/register">{t('login.createAccount')}</Link></p>
    </div>
    </AuthShell>
  );
}
