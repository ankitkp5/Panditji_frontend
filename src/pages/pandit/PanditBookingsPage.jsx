import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { bookingApi } from '../../api/bookingApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox, EmptyState } from '../../components/Feedback';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../utils/format';

const TABS = [
  { key: 'new', label: 'pnd.bk.tabNew', statuses: ['Assigned'] },
  { key: 'upcoming', label: 'pnd.bk.tabUpcoming', statuses: ['Accepted', 'InProgress'] },
  { key: 'past', label: 'pnd.bk.tabPast', statuses: ['Completed', 'Cancelled'] }
];

const ACTIONS = {
  Assigned: [{ action: 'Accept', label: 'pnd.bk.accept', cls: 'btn-primary' }, { action: 'Reject', label: 'pnd.bk.reject', cls: 'btn-ghost' }],
  Accepted: [{ action: 'Start', label: 'pnd.bk.start', cls: 'btn-primary' }],
  InProgress: [{ action: 'Complete', label: 'pnd.bk.complete', cls: 'btn-success' }]
};

export default function PanditBookingsPage() {
  const { t } = useLang();
  const [tab, setTab] = useState('new');
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');
  const { data: bookings, loading, error, reload, setData } = useFetch(() => bookingApi.panditList(), []);

  const doAction = async (b, action) => {
    let note = null;
    if (action === 'Reject') {
      note = window.prompt(t('pnd.bk.rejectPrompt'), '');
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

  const current = TABS.find((x) => x.key === tab);
  const list = (bookings ?? []).filter((b) => current.statuses.includes(b.status));

  return (
    <section className="section">
      <div className="section-head">
        <h1>{t('pnd.bk.title')}</h1>
        <Link to="/pandit/profile" className="btn btn-ghost">{t('pnd.bk.profile')}</Link>
      </div>

      <div className="tabs" role="tablist">
        {TABS.map((x) => {
          const count = (bookings ?? []).filter((b) => x.statuses.includes(b.status)).length;
          return (
            <button key={x.key} role="tab" aria-selected={tab === x.key} className={tab === x.key ? 'active' : ''} onClick={() => setTab(x.key)}>
              {t(x.label)} <span className="count">{count}</span>
            </button>
          );
        })}
      </div>

      {loading && <Loader />}
      <ErrorBox message={error || actionError} onRetry={error ? reload : undefined} />
      {!loading && !error && list.length === 0 && (
        <EmptyState title={tab === 'new' ? t('pnd.bk.emptyNew') : t('pnd.bk.emptyOther')}>
          <p className="muted">{t('pnd.bk.emptyHint')}</p>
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
              <dt>{t('my.when')}</dt><dd>{formatDate(b.bookingDate)}, {b.timeSlot}</dd>
              <dt>{t('my.where')}</dt><dd>{b.address}, {b.city} {b.pincode}</dd>
              <dt>{t('pnd.bk.customer')}</dt><dd>{b.customerName} · <a href={`tel:${b.customerPhone}`}>{b.customerPhone}</a></dd>
              <dt>{t('book.amount')}</dt><dd>{formatINR(b.amount)}</dd>
              {b.notes && <><dt>{t('pnd.bk.note')}</dt><dd>{b.notes}</dd></>}
            </dl>
            <div className="actions">
              {(ACTIONS[b.status] ?? []).map((a) => (
                <button key={a.action} className={`btn ${a.cls}`} disabled={busyId === b.id} onClick={() => doAction(b, a.action)}>{t(a.label)}</button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
