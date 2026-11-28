import { Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { panditApi } from '../../api/panditApi';
import { userApi } from '../../api/userApi';
import { locationApi } from '../../api/locationApi';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox } from '../../components/Feedback';
import { formatINR, formatDate } from '../../utils/format';

export default function AdminDashboardPage() {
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
    { label: 'Pandit chahiye', value: s.pending, to: '/admin/bookings?status=Pending', urgent: s.pending > 0 },
    { label: 'Pandit ko bheji', value: s.assigned, to: '/admin/bookings?status=Assigned' },
    { label: 'Pakki', value: s.accepted, to: '/admin/bookings?status=Accepted' },
    { label: 'Chal rahi', value: s.inProgress, to: '/admin/bookings?status=InProgress' },
    { label: 'Sampann', value: s.completed, to: '/admin/bookings?status=Completed' }
  ];

  return (
    <section className="section">
      <h1>Dashboard</h1>

      <div className="flow" aria-label="Booking ki stithi">
        {flow.map((f) => (
          <Link key={f.label} to={f.to} className={`flow-step ${f.urgent ? 'urgent' : ''}`}>
            <span className="flow-value">{f.value}</span>
            <span>{f.label}</span>
          </Link>
        ))}
      </div>

      <div className="summary-row">
        <div><span className="muted">Kul bookings</span><strong>{s.total}</strong></div>
        <div><span className="muted">Aaj aayi</span><strong>{s.todayBookings}</strong></div>
        <div><span className="muted">Cancel</span><strong>{s.cancelled}</strong></div>
        <div><span className="muted">Sampann pujaon ki dakshina</span><strong>{formatINR(s.completedRevenue)}</strong></div>
      </div>

      <div className="summary-row">
        <Link to="/admin/users"><span className="muted">Customers</span><strong>{us.totalCustomers}</strong><small className="muted">+{us.newCustomersLast7Days} is hafte</small></Link>
        <Link to="/admin/users"><span className="muted">Pandit ji onboard (verified / register)</span><strong>{ps.verified} / {us.totalPandits}</strong><small className="muted">{ps.availableNow} abhi bookings le rahe</small></Link>
        <Link to="/admin/locations"><span className="muted">Service chalu</span><strong>{loc.citiesServing} shehar · {loc.areasServing} area</strong></Link>
        <Link to="/admin/locations"><span className="muted">Bina service wale area se maang</span><strong>{loc.unservedRequestsLast30Days}</strong><small className="muted">{loc.unservedPincodes} pincode, 30 din</small></Link>
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="section-head"><h2>Inhe Pandit ji chahiye</h2><Link to="/admin/bookings?status=Pending">Sab dekhein</Link></div>
          {pending.length === 0 ? <p className="muted">Sab bookings ko Pandit ji mil gaye hain.</p> : (
            <ul className="simple-list">
              {pending.slice(0, 6).map((b) => (
                <li key={b.id}><strong>{b.pujaName}</strong><span>{formatDate(b.bookingDate)}, {b.timeSlot} · {b.city}</span></li>
              ))}
            </ul>
          )}
        </div>
        <div className="panel">
          <div className="section-head"><h2>Verification baaki</h2><Link to="/admin/pandits?filter=pending">Sab dekhein</Link></div>
          {unverified.length === 0 ? <p className="muted">Koi Pandit ji verification ke liye nahi hain.</p> : (
            <ul className="simple-list">
              {unverified.slice(0, 6).map((p) => (
                <li key={p.id}><strong>{p.fullName}</strong><span>{p.city} · {p.experienceYears} saal</span></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
