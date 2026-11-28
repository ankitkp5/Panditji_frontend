import { useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox, EmptyState } from '../../components/Feedback';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../utils/format';

const TABS = [
  { key: 'new', label: 'Nayi', statuses: ['Assigned'] },
  { key: 'upcoming', label: 'Aane wali', statuses: ['Accepted', 'InProgress'] },
  { key: 'past', label: 'Purani', statuses: ['Completed', 'Cancelled'] }
];

const ACTIONS = {
  Assigned: [{ action: 'Accept', label: 'Haan, aaunga', cls: 'btn-primary' }, { action: 'Reject', label: 'Nahi aa paunga', cls: 'btn-ghost' }],
  Accepted: [{ action: 'Start', label: 'Puja shuru', cls: 'btn-primary' }],
  InProgress: [{ action: 'Complete', label: 'Puja sampann', cls: 'btn-success' }]
};

export default function PanditBookingsPage() {
  const [tab, setTab] = useState('new');
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');
  const { data: bookings, loading, error, reload, setData } = useFetch(() => bookingApi.panditList(), []);

  const doAction = async (b, action) => {
    let note = null;
    if (action === 'Reject') {
      note = window.prompt('Mana karne ka kaaran (admin ko dikhega):', '');
      if (note === null) return;
    }
    setBusyId(b.id); setActionError('');
    try {
      const updated = await bookingApi.panditAction(b.id, action, note || null);
      setData(action === 'Reject' ? bookings.filter((x) => x.id !== b.id) : bookings.map((x) => (x.id === b.id ? updated : x)));
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const current = TABS.find((t) => t.key === tab);
  const list = (bookings ?? []).filter((b) => current.statuses.includes(b.status));

  return (
    <section className="section">
      <div className="section-head">
        <h1>Meri pujayein</h1>
        <Link to="/pandit/profile" className="btn btn-ghost">Profile</Link>
      </div>

      <div className="tabs" role="tablist">
        {TABS.map((t) => {
          const count = (bookings ?? []).filter((b) => t.statuses.includes(b.status)).length;
          return (
            <button key={t.key} role="tab" aria-selected={tab === t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
              {t.label} <span className="count">{count}</span>
            </button>
          );
        })}
      </div>

      {loading && <Loader />}
      <ErrorBox message={error || actionError} onRetry={error ? reload : undefined} />
      {!loading && !error && list.length === 0 && (
        <EmptyState title={tab === 'new' ? 'Abhi koi nayi booking nahi' : 'Yahan kuch nahi hai'}>
          <p className="muted">Admin booking bhejega to yahan dikhegi. Profile verified aur "bookings chalu" honi chahiye.</p>
        </EmptyState>
      )}

      <div className="booking-list">
        {list.map((b) => (
          <article key={b.id} className="booking-card">
            <header>
              <div><h3>{b.pujaName}</h3><span className="muted">{b.bookingNo}</span></div>
              <StatusBadge status={b.status} />
            </header>
            <dl className="kv">
              <dt>Kab</dt><dd>{formatDate(b.bookingDate)}, {b.timeSlot}</dd>
              <dt>Kahan</dt><dd>{b.address}, {b.city} {b.pincode}</dd>
              <dt>Yajman</dt><dd>{b.customerName} · <a href={`tel:${b.customerPhone}`}>{b.customerPhone}</a></dd>
              <dt>Dakshina</dt><dd>{formatINR(b.amount)}</dd>
              {b.notes && <><dt>Note</dt><dd>{b.notes}</dd></>}
            </dl>
            <div className="actions">
              {(ACTIONS[b.status] ?? []).map((a) => (
                <button key={a.action} className={`btn ${a.cls}`} disabled={busyId === b.id} onClick={() => doAction(b, a.action)}>{a.label}</button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
