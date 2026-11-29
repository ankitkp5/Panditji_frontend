import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { getErrorMessage } from '../../api/client';
import { ErrorBox } from '../../components/Feedback';
import { ROLES } from '../../utils/constants';
import AuthShell from '../../components/AuthShell';
import PasswordInput from '../../components/PasswordInput';
import { locationApi } from '../../api/locationApi';
import { useFetch } from '../../hooks/useFetch';

export default function RegisterPage() {
  const { register } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    fullName: '', phone: '', email: '', password: '', city: '', pincode: '',
    role: params.get('role') === ROLES.PANDIT ? ROLES.PANDIT : ROLES.CUSTOMER
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const { data: cities } = useFetch(() => locationApi.cities(false), []);
  const chosenCity = cities?.find((c) => c.name === form.city);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await register({ ...form, email: form.email || null, pincode: form.pincode || null });
      navigate(user.role === ROLES.PANDIT ? '/pandit/profile' : '/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell deity="lakshmi">
    <div className="auth-card">
      <h1>{t('reg.title')}</h1>
      <form onSubmit={submit} className="form">
        <fieldset className="role-switch">
          <legend>{t('reg.who')}</legend>
          {[{ v: ROLES.CUSTOMER, t: t('reg.customer') }, { v: ROLES.PANDIT, t: t('reg.pandit') }].map((o) => (
            <label key={o.v} className={form.role === o.v ? 'active' : ''}>
              <input type="radio" name="role" value={o.v} checked={form.role === o.v} onChange={set('role')} />
              {o.t}
            </label>
          ))}
        </fieldset>
        <label>{t('reg.name')}
          <input className="input" required minLength={2} value={form.fullName} onChange={set('fullName')} autoComplete="name" />
        </label>
        <label>{t('reg.phone')}
          <input className="input" required pattern="[6-9][0-9]{9}" inputMode="numeric" maxLength={10}
                 title={t('reg.phoneTitle')} value={form.phone} onChange={set('phone')} autoComplete="tel" />
        </label>
        <div className="row-2">
          <label>{t('reg.city')}
            <select className="input" required value={form.city} onChange={set('city')}>
              <option value="">{t('reg.choose')}</option>
              {cities?.map((c) => <option key={c.id} value={c.name}>{c.name}{c.isActive ? '' : t('reg.comingSoon')}</option>)}
            </select>
          </label>
          <label>{t('reg.pincode')} {form.role === ROLES.CUSTOMER ? '' : t('reg.optional')}
            <input className="input" pattern="[0-9]{6}" inputMode="numeric" maxLength={6} required={form.role === ROLES.CUSTOMER}
                   value={form.pincode} onChange={set('pincode')} autoComplete="postal-code" />
          </label>
        </div>
        {chosenCity && !chosenCity.isActive && (
          <p className="muted">{t('reg.cityInactive', { city: form.city })}</p>
        )}
        <label>{t('reg.email')}
          <input className="input" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        </label>
        <label>{t('reg.password')}
          <PasswordInput required minLength={6} value={form.password} onChange={set('password')} autoComplete="new-password" />
        </label>
        <ErrorBox message={error} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? t('reg.busy') : t('reg.submit')}</button>
      </form>
      <p className="muted auth-foot">{t('reg.have')} <Link to="/login">{t('reg.loginLink')}</Link></p>
    </div>
    </AuthShell>
  );
}
