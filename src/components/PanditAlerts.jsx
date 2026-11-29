import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { useRealtime, useRealtimeEvent } from '../realtime/RealtimeContext';
import { bookingApi } from '../api/bookingApi';
import { getErrorMessage } from '../api/client';
import { playSound, enableSound, isSoundOn } from '../realtime/sound';
import { formatDate, formatINR } from '../utils/format';
import { ROLES } from '../utils/constants';

/**
 * Pandit ji ke liye: naye request par sound + popup, popup se seedha Accept (claim).
 * Ek saath kai popup aayen to queue me rehte hain.
 */
export default function PanditAlerts() {
  const { user } = useAuth();
  if (user?.role !== ROLES.PANDIT) return null;
  return <Alerts />;
}

function Alerts() {
  const { t } = useLang();
  const { emit } = useRealtime();
  const [queue, setQueue] = useState([]);       // [{ kind: 'open'|'assigned', booking }]
  const [toast, setToast] = useState(null);     // { type, text }
  const [busy, setBusy] = useState(false);
  const [soundOn, setSoundOn] = useState(isSoundOn());

  const say = useCallback((type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast((c) => (c?.text === text ? null : c)), 4500);
  }, []);

  const push = useCallback((kind, booking) => {
    playSound();
    setQueue((q) => (q.some((x) => x.booking.id === booking.id) ? q : [...q, { kind, booking }]));
  }, []);

  useRealtimeEvent('NewBookingRequest', (b) => push('open', b));
  useRealtimeEvent('BookingAssigned', (b) => push('assigned', b));
  useRealtimeEvent('BookingTaken', (p) => {
    const id = p.bookingId;
    if (queue[0]?.booking.id === id && queue[0].kind === 'open') say('info', t('rt.gone'));
    setQueue((q) => q.filter((x) => !(x.booking.id === id && x.kind === 'open')));
  });

  const close = (id) => setQueue((q) => q.filter((x) => x.booking.id !== id));
  const current = queue[0];

  const run = async (booking, fn, okMsg) => {
    setBusy(true);
    try {
      await fn();
      if (okMsg) say('success', okMsg);
    } catch (err) {
      say('error', err?.response?.status === 409 ? t('rt.taken') : getErrorMessage(err));
    } finally {
      setBusy(false);
      close(booking.id);
      emit('BookingChanged');                   // pages ko batao ki list refresh karein
    }
  };

  const accept = () => {
    const { kind, booking } = current;
    run(booking, () => (kind === 'open' ? bookingApi.claim(booking.id) : bookingApi.panditAction(booking.id, 'Accept')), t('rt.claimed'));
  };
  const reject = () => {
    const { booking } = current;
    const note = window.prompt(t('pnd.bk.rejectPrompt'), '');
    if (note === null) return;
    run(booking, () => bookingApi.panditAction(booking.id, 'Reject', note || null));
  };

  return (
    <>
      {!soundOn && (
        <button className="sound-fab" onClick={async () => setSoundOn(await enableSound())}>
          🔔 {t('rt.soundOn')}
        </button>
      )}

      {toast && <div className={`rt-toast alert alert-${toast.type}`} role="status">{toast.text}</div>}

      {current && (
        <div className="modal-back" role="dialog" aria-modal="true" aria-label={t('rt.newReq')}>
          <div className="modal-card">
            <p className="modal-kicker">{current.kind === 'open' ? t('rt.newReq') : t('rt.assigned')}</p>
            <h2>{current.booking.pujaName}</h2>
            <dl className="kv">
              <dt>{t('book.amount')}</dt><dd>{formatINR(current.booking.amount)}</dd>
              <dt>{t('my.when')}</dt><dd>{formatDate(current.booking.bookingDate)}, {current.booking.timeSlot}</dd>
              <dt>{t('rt.area')}</dt><dd>{current.booking.city} {current.booking.pincode}</dd>
              {current.booking.notes && <><dt>{t('pnd.bk.note')}</dt><dd>{current.booking.notes}</dd></>}
            </dl>
            {current.kind === 'open' && <p className="muted modal-note">{t('rt.privacy')}</p>}
            {queue.length > 1 && <p className="modal-more">{t('rt.more', { n: queue.length - 1 })}</p>}
            <div className="actions">
              <button className="btn btn-primary" disabled={busy} onClick={accept}>{t('rt.accept')}</button>
              {current.kind === 'assigned' && (
                <button className="btn btn-ghost" disabled={busy} onClick={reject}>{t('pnd.bk.reject')}</button>
              )}
              <button className="btn btn-ghost" disabled={busy} onClick={() => close(current.booking.id)}>{t('rt.later')}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
