import { useState } from 'react';
import { pujaApi } from '../../api/pujaApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { Loader, ErrorBox, SuccessBox } from '../../components/Feedback';
import { formatINR } from '../../utils/format';

const EMPTY = { name: '', nameHindi: '', description: '', durationMinutes: 60, basePrice: 1100, imageUrl: '', isActive: true };

export default function AdminPujasPage() {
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
      setMsg(editId ? 'Puja update ho gayi.' : 'Nayi puja jud gayi.');
      reset();
      reload();
    } catch (err) {
      setSaveError(getErrorMessage(err));
    }
  };

  const deactivate = async (p) => {
    if (!window.confirm(`"${p.name}" ko band karein? Customer ise book nahi kar payenge.`)) return;
    try { await pujaApi.deactivate(p.id); reload(); } catch (err) { setSaveError(getErrorMessage(err)); }
  };

  return (
    <section className="section">
      <h1>Pujayein</h1>
      <form className="form panel" onSubmit={save}>
        <h2>{editId ? 'Puja badlein' : 'Nayi puja jodein'}</h2>
        <div className="row-2">
          <label>Naam (English)<input className="input" required value={form.name} onChange={set('name')} /></label>
          <label>Naam (Hindi)<input className="input" value={form.nameHindi} onChange={set('nameHindi')} /></label>
        </div>
        <label>Jaankari<textarea className="input" rows={2} value={form.description} onChange={set('description')} /></label>
        <div className="row-3">
          <label>Samay (minute)<input className="input" type="number" min={15} max={600} required value={form.durationMinutes} onChange={set('durationMinutes')} /></label>
          <label>Dakshina (₹)<input className="input" type="number" min={1} required value={form.basePrice} onChange={set('basePrice')} /></label>
          <label className="check"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Customer ko dikhe</label>
        </div>
        <SuccessBox message={msg} />
        <ErrorBox message={saveError} />
        <div className="actions">
          <button className="btn btn-primary">{editId ? 'Badlav save karein' : 'Puja jodein'}</button>
          {editId && <button type="button" className="btn btn-ghost" onClick={reset}>Rehne dein</button>}
        </div>
      </form>

      {loading && <Loader />}
      <ErrorBox message={error} onRetry={reload} />
      {pujas && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Puja</th><th>Samay</th><th>Dakshina</th><th>Status</th><th>Kaam</th></tr></thead>
            <tbody>
              {pujas.map((p) => (
                <tr key={p.id} className={p.isActive ? '' : 'row-muted'}>
                  <td><strong>{p.name}</strong> <span className="hindi">{p.nameHindi}</span></td>
                  <td>{p.durationMinutes} min</td>
                  <td>{formatINR(p.basePrice)}</td>
                  <td>{p.isActive ? 'Chalu' : 'Band'}</td>
                  <td className="cell-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => edit(p)}>Badlein</button>
                    {p.isActive && <button className="btn btn-danger-ghost btn-sm" onClick={() => deactivate(p)}>Band karein</button>}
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
