import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { pujaApi } from '../../api/pujaApi';
import { useFetch } from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { Loader, ErrorBox, EmptyState } from '../../components/Feedback';
import { formatINR } from '../../utils/format';
import { ROLES } from '../../utils/constants';
import PincodeChecker from '../../components/PincodeChecker';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const { data: pujas, loading, error, reload } = useFetch(() => pujaApi.list(), []);
  const { user } = useAuth();
  const navigate = useNavigate();

  const filtered = (pujas ?? []).filter((p) =>
    `${p.name} ${p.nameHindi}`.toLowerCase().includes(search.trim().toLowerCase()));

  const book = (id) => {
    if (!user) return navigate(`/login?next=/book/${id}`);
    if (user.role !== ROLES.CUSTOMER) return alert('Booking ke liye Customer account se login karein.');
    navigate(`/book/${id}`);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Pandit ji, aapke ghar.</h1>
          <p>Puja chuniye, tareekh aur samay batayiye. Verified Pandit ji tay samay par aapke ghar aayenge.</p>
          <PincodeChecker />
        </div>
        <ol className="steps" aria-label="Kaise kaam karta hai">
          <li><strong>Puja chunein</strong><span>Griha Pravesh, Satyanarayan, Havan aur bhi</span></li>
          <li><strong>Tareekh aur samay</strong><span>Agle 90 din me kabhi bhi</span></li>
          <li><strong>Pandit ji aayenge</strong><span>Verified Pandit ji ki details booking me dikhengi</span></li>
        </ol>
      </section>

      <section id="pujas" className="section">
        <div className="section-head">
          <h2>Pujayein</h2>
          <input
            className="input search"
            type="search"
            placeholder="Puja ka naam likhein…"
            aria-label="Puja khojein"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading && <Loader />}
        <ErrorBox message={error} onRetry={reload} />
        {!loading && !error && filtered.length === 0 && (
          <EmptyState title="Koi puja nahi mili">
            <p>Doosra naam likh kar dekhein.</p>
          </EmptyState>
        )}

        <div className="puja-grid">
          {filtered.map((p) => (
            <article key={p.id} className="puja-card">
              <div className="puja-card-top">
                <h3>{p.name}</h3>
                <span className="hindi">{p.nameHindi}</span>
              </div>
              <p>{p.description}</p>
              <div className="puja-meta">
                <span>{p.durationMinutes} minute</span>
                <strong>{formatINR(p.basePrice)}</strong>
              </div>
              <button className="btn btn-primary" onClick={() => book(p.id)}>Book karein</button>
            </article>
          ))}
        </div>
      </section>

      {!user && (
        <section className="section pandit-cta">
          <h2>Kya aap Pandit ji hain?</h2>
          <p>PanditJi par judiye aur apne shehar me pujayein paiye.</p>
          <Link className="btn btn-ghost" to="/register?role=Pandit">Pandit ji ke roop me judein</Link>
        </section>
      )}
    </>
  );
}
