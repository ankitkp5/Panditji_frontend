import { Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { panditApi } from '../../api/panditApi';
import { userApi } from '../../api/userApi';
import { locationApi } from '../../api/locationApi';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox } from '../../components/Feedback';
import { formatINR, formatDate } from '../../utils/format';
import { useLang } from '../../context/LanguageContext';

export default function AdminDashboardPage() {
  const { t } = useLang();
  const { data, loading, error, reload } = useFetch(() => Promise.all([
    bookingApi.stats(),
    panditApi.search({ verified: false }),
    bookingApi.search({ status: 'Pending' }),
    userApi.stats(),
    panditApi.stats(),
    locationApi.summary()
  ]), []);

  if (loading) return <Loader />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const [s, unverified, pending, us, ps, loc] = data;

  const flow = [
    { label: t('adm.dash.flow.pending'), value: s.pending, to: '/admin/bookings?status=Pending', urgent: s.pending > 0 },
    { label: t('adm.dash.flow.assigned'), value: s.assigned, to: '/admin/bookings?status=Assigned' },
    { label: t('adm.dash.flow.accepted'), value: s.accepted, to: '/admin/bookings?status=Accepted' },
    { label: t('adm.dash.flow.inProgress'), value: s.inProgress, to: '/admin/bookings?status=InProgress' },
    { label: t('adm.dash.flow.completed'), value: s.completed, to: '/admin/bookings?status=Completed' }
  ];

  return (
    <section className="section">
      <h1>{t('adm.dash.title')}</h1>

      <div className="flow" aria-label={t('adm.dash.flowAria')}>
        {flow.map((f) => (
          <Link key={f.label} to={f.to} className={`flow-step ${f.urgent ? 'urgent' : ''}`}>
            <span className="flow-value">{f.value}</span>
            <span>{f.label}</span>
          </Link>
        ))}
      </div>

      <div className="summary-row">
        <div><span className="muted">{t('adm.dash.total')}</span><strong>{s.total}</strong></div>
        <div><span className="muted">{t('adm.dash.today')}</span><strong>{s.todayBookings}</strong></div>
        <div><span className="muted">{t('adm.dash.cancelled')}</span><strong>{s.cancelled}</strong></div>
        <div><span className="muted">{t('adm.dash.revenue')}</span><strong>{formatINR(s.completedRevenue)}</strong></div>
      </div>

      <div className="summary-row">
        <Link to="/admin/users"><span className="muted">{t('adm.dash.customers')}</span><strong>{us.totalCustomers}</strong><small className="muted">{t('adm.dash.weekNew', { n: us.newCustomersLast7Days })}</small></Link>
        <Link to="/admin/users"><span className="muted">{t('adm.dash.pandits')}</span><strong>{ps.verified} / {us.totalPandits}</strong><small className="muted">{t('adm.dash.availableNow', { n: ps.availableNow })}</small></Link>
        <Link to="/admin/locations"><span className="muted">{t('adm.dash.service')}</span><strong>{t('adm.dash.serviceVal', { cities: loc.citiesServing, areas: loc.areasServing })}</strong></Link>
        <Link to="/admin/locations"><span className="muted">{t('adm.dash.demand')}</span><strong>{loc.unservedRequestsLast30Days}</strong><small className="muted">{t('adm.dash.unservedSub', { n: loc.unservedPincodes })}</small></Link>
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="section-head"><h2>{t('adm.dash.needPandit')}</h2><Link to="/admin/bookings?status=Pending">{t('adm.dash.viewAll')}</Link></div>
          {pending.length === 0 ? <p className="muted">{t('adm.dash.allAssigned')}</p> : (
            <ul className="simple-list">
              {pending.slice(0, 6).map((b) => (
                <li key={b.id}><strong>{b.pujaName}</strong><span>{formatDate(b.bookingDate)}, {b.timeSlot} · {b.city}</span></li>
              ))}
            </ul>
          )}
        </div>
        <div className="panel">
          <div className="section-head"><h2>{t('adm.dash.verifyPending')}</h2><Link to="/admin/pandits?filter=pending">{t('adm.dash.viewAll')}</Link></div>
          {unverified.length === 0 ? <p className="muted">{t('adm.dash.noVerify')}</p> : (
            <ul className="simple-list">
              {unverified.slice(0, 6).map((p) => (
                <li key={p.id}><strong>{p.fullName}</strong><span>{p.city} · {t('adm.dash.years', { n: p.experienceYears })}</span></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
