import { useLocation, Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox, SuccessBox, EmptyState } from '../../components/Feedback';
import StatusBadge from '../../components/StatusBadge';
import BookingTimeline from '../../components/BookingTimeline';
import { formatDate, formatINR } from '../../utils/format';

const CANCELLABLE = ['Pending', 'Assigned', 'Accepted'];

export default function MyBookingsPage() {
  const location = useLocation();
  const { data: bookings, loading, error, reload, setData } = useFetch(() => bookingApi.my(), []);

  const cancel = async (b) => {
    const reason = window.prompt(`${b.bookingNo} cancel karne ka kaaran (optional):`, '');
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
      <h1>Meri bookings</h1>
      {location.state?.justBooked && (
        <SuccessBox message={`Booking ${location.state.justBooked} ho gayi. Pandit ji milte hi yahan dikhenge.`} />
      )}
      {loading && <Loader />}
      <ErrorBox message={error} onRetry={reload} />
      {!loading && !error && bookings?.length === 0 && (
        <EmptyState title="Abhi koi booking nahi hai">
          <Link className="btn btn-primary" to="/">Puja chunein</Link>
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
              <dt>Kab</dt><dd>{formatDate(b.bookingDate)}, {b.timeSlot}</dd>
              <dt>Kahan</dt><dd>{b.address}, {b.city} {b.pincode}</dd>
              <dt>Dakshina</dt><dd>{formatINR(b.amount)}</dd>
              <dt>Pandit ji</dt>
              <dd>{b.panditName ? <>{b.panditName} · <a href={`tel:${b.panditPhone}`}>{b.panditPhone}</a></> : 'Abhi tay nahi'}</dd>
              {b.cancelReason && <><dt>Cancel kyun</dt><dd>{b.cancelReason}</dd></>}
            </dl>
            <details>
              <summary>Booking ka safar</summary>
              <BookingTimeline booking={b} />
            </details>
            {CANCELLABLE.includes(b.status) && (
              <button className="btn btn-danger-ghost btn-sm" onClick={() => cancel(b)}>Booking cancel karein</button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
