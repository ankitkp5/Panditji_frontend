import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { pujaApi } from '../../api/pujaApi';
import { bookingApi } from '../../api/bookingApi';
import { locationApi } from '../../api/locationApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { Loader, ErrorBox } from '../../components/Feedback';
import { formatINR, todayISO } from '../../utils/format';

export default function BookPujaPage() {
  const { pujaId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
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
    if (!form.timeSlot) return setSubmitError('Samay chunein.');
    if (!place?.isServiceable) return setSubmitError('Pehle aisa pincode dalein jahan service available ho.');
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
        <h1>{puja.name} <span className="hindi">{puja.nameHindi}</span></h1>

        <label>Pincode
          <input className="input" required inputMode="numeric" maxLength={6} value={form.pincode} onChange={onPincode}
                 placeholder="Jahan puja hogi us jagah ka pincode" />
        </label>
        {checking && <p className="muted">Service check ho rahi hai…</p>}
        {place && <p className={place.isServiceable ? 'pin-ok' : 'pin-no'} role="status">{place.message}</p>}

        <label>Tareekh
          <input className="input" type="date" required min={todayISO()} value={form.bookingDate} onChange={set('bookingDate')} />
        </label>

        <fieldset className="slot-picker">
          <legend>Samay</legend>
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

        <label>Pura pata (makaan no., building, landmark)
          <textarea className="input" required minLength={10} rows={3} value={form.address} onChange={set('address')} />
        </label>
        <label>Pandit ji ke liye koi baat (optional)
          <textarea className="input" rows={2} value={form.notes} onChange={set('notes')}
                    placeholder="Jaise: bhasha, samagri, parking ki jaankari" />
        </label>

        <ErrorBox message={submitError} />
        <button className="btn btn-primary btn-lg btn-block" disabled={busy || !place?.isServiceable}>
          {busy ? 'Booking ho rahi hai…' : `Booking pakki karein — ${formatINR(puja.basePrice)}`}
        </button>
      </form>

      <aside className="panel summary">
        <h2>Booking ka saar</h2>
        <dl>
          <dt>Puja</dt><dd>{puja.name}</dd>
          <dt>Samay lagega</dt><dd>{puja.durationMinutes} minute</dd>
          <dt>Jagah</dt><dd>{place?.isServiceable ? `${place.area}, ${place.city}` : '—'}</dd>
          <dt>Dakshina</dt><dd>{formatINR(puja.basePrice)}</dd>
        </dl>
        <p className="muted">Payment Pandit ji ke aane par. Booking ke baad Pandit ji ka naam aur number "Meri bookings" me dikhega.</p>
      </aside>
    </div>
  );
}
