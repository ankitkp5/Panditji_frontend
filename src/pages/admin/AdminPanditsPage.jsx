import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { panditApi } from '../../api/panditApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox, EmptyState } from '../../components/Feedback';

const FILTERS = [
  { key: 'all', label: 'Sab', verified: undefined },
  { key: 'pending', label: 'Verification baaki', verified: false },
  { key: 'verified', label: 'Verified', verified: true }
];

export default function AdminPanditsPage() {
  const [params, setParams] = useSearchParams();
  const filter = params.get('filter') || 'all';
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState('');
  const current = FILTERS.find((f) => f.key === filter) ?? FILTERS[0];

  const { data: pandits, loading, error, reload, setData } = useFetch(
    () => panditApi.search({ verified: current.verified }), [filter]);

  const toggleVerify = async (p) => {
    if (p.isVerified && !window.confirm(`${p.fullName} ka verification hatana hai?`)) return;
    setActionError('');
    try {
      const updated = await panditApi.verify(p.id, !p.isVerified);
      setData(pandits.map((x) => (x.id === p.id ? updated : x)));
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const list = (pandits ?? []).filter((p) =>
    `${p.fullName} ${p.phone} ${p.city}`.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <section className="section">
      <h1>Pandit ji</h1>
      <div className="filters">
        <div className="tabs" role="tablist">
          {FILTERS.map((f) => (
            <button key={f.key} role="tab" aria-selected={filter === f.key} className={filter === f.key ? 'active' : ''}
                    onClick={() => setParams({ filter: f.key })}>{f.label}</button>
          ))}
        </div>
        <input className="input" type="search" placeholder="Naam, mobile, shehar" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
      </div>

      {loading && <Loader />}
      <ErrorBox message={error || actionError} onRetry={error ? reload : undefined} />
      {!loading && !error && list.length === 0 && <EmptyState title="Koi Pandit ji nahi mile" />}

      {list.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Naam</th><th>Mobile</th><th>Shehar</th><th>Bhasha</th><th>Pujayein</th><th>Anubhav</th><th>Bookings le rahe</th><th>Verification</th></tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.fullName}</strong>{p.bio && <><br /><small className="muted">{p.bio.slice(0, 60)}</small></>}</td>
                  <td>{p.phone}</td>
                  <td>{p.city}{p.area && <><br /><small className="muted">{p.area}</small></>}</td>
                  <td>{p.languages}</td>
                  <td>{p.specializations}</td>
                  <td>{p.experienceYears} saal</td>
                  <td>{p.isAvailable ? 'Haan' : 'Nahi'}</td>
                  <td>
                    <button className={`btn btn-sm ${p.isVerified ? 'btn-ghost' : 'btn-success'}`} onClick={() => toggleVerify(p)}>
                      {p.isVerified ? 'Verified — hatayein' : 'Verify karein'}
                    </button>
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
