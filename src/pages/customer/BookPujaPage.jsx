import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { pujaApi } from '../../api/pujaApi';
import { bookingApi } from '../../api/bookingApi';
import { locationApi } from '../../api/locationApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { Loader, ErrorBox } from '../../components/Feedback';
import { formatINR, todayISO } from '../../utils/format';

export default function BookPujaPage() {
  const { pujaId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, lang } = useLang();
  const { data, loading, error, reload } = useFetch(
    () => Promise.all([pujaApi.get(pujaId), bookingApi.timeSlots()]), [pujaId]);

  const [form, setForm] = useState({ bookingDate: '', timeSlot: '', address: '', pincode: user?.pincode ?? '', notes: '' });
  const [place, setPlace] = useState(null);       // pincode check ka result
  const [checking, setChecking] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const runCheck = async (pincode) => {
    setPlace(null);
    if (pincode.length !== 6) return;
    setChecking(true);
    try {
      setPlace(await locationApi.check(pincode, 'Booking'));
    } catch (err) {
      setPlace({ isServiceable: false, message: getErrorMessage(err) });
    } finally {
      setChecking(false);
    }
  };

  const onPincode = (e) => {
    const pincode = e.target.value.replace(/\D/g, '').slice(0, 6);
    setForm({ ...form, pincode });
    runCheck(pincode);
  };

  // Customer ka saved pincode ho to page khulte hi check
  useEffect(() => {
    if (form.pincode.length === 6) runCheck(form.pincode);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Loader />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const [puja, slots] = data;

  const submit = async (e) => {
    e.preventDefault();
    if (!form.timeSlot) return setSubmitError(t('book.pickTime'));
    if (!place?.isServiceable) return setSubmitError(t('book.pickPin'));
    setBusy(true);
    setSubmitError('');
    try {
      const booking = await bookingApi.create({ ...form, city: place.city, pujaId: Number(pujaId), notes: form.notes || null });
      navigate('/my-bookings', { state: { justBooked: booking.bookingNo } });
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="book-layout">
      <form className="form panel" onSubmit={submit}>
        <h1>{lang === 'hi' && puja.nameHindi ? puja.nameHindi : puja.name} <span className="hindi">{lang === 'hi' ? puja.name : puja.nameHindi}</span></h1>

        <label>{t('book.pincode')}
          <input className="input" required inputMode="numeric" maxLength={6} value={form.pincode} onChange={onPincode}
                 placeholder={t('book.pincodePh')} />
        </label>
        {checking && <p className="muted">{t('book.checking')}</p>}
        {place && <p className={place.isServiceable ? 'pin-ok' : 'pin-no'} role="status">{place.message}</p>}

        <label>{t('book.date')}
          <input className="input" type="date" required min={todayISO()} value={form.bookingDate} onChange={set('bookingDate')} />
        </label>

        <fieldset className="slot-picker">
          <legend>{t('book.time')}</legend>
          <div className="slots">
            {slots.map((s) => (
              <button type="button" key={s} aria-pressed={form.timeSlot === s}
                      className={`slot ${form.timeSlot === s ? 'selected' : ''}`}
                      onClick={() => setForm({ ...form, timeSlot: s })}>
                {s}
              </button>
            ))}
          </div>
        </fieldset>

        <label>{t('book.address')}
          <textarea className="input" required minLength={10} rows={3} value={form.address} onChange={set('address')} />
        </label>
        <label>{t('book.notes')}
          <textarea className="input" rows={2} value={form.notes} onChange={set('notes')}
                    placeholder={t('book.notesPh')} />
        </label>

        <ErrorBox message={submitError} />
        <button className="btn btn-primary btn-lg btn-block" disabled={busy || !place?.isServiceable}>
          {busy ? t('book.busy') : t('book.confirm', { price: formatINR(puja.basePrice) })}
        </button>
      </form>

      <aside className="panel summary">
        <h2>{t('book.summary')}</h2>
        <dl>
          <dt>{t('book.puja')}</dt><dd>{puja.name}</dd>
          <dt>{t('book.duration')}</dt><dd>{t('home.minutes', { n: puja.durationMinutes })}</dd>
          <dt>{t('book.place')}</dt><dd>{place?.isServiceable ? `${place.area}, ${place.city}` : '—'}</dd>
          <dt>{t('book.amount')}</dt><dd>{formatINR(puja.basePrice)}</dd>
        </dl>
        <p className="muted">{t('book.payNote')}</p>
      </aside>
    </div>
  );
}
