import { useState } from 'react';
import { userApi } from '../../api/userApi';
import { panditApi } from '../../api/panditApi';
import { bookingApi } from '../../api/bookingApi';
import { locationApi } from '../../api/locationApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox, EmptyState } from '../../components/Feedback';
import { formatDateTime, formatINR } from '../../utils/format';
import { ROLES } from '../../utils/constants';
import { useLang } from '../../context/LanguageContext';

/** Sab shehron ka ek table: customers + Pandit ji + bookings + service status */
function mergeByCity(userStats, panditStats, bookingStats, cities) {
  const rows = new Map();
  const row = (name) => {
    if (!rows.has(name)) rows.set(name, { city: name, customers: 0, panditUsers: 0, profiles: 0, verified: 0, available: 0, bookings: 0, completed: 0, revenue: 0, serving: null });
    return rows.get(name);
  };
  userStats.byCity.forEach((c) => { const r = row(c.city); r.customers = c.customers; r.panditUsers = c.pandits; });
  panditStats.byCity.forEach((c) => { const r = row(c.city); r.profiles = c.total; r.verified = c.verified; r.available = c.available; });
  bookingStats.forEach((c) => { const r = row(c.city); r.bookings = c.total; r.completed = c.completed; r.revenue = c.completedRevenue; });
  cities.forEach((c) => { row(c.name).serving = c.isActive; });
  return [...rows.values()].sort((a, b) => (b.customers + b.panditUsers + b.bookings) - (a.customers + a.panditUsers + a.bookings));
}

