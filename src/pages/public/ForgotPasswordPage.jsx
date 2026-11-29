import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import { getErrorMessage } from '../../api/client';
import { useLang } from '../../context/LanguageContext';
import { useCooldown } from '../../hooks/useCooldown';
import { ErrorBox } from '../../components/Feedback';
import AuthShell from '../../components/AuthShell';
import PasswordInput from '../../components/PasswordInput';

/** Screen 1: mobile/email -> OTP bhejo. Screen 2: OTP + naya password. */
export default function ForgotPasswordPage() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [id, setId] = useState('');
  const [info, setInfo] = useState('');
  const [code, setCode] = useState('');
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [left, startCooldown] = useCooldown(60);

  const sendOtp = async (e) => {
    e?.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await authApi.forgotPassword(id.trim());
      setInfo(res.maskedEmail ? t('fp.sentTo', { email: res.maskedEmail }) : res.message);
      startCooldown();
      setStep(2);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await authApi.resetPassword(id.trim(), code.trim(), pw);
      navigate('/login?reset=1', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell deity="ganesha">
      <div className="auth-card">
        <h1>{t('fp.title')}</h1>
        {step === 1 ? (
          <>
            <p className="auth-sub">{t('fp.sub')}</p>
            <form onSubmit={sendOtp} className="form">
              <label>{t('fp.id')}
                <input className="input" required autoComplete="username" value={id} onChange={(e) => setId(e.target.value)} />
              </label>
              <ErrorBox message={error} />
              <button className="btn btn-primary btn-block" disabled={busy}>{busy ? t('fp.sending') : t('fp.send')}</button>
            </form>
          </>
        ) : (
          <>
            <p className="alert alert-info">{info}</p>
            <form onSubmit={reset} className="form">
              <label>{t('fp.code')}
                <input className="input" required inputMode="numeric" maxLength={6} pattern="[0-9]{6}" autoComplete="one-time-code"
                       value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
              </label>
              <label>{t('fp.newPw')}
                <PasswordInput required minLength={6} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
              </label>
              <ErrorBox message={error} />
              <button className="btn btn-primary btn-block" disabled={busy}>{busy ? t('fp.resetting') : t('fp.reset')}</button>
              <button type="button" className="btn btn-ghost btn-block" disabled={busy || left > 0} onClick={sendOtp}>
                {left > 0 ? t('fp.resendIn', { n: left }) : t('fp.resend')}
              </button>
            </form>
          </>
        )}
        <p className="muted auth-foot"><Link to="/login">{t('fp.back')}</Link></p>
      </div>
    </AuthShell>
  );
}
