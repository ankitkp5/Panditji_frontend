import { useState } from 'react';
import { pujaApi } from '../../api/pujaApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox, SuccessBox } from '../../components/Feedback';
import { formatINR } from '../../utils/format';
import { useLang } from '../../context/LanguageContext';

const EMPTY = { name: '', nameHindi: '', description: '', durationMinutes: 60, basePrice: 1100, imageUrl: '', isActive: true };

export default function AdminPujasPage() {
  const { t } = useLang();
  const { data: pujas, loading, error, reload } = useFetch(() => pujaApi.listAll(), []);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');
  const [saveError, setSaveError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const edit = (p) => { setEditId(p.id); setForm({ ...p, imageUrl: p.imageUrl ?? '' }); setMsg(''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const reset = () => { setEditId(null); setForm(EMPTY); };

  const save = async (e) => {
    e.preventDefault();
    setMsg(''); setSaveError('');
    const payload = { ...form, durationMinutes: Number(form.durationMinutes), basePrice: Number(form.basePrice), imageUrl: form.imageUrl || null };
    try {
      if (editId) await pujaApi.update(editId, payload); else await pujaApi.create(payload);
      setMsg(editId ? t('adm.puja.updated') : t('adm.puja.added'));
      reset();
      reload();
    } catch (err) {
      setSaveError(getErrorMessage(err));
    }
  };

  const deactivate = async (p) => {
    if (!window.confirm(t('adm.puja.confirmOff', { name: p.name }))) return;
    try { await pujaApi.deactivate(p.id); reload(); } catch (err) { setSaveError(getErrorMessage(err)); }
  };

  return (
    <section className="section">
      <h1>{t('adm.puja.title')}</h1>
      <form className="form panel" onSubmit={save}>
        <h2>{editId ? t('adm.puja.editTitle') : t('adm.puja.addTitle')}</h2>
        <div className="row-2">
          <label>{t('adm.puja.nameEn')}<input className="input" required value={form.name} onChange={set('name')} /></label>
          <label>{t('adm.puja.nameHi')}<input className="input" value={form.nameHindi} onChange={set('nameHindi')} /></label>
        </div>
        <label>{t('adm.puja.desc')}<textarea className="input" rows={2} value={form.description} onChange={set('description')} /></label>
        <div className="row-3">
          <label>{t('adm.puja.duration')}<input className="input" type="number" min={15} max={600} required value={form.durationMinutes} onChange={set('durationMinutes')} /></label>
          <label>{t('adm.puja.price')}<input className="input" type="number" min={1} required value={form.basePrice} onChange={set('basePrice')} /></label>
          <label className="check"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> {t('adm.puja.visible')}</label>
        </div>
        <SuccessBox message={msg} />
        <ErrorBox message={saveError} />
        <div className="actions">
          <button className="btn btn-primary">{editId ? t('adm.puja.save') : t('adm.puja.add')}</button>
          {editId && <button type="button" className="btn btn-ghost" onClick={reset}>{t('adm.puja.cancel')}</button>}
        </div>
      </form>

      {loading && <Loader />}
      <ErrorBox message={error} onRetry={reload} />
      {pujas && (
        <div className="table-wrap">
          <table className="table stack">
            <thead><tr><th>{t('adm.puja.colPuja')}</th><th>{t('adm.puja.colDuration')}</th><th>{t('adm.puja.colPrice')}</th><th>{t('adm.puja.colStatus')}</th><th>{t('adm.puja.colAction')}</th></tr></thead>
            <tbody>
              {pujas.map((p) => (
                <tr key={p.id} className={p.isActive ? '' : 'row-muted'}>
                  <td data-label={t('adm.puja.colPuja')}><strong>{p.name}</strong> <span className="hindi">{p.nameHindi}</span></td>
                  <td data-label={t('adm.puja.colDuration')}>{t('adm.puja.min', { n: p.durationMinutes })}</td>
                  <td data-label={t('adm.puja.colPrice')}>{formatINR(p.basePrice)}</td>
                  <td data-label={t('adm.puja.colStatus')}>{p.isActive ? t('adm.puja.on') : t('adm.puja.off')}</td>
                  <td className="cell-actions" data-label={t('adm.puja.colAction')}>
                    <button className="btn btn-ghost btn-sm" onClick={() => edit(p)}>{t('adm.puja.edit')}</button>
                    {p.isActive && <button className="btn btn-danger-ghost btn-sm" onClick={() => deactivate(p)}>{t('adm.puja.deactivate')}</button>}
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
