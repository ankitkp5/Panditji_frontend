import { useRef, useState } from 'react';
import { locationApi } from '../../api/locationApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox, SuccessBox, EmptyState } from '../../components/Feedback';
import { formatDateTime, formatDay } from '../../utils/format';

export default function AdminLocationsPage() {
  const { data, loading, error, reload } = useFetch(
    () => Promise.all([locationApi.summary(), locationApi.cities(false), locationApi.demand(30)]), []);
  const [cityId, setCityId] = useState(null);
  const areas = useFetch(() => (cityId ? locationApi.areas(cityId) : Promise.resolve([])), [cityId]);

  const [cityForm, setCityForm] = useState({ name: '', state: '' });
  const [areaForm, setAreaForm] = useState({ areaName: '', pincode: '' });
  const [msg, setMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const areaFormRef = useRef(null);

  const run = async (fn, okMsg) => {
    setMsg(''); setActionError('');
    try { await fn(); setMsg(okMsg); reload(); areas.reload(); } catch (err) { setActionError(getErrorMessage(err)); }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const [summary, cities, demand] = data;
  const selected = cities.find((c) => c.id === cityId);

  const addCity = (e) => {
    e.preventDefault();
    run(async () => { await locationApi.createCity({ ...cityForm, isActive: false }); setCityForm({ name: '', state: '' }); },
      `${cityForm.name} list me jud gaya. Area jodkar service chalu karein.`);
  };

  const addArea = (e) => {
    e.preventDefault();
    run(async () => { await locationApi.createArea({ ...areaForm, cityId, isActive: true }); setAreaForm({ areaName: '', pincode: '' }); },
      `${areaForm.areaName} (${areaForm.pincode}) jud gaya.`);
  };

  const startFromDemand = (pincode) => {
    setAreaForm({ areaName: '', pincode });
    setMsg(cityId ? '' : 'Pehle upar list se shehar chunein ("Areas"), phir area ka naam likh kar jodein.');
    areaFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="section">
      <h1>Locations — kahan service hai, kahan nahi</h1>

      <div className="summary-row">
        <div><span className="muted">Service chalu shehar</span><strong>{summary.citiesServing}</strong></div>
        <div><span className="muted">Chalu area / pincode</span><strong>{summary.areasServing}</strong></div>
        <div><span className="muted">Jaldi aane wale shehar</span><strong>{summary.citiesNotServing}</strong></div>
        <div><span className="muted">Bina service wale pincode se maang (30 din)</span><strong>{summary.unservedRequestsLast30Days}</strong><small className="muted">{summary.unservedPincodes} alag pincode</small></div>
      </div>

      <SuccessBox message={msg} />
      <ErrorBox message={actionError} />

      <div className="two-col">
        <div className="panel">
          <h2>Shehar</h2>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Shehar</th><th>Service</th><th>Area</th><th>Kaam</th></tr></thead>
              <tbody>
                {cities.map((c) => (
                  <tr key={c.id} className={c.id === cityId ? 'row-selected' : ''}>
                    <td><strong>{c.name}</strong><br /><small className="muted">{c.state}{c.launchedAt ? ` · shuru ${formatDay(c.launchedAt)}` : ''}</small></td>
                    <td>{c.isActive ? <span className="badge badge-Accepted">Chalu</span> : <span className="badge badge-Pending">Band</span>}</td>
                    <td>{c.activeAreaCount}/{c.areaCount}</td>
                    <td className="cell-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => setCityId(c.id)}>Areas</button>
                      <button className={`btn btn-sm ${c.isActive ? 'btn-danger-ghost' : 'btn-success'}`}
                              onClick={() => {
                                if (c.isActive && !window.confirm(`${c.name} me service band karein? Wahan nayi booking nahi hogi.`)) return;
                                run(() => locationApi.setCityActive(c.id, !c.isActive), `${c.name}: service ${c.isActive ? 'band' : 'chalu'}.`);
                              }}>
                        {c.isActive ? 'Service band' : 'Service chalu'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <form className="inline-form" onSubmit={addCity}>
            <input className="input" required placeholder="Naya shehar" value={cityForm.name} onChange={(e) => setCityForm({ ...cityForm, name: e.target.value })} aria-label="Shehar ka naam" />
            <input className="input" placeholder="Rajya" value={cityForm.state} onChange={(e) => setCityForm({ ...cityForm, state: e.target.value })} aria-label="Rajya" />
            <button className="btn btn-primary">Jodein</button>
          </form>
        </div>

        <div className="panel" ref={areaFormRef}>
          <h2>{selected ? `${selected.name} ke area` : 'Area / pincode'}</h2>
          {!selected && <p className="muted">Baayein list me kisi shehar par "Areas" dabayein.</p>}
          {selected && (
            <>
              {areas.loading && <Loader />}
              {areas.data?.length === 0 && <p className="muted">Abhi koi area nahi. Neeche jodein.</p>}
              {areas.data?.length > 0 && (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Area</th><th>Pincode</th><th>Status</th><th></th></tr></thead>
                    <tbody>
                      {areas.data.map((a) => (
                        <tr key={a.id} className={a.isActive ? '' : 'row-muted'}>
                          <td>{a.areaName}</td><td>{a.pincode}</td><td>{a.isActive ? 'Chalu' : 'Band'}</td>
                          <td><button className="btn btn-ghost btn-sm" onClick={() => run(() => locationApi.setAreaActive(a.id, !a.isActive), `${a.areaName}: ${a.isActive ? 'band' : 'chalu'}.`)}>{a.isActive ? 'Band karein' : 'Chalu karein'}</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
          <form className="inline-form" onSubmit={addArea}>
            <input className="input" required placeholder="Area ka naam" value={areaForm.areaName} onChange={(e) => setAreaForm({ ...areaForm, areaName: e.target.value })} aria-label="Area ka naam" />
            <input className="input" required pattern="[0-9]{6}" maxLength={6} inputMode="numeric" placeholder="Pincode" value={areaForm.pincode} onChange={(e) => setAreaForm({ ...areaForm, pincode: e.target.value })} aria-label="Pincode" />
            <button className="btn btn-primary" disabled={!cityId}>Area jodein</button>
          </form>
        </div>
      </div>

      <h2 className="section">Jahan service nahi hai, wahan se maang (pichhle 30 din)</h2>
      {demand.length === 0 ? (
        <EmptyState title="Abhi tak koi maang nahi aayi">
          <p className="muted">Jab koi aisa pincode daalega jahan service nahi hai, woh yahan dikhega.</p>
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Pincode</th><th>Kitni baar</th><th>Logged-in log</th><th>Aakhri baar</th><th></th></tr></thead>
            <tbody>
              {demand.map((d) => (
                <tr key={d.pincode}>
                  <td><strong>{d.pincode}</strong></td><td>{d.requests}</td><td>{d.uniqueUsers}</td><td>{formatDateTime(d.lastRequestedAt)}</td>
                  <td><button className="btn btn-ghost btn-sm" onClick={() => startFromDemand(d.pincode)}>Yahan service jodein</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
