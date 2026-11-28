import { Fragment, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { panditApi } from '../../api/panditApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox, EmptyState } from '../../components/Feedback';
import StatusBadge from '../../components/StatusBadge';
import BookingTimeline from '../../components/BookingTimeline';
import { formatDate, formatINR } from '../../utils/format';
import { ALL_STATUSES, STATUS_LABELS } from '../../utils/constants';

export default function AdminBookingsPage() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const date = params.get('date') || '';
  const [search, setSearch] = useState(params.get('search') || '');
  const [openId, setOpenId] = useState(null);
  const [choice, setChoice] = useState({});
  const [actionError, setActionError] = useState('');

  const { data, loading, error, reload, setData } = useFetch(() => Promise.all([
    bookingApi.search({ status: status || undefined, date: date || undefined, search: params.get('search') || undefined }),
    panditApi.search({ verified: true, available: true })
  ]), [status, date, params.get('search')]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  const replace = (updated) => setData([data[0].map((b) => (b.id === updated.id ? updated : b)), data[1]]);

  const assign = async (b) => {
    const panditId = Number(choice[b.id]);
    if (!panditId) return setActionError('Pehle Pandit ji chunein.');
    setActionError('');
    try { replace(await bookingApi.assign(b.id, panditId)); } catch (err) { setActionError(getErrorMessage(err)); }
  };

  const cancel = async (b) => {
    const reason = window.prompt(`${b.bookingNo} cancel karne ka kaaran:`, '');
    if (reason === null) return;
    try { replace(await bookingApi.cancel(b.id, reason || 'Admin ne cancel kiya')); } catch (err) { setActionError(getErrorMessage(err)); }
  };

  const [bookings, pandits] = data ?? [[], []];
  const panditsFor = (b) => {
    const sameCity = pandits.filter((p) => p.city === b.city);
    return sameCity.length ? sameCity : pandits;
  };

  return (
    <section className="section">
      <h1>Bookings</h1>
      <form className="filters" onSubmit={(e) => { e.preventDefault(); setFilter('search', search.trim()); }}>
        <select className="input" value={status} onChange={(e) => setFilter('status', e.target.value)} aria-label="Status">
          <option value="">Saare status</option>
          {ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <input className="input" type="date" value={date} onChange={(e) => setFilter('date', e.target.value)} aria-label="Puja ki tareekh" />
        <input className="input" type="search" placeholder="Booking no., naam, mobile" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
        <button className="btn btn-ghost">Search</button>
      </form>

      {loading && <Loader />}
      <ErrorBox message={error || actionError} onRetry={error ? reload : undefined} />
      {!loading && !error && bookings.length === 0 && <EmptyState title="Is filter me koi booking nahi" />}

      {bookings.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Booking</th><th>Yajman</th><th>Puja</th><th>Kab</th><th>Shehar</th><th>Pandit ji</th><th>Status</th><th>Kaam</th></tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <Fragment key={b.id}>
                  <tr>
                    <td><button className="link" onClick={() => setOpenId(openId === b.id ? null : b.id)} aria-expanded={openId === b.id}>{b.bookingNo}</button></td>
                    <td>{b.customerName}<br /><small className="muted">{b.customerPhone}</small></td>
                    <td>{b.pujaName}<br /><small className="muted">{formatINR(b.amount)}</small></td>
                    <td>{formatDate(b.bookingDate)}<br /><small className="muted">{b.timeSlot}</small></td>
                    <td>{b.city}</td>
                    <td>{b.panditName ?? <span className="muted">—</span>}</td>
                    <td><StatusBadge status={b.status} /></td>
                    <td className="cell-actions">
                      {['Pending', 'Assigned'].includes(b.status) && (
                        <div className="assign">
                          <select className="input input-sm" value={choice[b.id] ?? ''} onChange={(e) => setChoice({ ...choice, [b.id]: e.target.value })} aria-label="Pandit ji chunein">
                            <option value="">Pandit ji chunein</option>
                            {panditsFor(b).map((p) => <option key={p.id} value={p.id}>{p.fullName} ({p.city})</option>)}
                          </select>
                          <button className="btn btn-primary btn-sm" onClick={() => assign(b)}>{b.status === 'Assigned' ? 'Badlein' : 'Bhejein'}</button>
                        </div>
                      )}
                      {['Pending', 'Assigned', 'Accepted'].includes(b.status) && (
                        <button className="btn btn-danger-ghost btn-sm" onClick={() => cancel(b)}>Cancel</button>
                      )}
                    </td>
                  </tr>
                  {openId === b.id && (
                    <tr className="detail-row">
                      <td colSpan={8}>
                        <div className="two-col">
                          <dl className="kv">
                            <dt>Pata</dt><dd>{b.address}, {b.city} {b.pincode}</dd>
                            <dt>Note</dt><dd>{b.notes || '—'}</dd>
                            {b.panditPhone && <><dt>Pandit ji ka number</dt><dd>{b.panditPhone}</dd></>}
                            {b.cancelReason && <><dt>Cancel kyun</dt><dd>{b.cancelReason}</dd></>}
                          </dl>
                          <BookingTimeline booking={b} />
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pandits.length === 0 && !loading && <p className="muted">Koi verified aur available Pandit ji nahi hain — pehle "Pandit ji" page par verify karein.</p>}
    </section>
  );
}
