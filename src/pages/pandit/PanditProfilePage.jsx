import { useEffect, useState } from 'react';
import { panditApi } from '../../api/panditApi';
import { pujaApi } from '../../api/pujaApi';
import { getErrorMessage } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { Loader, ErrorBox, SuccessBox } from '../../components/Feedback';
import { LANGUAGES } from '../../utils/constants';
import { locationApi } from '../../api/locationApi';
import { splitList } from '../../utils/format';

const EMPTY = { fullName: '', city: 'Pune', area: '', languages: [], specializations: [], experienceYears: 0, bio: '' };

export default function PanditProfilePage() {
  const { user } = useAuth();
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
      setMsg(saved.isVerified ? 'Profile save ho gayi.' : 'Profile save ho gayi. Admin verification ke baad aapko bookings milengi.');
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
      <h1>Meri profile</h1>

      {!profile && <div className="alert alert-info">Bookings paane ke liye pehle apni profile poori karein.</div>}
      {profile && !profile.isVerified && <div className="alert alert-info">Profile admin ke paas verification ke liye hai. Verify hote hi bookings milne lagengi.</div>}
      {profile?.isVerified && (
        <div className="availability panel">
          <div>
            <strong>{profile.isAvailable ? 'Aap bookings le rahe hain' : 'Aap abhi bookings nahi le rahe'}</strong>
            <p className="muted">Band karne par admin aapko nayi booking nahi bhejega.</p>
          </div>
          <button className={`btn ${profile.isAvailable ? 'btn-ghost' : 'btn-primary'}`} onClick={toggleAvailability}>
            {profile.isAvailable ? 'Bookings band karein' : 'Bookings chalu karein'}
          </button>
        </div>
      )}

      <form className="form panel" onSubmit={save}>
        <label>Pura naam
          <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        </label>
        <div className="row-2">
          <label>Shehar
            <select className="input" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
              <option value="">Chunein</option>
              {cities.map((c) => <option key={c.id} value={c.name}>{c.name}{c.isActive ? '' : ' (service jaldi)'}</option>)}
            </select>
          </label>
          <label>Area / locality
            <input className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
          </label>
        </div>

        <fieldset>
          <legend>Bhashayein</legend>
          <div className="chips">
            {LANGUAGES.map((l) => (
              <button type="button" key={l} aria-pressed={form.languages.includes(l)}
                      className={`chip ${form.languages.includes(l) ? 'on' : ''}`} onClick={() => toggle('languages', l)}>{l}</button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Kaunsi pujayein karate hain</legend>
          <div className="chips">
            {pujas.map((p) => (
              <button type="button" key={p.id} aria-pressed={form.specializations.includes(p.name)}
                      className={`chip ${form.specializations.includes(p.name) ? 'on' : ''}`}
                      onClick={() => toggle('specializations', p.name)}>{p.name}</button>
            ))}
          </div>
        </fieldset>

        <label>Anubhav (saal)
          <input className="input" type="number" min={0} max={70} value={form.experienceYears}
                 onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
        </label>
        <label>Apne baare me
          <textarea className="input" rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="Guru, gurukul, sampradaya, khaas pujayein" />
        </label>

        {form.languages.length === 0 && <p className="muted">Kam se kam ek bhasha chunein.</p>}
        <SuccessBox message={msg} />
        <ErrorBox message={saveError} />
        <button className="btn btn-primary btn-block" disabled={busy || form.languages.length === 0 || form.specializations.length === 0}>
          {busy ? 'Save ho raha hai…' : 'Profile save karein'}
        </button>
      </form>
    </section>
  );
}