export default function AdminUsersPage() {
  const { t } = useLang();
  const report = useFetch(() => Promise.all([userApi.stats(), panditApi.stats(), bookingApi.cityStats(), locationApi.cities(false)]), []);

  const [role, setRole] = useState(ROLES.CUSTOMER);
  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [actionError, setActionError] = useState('');
  const users = useFetch(() => userApi.search({ role, city: city || undefined, search: query || undefined }), [role, city, query]);

  const toggleActive = async (u) => {
    if (u.isActive && !window.confirm(t('adm.usr.confirmOff', { name: u.fullName }))) return;
    setActionError('');
    try {
      const updated = await userApi.setActive(u.id, !u.isActive);
      users.setData(users.data.map((x) => (x.id === u.id ? updated : x)));
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  if (report.loading) return <Loader />;
  if (report.error) return <ErrorBox message={report.error} onRetry={report.reload} />;
  const [us, ps, bs, cities] = report.data;
  const byCity = mergeByCity(us, ps, bs, cities);

  const funnel = [
    { label: t('adm.usr.fRegistered'), value: us.totalPandits },
    { label: t('adm.usr.fProfile'), value: ps.profilesCreated },
    { label: t('adm.usr.fVerified'), value: ps.verified },
    { label: t('adm.usr.fAvailable'), value: ps.availableNow }
  ];

  return (
    <section className="section">
      <h1>{t('adm.usr.title')}</h1>

      <div className="summary-row">
        <div><span className="muted">{t('adm.usr.customers')}</span><strong>{us.totalCustomers}</strong><small className="muted">{t('adm.usr.recent', { w: us.newCustomersLast7Days, m: us.newCustomersLast30Days })}</small></div>
        <div><span className="muted">{t('adm.usr.panditReg')}</span><strong>{us.totalPandits}</strong><small className="muted">{t('adm.usr.recent', { w: us.newPanditsLast7Days, m: us.newPanditsLast30Days })}</small></div>
        <div><span className="muted">{t('adm.usr.pendingVer')}</span><strong>{ps.pendingVerification}</strong></div>
        <div><span className="muted">{t('adm.usr.citiesWithUsers')}</span><strong>{byCity.filter((r) => r.city !== 'Nahi bataya' && r.customers + r.panditUsers > 0).length}</strong></div>
      </div>

      <h2>{t('adm.usr.onboarding')}</h2>
      <ol className="funnel" aria-label={t('adm.usr.onboarding')}>
        {funnel.map((f, i) => (
          <li key={f.label}>
            <span className="flow-value">{f.value}</span>
            <span>{f.label}</span>
            {i > 0 && funnel[i - 1].value > 0 && (
              <small className="muted">{t('adm.usr.pctPrev', { n: Math.round((f.value / funnel[i - 1].value) * 100) })}</small>
            )}
          </li>
        ))}
      </ol>

      <h2>{t('adm.usr.byCity')}</h2>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>{t('adm.usr.colCity')}</th><th>{t('adm.usr.colService')}</th><th>{t('adm.usr.colCustomers')}</th><th>{t('adm.usr.colPanditReg')}</th><th>{t('adm.usr.colProfile')}</th><th>{t('adm.usr.colVerified')}</th><th>{t('adm.usr.colAvailable')}</th><th>{t('adm.usr.colBookings')}</th><th>{t('adm.usr.colCompleted')}</th><th>{t('adm.usr.colRevenue')}</th></tr>
          </thead>
          <tbody>
            {byCity.map((r) => (
              <tr key={r.city}>
                <td data-label={t('adm.usr.colCity')}><strong>{r.city === 'Nahi bataya' ? t('adm.usr.unknownCity') : r.city}</strong></td>
                <td data-label={t('adm.usr.colService')}>{r.serving === null ? <span className="muted">{t('adm.usr.notListed')}</span> : r.serving ? <span className="badge badge-Accepted">{t('adm.usr.on')}</span> : <span className="badge badge-Pending">{t('adm.usr.off')}</span>}</td>
                <td data-label={t('adm.usr.colCustomers')}>{r.customers}</td>
                <td data-label={t('adm.usr.colPanditReg')}>{r.panditUsers}</td>
                <td data-label={t('adm.usr.colProfile')}>{r.profiles}</td>
                <td data-label={t('adm.usr.colVerified')}>{r.verified}</td>
                <td data-label={t('adm.usr.colAvailable')}>{r.available}</td>
                <td data-label={t('adm.usr.colBookings')}>{r.bookings}</td>
                <td data-label={t('adm.usr.colCompleted')}>{r.completed}</td>
                <td data-label={t('adm.usr.colRevenue')}>{formatINR(r.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">{t('adm.usr.note')}</p>

      <h2>{t('adm.usr.allUsers')}</h2>
      <div className="filters">
        <div className="tabs" role="tablist">
          {[ROLES.CUSTOMER, ROLES.PANDIT, ROLES.ADMIN].map((r) => (
            <button key={r} role="tab" aria-selected={role === r} className={role === r ? 'active' : ''} onClick={() => setRole(r)}>
              {t('role.' + r)}
            </button>
          ))}
        </div>
        <select className="input" value={city} onChange={(e) => setCity(e.target.value)} aria-label={t('adm.usr.cityAria')}>
          <option value="">{t('adm.usr.allCities')}</option>
          {byCity.map((c) => <option key={c.city} value={c.city === 'Nahi bataya' ? '' : c.city}>{c.city === 'Nahi bataya' ? t('adm.usr.unknownCity') : c.city}</option>)}
        </select>
        <form onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); }} className="filters">
          <input className="input" type="search" placeholder={t('adm.usr.searchPh')} value={search} onChange={(e) => setSearch(e.target.value)} aria-label={t('adm.usr.searchAria')} />
          <button className="btn btn-ghost">{t('adm.usr.search')}</button>
        </form>
      </div>

      {users.loading && <Loader />}
      <ErrorBox message={users.error || actionError} onRetry={users.error ? users.reload : undefined} />
      {!users.loading && users.data?.length === 0 && <EmptyState title={t('adm.usr.empty')} />}
      {users.data?.length > 0 && (
        <div className="table-wrap">
          <table className="table stack">
            <thead><tr><th>{t('adm.usr.colName')}</th><th>{t('adm.usr.colPhone')}</th><th>{t('adm.usr.colEmail')}</th><th>{t('adm.usr.colCity')}</th><th>{t('adm.usr.colPincode')}</th><th>{t('adm.usr.colJoined')}</th><th>{t('adm.usr.colLastLogin')}</th><th>{t('adm.usr.colAccount')}</th></tr></thead>
            <tbody>
              {users.data.map((u) => (
                <tr key={u.id} className={u.isActive ? '' : 'row-muted'}>
                  <td data-label={t('adm.usr.colName')}><strong>{u.fullName}</strong></td>
                  <td data-label={t('adm.usr.colPhone')}>{u.phone}</td>
                  <td data-label={t('adm.usr.colEmail')}>{u.email || '—'}</td>
                  <td data-label={t('adm.usr.colCity')}>{u.city || '—'}</td>
                  <td data-label={t('adm.usr.colPincode')}>{u.pincode || '—'}</td>
                  <td data-label={t('adm.usr.colJoined')}>{formatDateTime(u.createdAt)}</td>
                  <td data-label={t('adm.usr.colLastLogin')}>{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : '—'}</td>
                  <td data-label={t('adm.usr.colAccount')}>
                    {u.role === ROLES.ADMIN ? t('role.Admin') : (
                      <button className={`btn btn-sm ${u.isActive ? 'btn-ghost' : 'btn-success'}`} onClick={() => toggleActive(u)}>
                        {u.isActive ? t('adm.usr.toggleOff') : t('adm.usr.toggleOn')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
