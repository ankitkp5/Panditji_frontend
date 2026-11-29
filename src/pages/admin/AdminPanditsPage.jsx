import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { panditApi } from '../../api/panditApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { useRealtimeEvent } from '../../realtime/RealtimeContext';
import { Loader, ErrorBox, EmptyState } from '../../components/Feedback';
import { useLang } from '../../context/LanguageContext';

const FILTERS = [
  { key: 'all', label: 'adm.pn.filter.all', verified: undefined },
  { key: 'pending', label: 'adm.pn.filter.pending', verified: false },
  { key: 'verified', label: 'adm.pn.filter.verified', verified: true }
];

export default function AdminPanditsPage() {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const filter = params.get('filter') || 'all';
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState('');
  const current = FILTERS.find((f) => f.key === filter) ?? FILTERS[0];

  const { data: pandits, loading, error, reload, refresh, setData } = useFetch(
    () => panditApi.search({ verified: current.verified }), [filter]);
  useRealtimeEvent(['PanditChanged', 'reconnected'], refresh);

  const toggleVerify = async (p) => {
    if (p.isVerified && !window.confirm(t('adm.pn.confirmRemove', { name: p.fullName }))) return;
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
      <h1>{t('adm.pn.title')}</h1>
      <div className="filters">
        <div className="tabs" role="tablist">
          {FILTERS.map((f) => (
            <button key={f.key} role="tab" aria-selected={filter === f.key} className={filter === f.key ? 'active' : ''}
                    onClick={() => setParams({ filter: f.key })}>{t(f.label)}</button>
          ))}
        </div>
        <input className="input" type="search" placeholder={t('adm.pn.searchPh')} value={search} onChange={(e) => setSearch(e.target.value)} aria-label={t('adm.pn.searchAria')} />
      </div>

      {loading && <Loader />}
      <ErrorBox message={error || actionError} onRetry={error ? reload : undefined} />
      {!loading && !error && list.length === 0 && <EmptyState title={t('adm.pn.none')} />}

      {list.length > 0 && (
        <div className="table-wrap">
          <table className="table stack">
            <thead>
              <tr><th>{t('adm.pn.col.name')}</th><th>{t('adm.pn.col.phone')}</th><th>{t('adm.pn.col.city')}</th><th>{t('adm.pn.col.lang')}</th><th>{t('adm.pn.col.pujas')}</th><th>{t('adm.pn.col.exp')}</th><th>{t('adm.pn.col.avail')}</th><th>{t('adm.pn.col.verif')}</th></tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td data-label={t('adm.pn.col.name')}><strong>{p.fullName}</strong>{p.bio && <><br /><small className="muted">{p.bio.slice(0, 60)}</small></>}</td>
                  <td data-label={t('adm.pn.col.phone')}>{p.phone}</td>
                  <td data-label={t('adm.pn.col.city')}>{p.city}{p.area && <><br /><small className="muted">{p.area}</small></>}</td>
                  <td data-label={t('adm.pn.col.lang')}>{p.languages}</td>
                  <td data-label={t('adm.pn.col.pujas')}>{p.specializations}</td>
                  <td data-label={t('adm.pn.col.exp')}>{t('adm.pn.years', { n: p.experienceYears })}</td>
                  <td data-label={t('adm.pn.col.avail')}>{p.isAvailable ? t('adm.pn.yes') : t('adm.pn.no')}</td>
                  <td data-label={t('adm.pn.col.verif')}>
                    <button className={`btn btn-sm ${p.isVerified ? 'btn-ghost' : 'btn-success'}`} onClick={() => toggleVerify(p)}>
                      {p.isVerified ? t('adm.pn.unverify') : t('adm.pn.verify')}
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
