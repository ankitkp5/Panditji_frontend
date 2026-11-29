import { useLocation, Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { useRealtimeEvent } from '../../realtime/RealtimeContext';
import { useLang } from '../../context/LanguageContext';
import { Loader, ErrorBox, SuccessBox, EmptyState } from '../../components/Feedback';
import StatusBadge from '../../components/StatusBadge';
import BookingTimeline from '../../components/BookingTimeline';
import { formatDate, formatINR } from '../../utils/format';

const CANCELLABLE = ['Pending', 'Assigned', 'Accepted'];

export default function MyBookingsPage() {
  const location = useLocation();
  const { t } = useLang();
  const { data: bookings, loading, error, reload, refresh, setData } = useFetch(() => bookingApi.my(), []);
  useRealtimeEvent(['BookingChanged', 'reconnected'], refresh);

  const cancel = async (b) => {
    const reason = window.prompt(t('my.cancelPrompt', { no: b.bookingNo }), '');
    if (reason === null) return;
    try {
      const updated = await bookingApi.cancel(b.id, reason || null);
      setData(bookings.map((x) => (x.id === b.id ? updated : x)));
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <section className="section">
      <h1>{t('my.title')}</h1>
      {location.state?.justBooked && (
        <SuccessBox message={t('my.done', { no: location.state.justBooked })} />
      )}
      {loading && <Loader />}
      <ErrorBox message={error} onRetry={reload} />
      {!loading && !error && bookings?.length === 0 && (
        <EmptyState title={t('my.emptyTitle')}>
          <Link className="btn btn-primary" to="/">{t('my.choose')}</Link>
        </EmptyState>
      )}

      <div className="booking-list">
        {bookings?.map((b) => (
          <article key={b.id} className="booking-card">
            <header>
              <div>
                <h3>{b.pujaName}</h3>
                <span className="muted">{b.bookingNo}</span>
              </div>
              <StatusBadge status={b.status} />
            </header>
            <dl className="kv">
              <dt>{t('my.when')}</dt><dd>{formatDate(b.bookingDate)}, {b.timeSlot}</dd>
              <dt>{t('my.where')}</dt><dd>{b.address}, {b.city} {b.pincode}</dd>
              <dt>{t('book.amount')}</dt><dd>{formatINR(b.amount)}</dd>
              <dt>{t('my.pandit')}</dt>
              <dd>{b.panditName ? <>{b.panditName} · <a href={`tel:${b.panditPhone}`}>{b.panditPhone}</a></> : t('my.notAssigned')}</dd>
              {b.cancelReason && <><dt>{t('my.cancelWhy')}</dt><dd>{b.cancelReason}</dd></>}
            </dl>
            <details>
              <summary>{t('my.journey')}</summary>
              <BookingTimeline booking={b} />
            </details>
            {CANCELLABLE.includes(b.status) && (
              <button className="btn btn-danger-ghost btn-sm" onClick={() => cancel(b)}>{t('my.cancel')}</button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
