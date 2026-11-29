import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { useCooldown } from '../../hooks/useCooldown';
import { ErrorBox } from '../../components/Feedback';

/** Login ke baad ek baar: email add karo -> OTP se verify. */
export default function VerifyEmailPage() {
  const { user, updateUser } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const [step, setStep] = useState(user.email ? 'otp' : 'email');
  const [email, setEmail] = useState(user.email || '');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(user.emailVerified === true);
  const [busy, setBusy] = useState(false);
  const [left, startCooldown] = useCooldown(60);

  const guard = async (fn) => {
    setBusy(true); setError('');
    try { await fn(); } catch (err) { setError(getErrorMessage(err)); } finally { setBusy(false); }
  };

  const saveEmail = (e) => {
    e.preventDefault();
    guard(async () => {
      updateUser(await authApi.setEmail(email.trim()));
      startCooldown();                       // OTP backend ne apne aap bhej diya
      setStep('otp');
    });
  };

  const resend = () => guard(async () => { await authApi.sendEmailOtp(); startCooldown(); });

  const verify = (e) => {
    e.preventDefault();
    guard(async () => {
      updateUser(await authApi.verifyEmail(code.trim()));
      setDone(true);
    });
  };

  if (done) {
    return (
      <section className="section narrow">
        <div className="card">
          <h1>{t('ev.title')}</h1>
          <p className="alert alert-success">{t('ev.done')}</p>
          <button className="btn btn-primary" onClick={() => navigate(-1)}>{t('ev.back')}</button>
        </div>
      </section>
    );
  }

  return (
    <section className="section narrow">
      <div className="card">
        <h1>{t('ev.title')}</h1>
        {step === 'email' ? (
          <form onSubmit={saveEmail} className="form">
            <label>{t('ev.emailLabel')}
              <input className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <ErrorBox message={error} />
            <button className="btn btn-primary" disabled={busy}>{t('ev.save')}</button>
          </form>
        ) : (
          <form onSubmit={verify} className="form">
            <p className="muted">{t('ev.sentInfo', { email: user.email || email })}</p>
            <label>{t('ev.codeLabel')}
              <input className="input" required inputMode="numeric" maxLength={6} pattern="[0-9]{6}" autoComplete="one-time-code"
                     value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
            </label>
            <ErrorBox message={error} />
            <button className="btn btn-primary" disabled={busy}>{t('ev.verify')}</button>
            <button type="button" className="btn btn-ghost" disabled={busy || left > 0} onClick={resend}>
              {left > 0 ? t('ev.resendIn', { n: left }) : t('ev.resend')}
            </button>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => { setStep('email'); setError(''); }}>{t('ev.change')}</button>
          </form>
        )}
      </div>
    </section>
  );
}
