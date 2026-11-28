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
  const report = useFetch(() => Promise.all([userApi.stats(), panditApi.stats(), bookingApi.cityStats(), locationApi.cities(false)]), []);

  const [role, setRole] = useState(ROLES.CUSTOMER);
  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [actionError, setActionError] = useState('');
  const users = useFetch(() => userApi.search({ role, city: city || undefined, search: query || undefined }), [role, city, query]);

  const toggleActive = async (u) => {
    if (u.isActive && !window.confirm(`${u.fullName} ka account band karein? Woh login nahi kar payenge.`)) return;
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
    { label: 'Register hue', value: us.totalPandits },
    { label: 'Profile poori ki', value: ps.profilesCreated },
    { label: 'Verified', value: ps.verified },
    { label: 'Abhi bookings le rahe', value: ps.availableNow }
  ];

  return (
    <section className="section">
      <h1>Log aur unki location</h1>

      <div className="summary-row">
        <div><span className="muted">Customers</span><strong>{us.totalCustomers}</strong><small className="muted">+{us.newCustomersLast7Days} is hafte · +{us.newCustomersLast30Days} is mahine</small></div>
        <div><span className="muted">Pandit ji (register)</span><strong>{us.totalPandits}</strong><small className="muted">+{us.newPanditsLast7Days} is hafte · +{us.newPanditsLast30Days} is mahine</small></div>
        <div><span className="muted">Verification baaki</span><strong>{ps.pendingVerification}</strong></div>
        <div><span className="muted">Shehar jahan log hain</span><strong>{byCity.filter((r) => r.city !== 'Nahi bataya' && r.customers + r.panditUsers > 0).length}</strong></div>
      </div>

      <h2>Pandit ji onboarding</h2>
      <ol className="funnel" aria-label="Pandit ji onboarding">
        {funnel.map((f, i) => (
          <li key={f.label}>
            <span className="flow-value">{f.value}</span>
            <span>{f.label}</span>
            {i > 0 && funnel[i - 1].value > 0 && (
              <small className="muted">{Math.round((f.value / funnel[i - 1].value) * 100)}% pichhle step se</small>
            )}
          </li>
        ))}
      </ol>

      <h2>Shehar-wise</h2>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Shehar</th><th>Service</th><th>Customers</th><th>Pandit ji register</th><th>Profile</th><th>Verified</th><th>Available</th><th>Bookings</th><th>Sampann</th><th>Dakshina</th></tr>
          </thead>
          <tbody>
            {byCity.map((r) => (
              <tr key={r.city}>
                <td><strong>{r.city}</strong></td>
                <td>{r.serving === null ? <span className="muted">List me nahi</span> : r.serving ? <span className="badge badge-Accepted">Chalu</span> : <span className="badge badge-Pending">Band</span>}</td>
                <td>{r.customers}</td>
                <td>{r.panditUsers}</td>
                <td>{r.profiles}</td>
                <td>{r.verified}</td>
                <td>{r.available}</td>
                <td>{r.bookings}</td>
                <td>{r.completed}</td>
                <td>{formatINR(r.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">Jis shehar me customers hain par verified Pandit ji kam hain, wahan Pandit ji jodne par dhyaan dein.</p>

      <h2>Saare log</h2>
      <div className="filters">
        <div className="tabs" role="tablist">
          {[ROLES.CUSTOMER, ROLES.PANDIT, ROLES.ADMIN].map((r) => (
            <button key={r} role="tab" aria-selected={role === r} className={role === r ? 'active' : ''} onClick={() => setRole(r)}>
              {r === ROLES.PANDIT ? 'Pandit ji' : r === ROLES.CUSTOMER ? 'Customers' : 'Admin'}
            </button>
          ))}
        </div>
        <select className="input" value={city} onChange={(e) => setCity(e.target.value)} aria-label="Shehar">
          <option value="">Saare shehar</option>
          {byCity.map((c) => <option key={c.city} value={c.city === 'Nahi bataya' ? '' : c.city}>{c.city}</option>)}
        </select>
        <form onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); }} className="filters">
          <input className="input" type="search" placeholder="Naam, mobile, email, pincode" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
          <button className="btn btn-ghost">Search</button>
        </form>
      </div>

      {users.loading && <Loader />}
      <ErrorBox message={users.error || actionError} onRetry={users.error ? users.reload : undefined} />
      {!users.loading && users.data?.length === 0 && <EmptyState title="Is filter me koi nahi mila" />}
      {users.data?.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Naam</th><th>Mobile</th><th>Email</th><th>Shehar</th><th>Pincode</th><th>Judey</th><th>Last login</th><th>Account</th></tr></thead>
            <tbody>
              {users.data.map((u) => (
                <tr key={u.id} className={u.isActive ? '' : 'row-muted'}>
                  <td><strong>{u.fullName}</strong></td>
                  <td>{u.phone}</td>
                  <td>{u.email || '—'}</td>
                  <td>{u.city || '—'}</td>
                  <td>{u.pincode || '—'}</td>
                  <td>{formatDateTime(u.createdAt)}</td>
                  <td>{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : '—'}</td>
                  <td>
                    {u.role === ROLES.ADMIN ? 'Admin' : (
                      <button className={`btn btn-sm ${u.isActive ? 'btn-ghost' : 'btn-success'}`} onClick={() => toggleActive(u)}>
                        {u.isActive ? 'Chalu — band karein' : 'Band — chalu karein'}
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
