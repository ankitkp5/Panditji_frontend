import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/client';
import { ErrorBox } from '../../components/Feedback';
import { ROLES } from '../../utils/constants';
import { locationApi } from '../../api/locationApi';
import { useFetch } from '../../hooks/useFetch';

export default function RegisterPage() {
  const { register } = useAuth();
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
    <div className="auth-card">
      <h1>Account banayein</h1>
      <form onSubmit={submit} className="form">
        <fieldset className="role-switch">
          <legend>Aap kaun hain?</legend>
          {[{ v: ROLES.CUSTOMER, t: 'Puja book karna hai' }, { v: ROLES.PANDIT, t: 'Main Pandit ji hoon' }].map((o) => (
            <label key={o.v} className={form.role === o.v ? 'active' : ''}>
              <input type="radio" name="role" value={o.v} checked={form.role === o.v} onChange={set('role')} />
              {o.t}
            </label>
          ))}
        </fieldset>
        <label>Pura naam
          <input className="input" required minLength={2} value={form.fullName} onChange={set('fullName')} autoComplete="name" />
        </label>
        <label>Mobile number
          <input className="input" required pattern="[6-9][0-9]{9}" inputMode="numeric" maxLength={10}
                 title="10 digit mobile number" value={form.phone} onChange={set('phone')} autoComplete="tel" />
        </label>
        <div className="row-2">
          <label>Shehar
            <select className="input" required value={form.city} onChange={set('city')}>
              <option value="">Chunein</option>
              {cities?.map((c) => <option key={c.id} value={c.name}>{c.name}{c.isActive ? '' : ' (jaldi aa rahe hain)'}</option>)}
            </select>
          </label>
          <label>Pincode {form.role === ROLES.CUSTOMER ? '' : '(optional)'}
            <input className="input" pattern="[0-9]{6}" inputMode="numeric" maxLength={6} required={form.role === ROLES.CUSTOMER}
                   value={form.pincode} onChange={set('pincode')} autoComplete="postal-code" />
          </label>
        </div>
        {chosenCity && !chosenCity.isActive && (
          <p className="muted">{form.city} me abhi service shuru nahi hui hai. Account bana lijiye — service shuru hote hi aap book kar payenge.</p>
        )}
        <label>Email (optional)
          <input className="input" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        </label>
        <label>Password (kam se kam 6 characters)
          <input className="input" type="password" required minLength={6} value={form.password} onChange={set('password')} autoComplete="new-password" />
        </label>
        <ErrorBox message={error} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Account ban raha hai…' : 'Account banayein'}</button>
      </form>
      <p className="muted">Pehle se account hai? <Link to="/login">Login karein</Link></p>
    </div>
  );
}
