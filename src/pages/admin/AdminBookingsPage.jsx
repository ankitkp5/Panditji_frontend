import { Fragment, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { panditApi } from '../../api/panditApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { useRealtimeEvent } from '../../realtime/RealtimeContext';
import { Loader, ErrorBox, EmptyState } from '../../components/Feedback';
import StatusBadge from '../../components/StatusBadge';
import BookingTimeline from '../../components/BookingTimeline';
import { formatDate, formatINR } from '../../utils/format';
import { useLang } from '../../context/LanguageContext';
import { ALL_STATUSES } from '../../utils/constants';

export default function AdminBookingsPage() {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const date = params.get('date') || '';
  const [search, setSearch] = useState(params.get('search') || '');
  const [openId, setOpenId] = useState(null);
  const [choice, setChoice] = useState({});
  const [actionError, setActionError] = useState('');

  const { data, loading, error, reload, refresh, setData } = useFetch(() => Promise.all([
    bookingApi.search({ status: status || undefined, date: date || undefined, search: params.get('search') || undefined }),
    panditApi.search({ verified: true, available: true })
  ]), [status, date, params.get('search')]);

  useRealtimeEvent(['BookingChanged', 'PanditChanged', 'reconnected'], refresh);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  const replace = (updated) => setData([data[0].map((b) => (b.id === updated.id ? updated : b)), data[1]]);

  const assign = async (b) => {
    const panditId = Number(choice[b.id]);
    if (!panditId) return setActionError(t('adm.bk.pickFirst'));
    setActionError('');
    try { replace(await bookingApi.assign(b.id, panditId)); } catch (err) { setActionError(getErrorMessage(err)); }
  };

  const cancel = async (b) => {
    const reason = window.prompt(t('adm.bk.cancelPrompt', { no: b.bookingNo }), '');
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
      <h1>{t('adm.bk.title')}</h1>
      <form className="filters" onSubmit={(e) => { e.preventDefault(); setFilter('search', search.trim()); }}>
        <select className="input" value={status} onChange={(e) => setFilter('status', e.target.value)} aria-label={t('adm.bk.statusAria')}>
          <option value="">{t('adm.bk.allStatus')}</option>
          {ALL_STATUSES.map((s) => <option key={s} value={s}>{t('status.' + s)}</option>)}
        </select>
        <input className="input" type="date" value={date} onChange={(e) => setFilter('date', e.target.value)} aria-label={t('adm.bk.dateAria')} />
        <input className="input" type="search" placeholder={t('adm.bk.searchPh')} value={search} onChange={(e) => setSearch(e.target.value)} aria-label={t('adm.bk.searchAria')} />
        <button className="btn btn-ghost">{t('adm.bk.searchBtn')}</button>
      </form>

      {loading && <Loader />}
      <ErrorBox message={error || actionError} onRetry={error ? reload : undefined} />
      {!loading && !error && bookings.length === 0 && <EmptyState title={t('adm.bk.none')} />}

      {bookings.length > 0 && (
        <div className="table-wrap">
          <table className="table stack">
            <thead>
              <tr><th>{t('adm.bk.col.booking')}</th><th>{t('adm.bk.col.customer')}</th><th>{t('adm.bk.col.puja')}</th><th>{t('adm.bk.col.when')}</th><th>{t('adm.bk.col.city')}</th><th>{t('adm.bk.col.pandit')}</th><th>{t('adm.bk.col.status')}</th><th>{t('adm.bk.col.action')}</th></tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <Fragment key={b.id}>
                  <tr>
                    <td data-label={t('adm.bk.col.booking')}><button className="link" onClick={() => setOpenId(openId === b.id ? null : b.id)} aria-expanded={openId === b.id}>{b.bookingNo}</button></td>
                    <td data-label={t('adm.bk.col.customer')}>{b.customerName}<br /><small className="muted">{b.customerPhone}</small></td>
                    <td data-label={t('adm.bk.col.puja')}>{b.pujaName}<br /><small className="muted">{formatINR(b.amount)}</small></td>
                    <td data-label={t('adm.bk.col.when')}>{formatDate(b.bookingDate)}<br /><small className="muted">{b.timeSlot}</small></td>
                    <td data-label={t('adm.bk.col.city')}>{b.city}</td>
                    <td data-label={t('adm.bk.col.pandit')}>{b.panditName ?? <span className="muted">—</span>}</td>
                    <td data-label={t('adm.bk.col.status')}><StatusBadge status={b.status} /></td>
                    <td className="cell-actions" data-label={t('adm.bk.col.action')}>
                      {['Pending', 'Assigned', 'Accepted'].includes(b.status) && (
                        <div className="assign">
                          <select className="input input-sm" value={choice[b.id] ?? ''} onChange={(e) => setChoice({ ...choice, [b.id]: e.target.value })} aria-label={t('adm.bk.pickPandit')}>
                            <option value="">{t('adm.bk.pickPandit')}</option>
                            {panditsFor(b).map((p) => <option key={p.id} value={p.id}>{p.fullName} ({p.city})</option>)}
                          </select>
                          <button className="btn btn-primary btn-sm" onClick={() => assign(b)}>{b.status === 'Pending' ? t('adm.bk.send') : t('adm.bk.change')}</button>
                        </div>
                      )}
                      {['Pending', 'Assigned', 'Accepted'].includes(b.status) && (
                        <button className="btn btn-danger-ghost btn-sm" onClick={() => cancel(b)}>{t('adm.bk.cancel')}</button>
                      )}
                    </td>
                  </tr>
                  {openId === b.id && (
                    <tr className="detail-row">
                      <td colSpan={8}>
                        <div className="two-col">
                          <dl className="kv">
                            <dt>{t('adm.bk.address')}</dt><dd>{b.address}, {b.city} {b.pincode}</dd>
                            <dt>{t('adm.bk.note')}</dt><dd>{b.notes || '—'}</dd>
                            {b.panditPhone && <><dt>{t('adm.bk.panditPhone')}</dt><dd>{b.panditPhone}</dd></>}
                            {b.cancelReason && <><dt>{t('adm.bk.cancelWhy')}</dt><dd>{b.cancelReason}</dd></>}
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
      {pandits.length === 0 && !loading && <p className="muted">{t('adm.bk.noPandits')}</p>}
    </section>
  );
}
