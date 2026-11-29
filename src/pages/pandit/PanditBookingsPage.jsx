import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import { bookingApi } from '../../api/bookingApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { useRealtimeEvent } from '../../realtime/RealtimeContext';
import { Loader, ErrorBox, EmptyState } from '../../components/Feedback';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../utils/format';

const TABS = [
  { key: 'open', label: 'rt.tabOpen', open: true },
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
  const [tab, setTab] = useState('open');
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');
  const { data: bookings, loading, error, reload, refresh, setData } = useFetch(() => bookingApi.panditList(), []);
  const { data: open, loading: openLoading, error: openError, refresh: refreshOpen, setData: setOpen } = useFetch(() => bookingApi.openRequests(), []);

  // Realtime: koi bhi badlav ho to dono lists chupchap refresh
  const refreshAll = () => { refresh(); refreshOpen(); };
  useRealtimeEvent(['NewBookingRequest', 'BookingAssigned', 'BookingTaken', 'BookingChanged', 'PanditChanged', 'reconnected'], refreshAll);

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
      if (action === 'Reject') refreshOpen();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  // Khuli request seedha accept (claim). 409 = kisi aur ne pehle le li.
  const claim = async (r) => {
    setBusyId(r.id); setActionError('');
    try {
      await bookingApi.claim(r.id);
      setOpen((open ?? []).filter((x) => x.id !== r.id));
      refresh();
      setTab('upcoming');
    } catch (err) {
      setActionError(err?.response?.status === 409 ? t('rt.taken') : getErrorMessage(err));
      refreshOpen();
    } finally {
      setBusyId(null);
    }
  };

  const current = TABS.find((x) => x.key === tab);
  const list = current.open ? [] : (bookings ?? []).filter((b) => current.statuses.includes(b.status));
  const countOf = (x) => (x.open ? (open ?? []).length : (bookings ?? []).filter((b) => x.statuses.includes(b.status)).length);

  return (
    <section className="section">
      <div className="section-head">
        <h1>{t('pnd.bk.title')}</h1>
        <Link to="/pandit/profile" className="btn btn-ghost">{t('pnd.bk.profile')}</Link>
      </div>

      <div className="tabs" role="tablist">
        {TABS.map((x) => (
          <button key={x.key} role="tab" aria-selected={tab === x.key} className={tab === x.key ? 'active' : ''} onClick={() => setTab(x.key)}>
            {t(x.label)} <span className="count">{countOf(x)}</span>
          </button>
        ))}
      </div>

      {(current.open ? openLoading : loading) && <Loader />}
      <ErrorBox message={(current.open ? openError : error) || actionError} onRetry={error && !current.open ? reload : undefined} />

      {current.open ? (
        <>
          {!openLoading && !openError && (open ?? []).length === 0 && (
            <EmptyState title={t('rt.emptyOpen')}><p className="muted">{t('rt.emptyOpenHint')}</p></EmptyState>
          )}
          <div className="booking-list">
            {(open ?? []).map((r) => (
              <article key={r.id} className="booking-card">
                <header>
                  <div><h3>{r.pujaName}</h3><span className="muted">{r.bookingNo}</span></div>
                  <strong>{formatINR(r.amount)}</strong>
                </header>
                <dl className="kv">
                  <dt>{t('my.when')}</dt><dd>{formatDate(r.bookingDate)}, {r.timeSlot}</dd>
                  <dt>{t('rt.area')}</dt><dd>{r.city} {r.pincode}</dd>
                  {r.notes && <><dt>{t('pnd.bk.note')}</dt><dd>{r.notes}</dd></>}
                </dl>
                <p className="muted modal-note">{t('rt.privacy')}</p>
                <div className="actions">
                  <button className="btn btn-primary" disabled={busyId === r.id} onClick={() => claim(r)}>{t('rt.accept')}</button>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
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
        </>
      )}
    </section>
  );
}
