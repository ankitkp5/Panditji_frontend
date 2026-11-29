import { useEffect, useState } from 'react';
import { panditApi } from '../../api/panditApi';
import { pujaApi } from '../../api/pujaApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { useLang } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Loader, ErrorBox, SuccessBox } from '../../components/Feedback';
import { LANGUAGES } from '../../utils/constants';
import { locationApi } from '../../api/locationApi';
import { splitList } from '../../utils/format';

const EMPTY = { fullName: '', city: 'Pune', area: '', languages: [], specializations: [], experienceYears: 0, bio: '' };

export default function PanditProfilePage() {
  const { user } = useAuth();
  const { t } = useLang();
  const { data, loading, error, reload, setData } = useFetch(
    () => Promise.all([panditApi.getMine(), pujaApi.list(), locationApi.cities(false)]), []);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);

  const profile = data?.[0] ?? null;
  const pujas = data?.[1] ?? [];
  const cities = data?.[2] ?? [];

  useEffect(() => {
    if (!data) return;
    setForm(profile
      ? { ...profile, languages: splitList(profile.languages), specializations: splitList(profile.specializations) }
      : { ...EMPTY, fullName: user.fullName, city: user.city || cities[0]?.name || '' });
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Loader />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const toggle = (key, value) => setForm((f) => ({
    ...f, [key]: f[key].includes(value) ? f[key].filter((x) => x !== value) : [...f[key], value]
  }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg(''); setSaveError('');
    try {
      const saved = await panditApi.saveMine({
        ...form,
        languages: form.languages.join(','),
        specializations: form.specializations.join(','),
        experienceYears: Number(form.experienceYears)
      });
      setData([saved, pujas, cities]);
      setMsg(saved.isVerified ? t('pnd.pf.saved') : t('pnd.pf.savedPending'));
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleAvailability = async () => {
    try {
      const saved = await panditApi.setAvailability(!profile.isAvailable);
      setData([saved, pujas, cities]);
    } catch (err) {
      setSaveError(getErrorMessage(err));
    }
  };

  return (
    <section className="section narrow">
      <h1>{t('pnd.pf.title')}</h1>

      {!profile && <div className="alert alert-info">{t('pnd.pf.completeFirst')}</div>}
      {profile && !profile.isVerified && <div className="alert alert-info">{t('pnd.pf.pendingVerify')}</div>}
      {profile?.isVerified && (
        <div className="availability panel">
          <div>
            <strong>{profile.isAvailable ? t('pnd.pf.availOn') : t('pnd.pf.availOff')}</strong>
            <p className="muted">{t('pnd.pf.availHint')}</p>
          </div>
          <button className={`btn ${profile.isAvailable ? 'btn-ghost' : 'btn-primary'}`} onClick={toggleAvailability}>
            {profile.isAvailable ? t('pnd.pf.turnOff') : t('pnd.pf.turnOn')}
          </button>
        </div>
      )}

      <form className="form panel" onSubmit={save}>
        <label>{t('pnd.pf.fullName')}
          <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        </label>
        <div className="row-2">
          <label>{t('pnd.pf.city')}
            <select className="input" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
              <option value="">{t('pnd.pf.choose')}</option>
              {cities.map((c) => <option key={c.id} value={c.name}>{c.name}{c.isActive ? '' : t('pnd.pf.soon')}</option>)}
            </select>
          </label>
          <label>{t('pnd.pf.area')}
            <input className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
          </label>
        </div>

        <fieldset>
          <legend>{t('pnd.pf.languages')}</legend>
          <div className="chips">
            {LANGUAGES.map((l) => (
              <button type="button" key={l} aria-pressed={form.languages.includes(l)}
                      className={`chip ${form.languages.includes(l) ? 'on' : ''}`} onClick={() => toggle('languages', l)}>{t('pnd.pf.lang.' + l)}</button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>{t('pnd.pf.specs')}</legend>
          <div className="chips">
            {pujas.map((p) => (
              <button type="button" key={p.id} aria-pressed={form.specializations.includes(p.name)}
                      className={`chip ${form.specializations.includes(p.name) ? 'on' : ''}`}
                      onClick={() => toggle('specializations', p.name)}>{p.name}</button>
            ))}
          </div>
        </fieldset>

        <label>{t('pnd.pf.experience')}
          <input className="input" type="number" min={0} max={70} value={form.experienceYears}
                 onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
        </label>
        <label>{t('pnd.pf.bio')}
          <textarea className="input" rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder={t('pnd.pf.bioPh')} />
        </label>

        {form.languages.length === 0 && <p className="muted">{t('pnd.pf.pickLang')}</p>}
        <SuccessBox message={msg} />
        <ErrorBox message={saveError} />
        <button className="btn btn-primary btn-block" disabled={busy || form.languages.length === 0 || form.specializations.length === 0}>
          {busy ? t('pnd.pf.saving') : t('pnd.pf.save')}
        </button>
      </form>
    </section>
  );
}
