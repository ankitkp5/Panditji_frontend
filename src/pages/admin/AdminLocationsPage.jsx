import { useRef, useState } from 'react';
import { locationApi } from '../../api/locationApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox, SuccessBox, EmptyState } from '../../components/Feedback';
import { formatDateTime, formatDay } from '../../utils/format';
import { useLang } from '../../context/LanguageContext';

export default function AdminLocationsPage() {
  const { t } = useLang();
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
      t('adm.loc.cityAdded', { name: cityForm.name }));
  };

  const addArea = (e) => {
    e.preventDefault();
    run(async () => { await locationApi.createArea({ ...areaForm, cityId, isActive: true }); setAreaForm({ areaName: '', pincode: '' }); },
      t('adm.loc.areaAdded', { name: areaForm.areaName, pin: areaForm.pincode }));
  };

  const startFromDemand = (pincode) => {
    setAreaForm({ areaName: '', pincode });
    setMsg(cityId ? '' : t('adm.loc.pickCityFirst'));
    areaFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="section">
      <h1>{t('adm.loc.title')}</h1>

      <div className="summary-row">
        <div><span className="muted">{t('adm.loc.sCities')}</span><strong>{summary.citiesServing}</strong></div>
        <div><span className="muted">{t('adm.loc.sAreas')}</span><strong>{summary.areasServing}</strong></div>
        <div><span className="muted">{t('adm.loc.sSoon')}</span><strong>{summary.citiesNotServing}</strong></div>
        <div><span className="muted">{t('adm.loc.sDemand')}</span><strong>{summary.unservedRequestsLast30Days}</strong><small className="muted">{t('adm.loc.distinctPins', { n: summary.unservedPincodes })}</small></div>
      </div>

      <SuccessBox message={msg} />
      <ErrorBox message={actionError} />

      <div className="two-col">
        <div className="panel">
          <h2>{t('adm.loc.cities')}</h2>
          <div className="table-wrap">
            <table className="table stack">
              <thead><tr><th>{t('adm.loc.colCity')}</th><th>{t('adm.loc.colService')}</th><th>{t('adm.loc.colArea')}</th><th>{t('adm.loc.colAction')}</th></tr></thead>
              <tbody>
                {cities.map((c) => (
                  <tr key={c.id} className={c.id === cityId ? 'row-selected' : ''}>
                    <td data-label={t('adm.loc.colCity')}><strong>{c.name}</strong><br /><small className="muted">{c.state}{c.launchedAt ? ` · ${t('adm.loc.launched', { date: formatDay(c.launchedAt) })}` : ''}</small></td>
                    <td data-label={t('adm.loc.colService')}>{c.isActive ? <span className="badge badge-Accepted">{t('adm.loc.on')}</span> : <span className="badge badge-Pending">{t('adm.loc.off')}</span>}</td>
                    <td data-label={t('adm.loc.colArea')}>{c.activeAreaCount}/{c.areaCount}</td>
                    <td className="cell-actions" data-label={t('adm.loc.colAction')}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setCityId(c.id)}>{t('adm.loc.areasBtn')}</button>
                      <button className={`btn btn-sm ${c.isActive ? 'btn-danger-ghost' : 'btn-success'}`}
                              onClick={() => {
                                if (c.isActive && !window.confirm(t('adm.loc.confirmCityOff', { name: c.name }))) return;
                                run(() => locationApi.setCityActive(c.id, !c.isActive), t('adm.loc.cityStatus', { name: c.name, state: c.isActive ? t('adm.loc.stateOff') : t('adm.loc.stateOn') }));
                              }}>
                        {c.isActive ? t('adm.loc.svcOff') : t('adm.loc.svcOn')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <form className="inline-form" onSubmit={addCity}>
            <input className="input" required placeholder={t('adm.loc.newCityPh')} value={cityForm.name} onChange={(e) => setCityForm({ ...cityForm, name: e.target.value })} aria-label={t('adm.loc.newCityAria')} />
            <input className="input" placeholder={t('adm.loc.statePh')} value={cityForm.state} onChange={(e) => setCityForm({ ...cityForm, state: e.target.value })} aria-label={t('adm.loc.statePh')} />
            <button className="btn btn-primary">{t('adm.loc.add')}</button>
          </form>
        </div>

        <div className="panel" ref={areaFormRef}>
          <h2>{selected ? t('adm.loc.areasOf', { name: selected.name }) : t('adm.loc.areaPincode')}</h2>
          {!selected && <p className="muted">{t('adm.loc.pickHint')}</p>}
          {selected && (
            <>
              {areas.loading && <Loader />}
              {areas.data?.length === 0 && <p className="muted">{t('adm.loc.noAreas')}</p>}
              {areas.data?.length > 0 && (
                <div className="table-wrap">
                  <table className="table stack">
                    <thead><tr><th>{t('adm.loc.colAreaName')}</th><th>{t('adm.loc.colPincode')}</th><th>{t('adm.loc.colStatus')}</th><th></th></tr></thead>
                    <tbody>
                      {areas.data.map((a) => (
                        <tr key={a.id} className={a.isActive ? '' : 'row-muted'}>
                          <td data-label={t('adm.loc.colAreaName')}>{a.areaName}</td><td data-label={t('adm.loc.colPincode')}>{a.pincode}</td><td data-label={t('adm.loc.colStatus')}>{a.isActive ? t('adm.loc.on') : t('adm.loc.off')}</td>
                          <td className="cell-actions" data-label={t('adm.loc.colToggle')}><button className="btn btn-ghost btn-sm" onClick={() => run(() => locationApi.setAreaActive(a.id, !a.isActive), t('adm.loc.areaStatus', { name: a.areaName, state: a.isActive ? t('adm.loc.stateOff') : t('adm.loc.stateOn') }))}>{a.isActive ? t('adm.loc.areaOff') : t('adm.loc.areaOn')}</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
          <form className="inline-form" onSubmit={addArea}>
            <input className="input" required placeholder={t('adm.loc.areaNamePh')} value={areaForm.areaName} onChange={(e) => setAreaForm({ ...areaForm, areaName: e.target.value })} aria-label={t('adm.loc.areaNamePh')} />
            <input className="input" required pattern="[0-9]{6}" maxLength={6} inputMode="numeric" placeholder={t('adm.loc.pincodePh')} value={areaForm.pincode} onChange={(e) => setAreaForm({ ...areaForm, pincode: e.target.value })} aria-label={t('adm.loc.pincodePh')} />
            <button className="btn btn-primary" disabled={!cityId}>{t('adm.loc.addArea')}</button>
          </form>
        </div>
      </div>

      <h2 className="section">{t('adm.loc.demandTitle')}</h2>
      {demand.length === 0 ? (
        <EmptyState title={t('adm.loc.demandEmpty')}>
          <p className="muted">{t('adm.loc.demandEmptyHint')}</p>
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table className="table stack">
            <thead><tr><th>{t('adm.loc.colPincode')}</th><th>{t('adm.loc.colTimes')}</th><th>{t('adm.loc.colUsers')}</th><th>{t('adm.loc.colLast')}</th><th></th></tr></thead>
            <tbody>
              {demand.map((d) => (
                <tr key={d.pincode}>
                  <td data-label={t('adm.loc.colPincode')}><strong>{d.pincode}</strong></td><td data-label={t('adm.loc.colTimes')}>{d.requests}</td><td data-label={t('adm.loc.colUsers')}>{d.uniqueUsers}</td><td data-label={t('adm.loc.colLast')}>{formatDateTime(d.lastRequestedAt)}</td>
                  <td className="cell-actions" data-label={t('adm.loc.colDemandAct')}><button className="btn btn-ghost btn-sm" onClick={() => startFromDemand(d.pincode)}>{t('adm.loc.addService')}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
