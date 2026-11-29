import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { pujaApi } from '../../api/pujaApi';
import { useFetch } from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { Loader, ErrorBox, EmptyState } from '../../components/Feedback';
import { formatINR } from '../../utils/format';
import { ROLES } from '../../utils/constants';
import { deityForPuja } from '../../utils/deities';
import PincodeChecker from '../../components/PincodeChecker';
import DeityHero from '../../components/DeityHero';
import DeityStrip from '../../components/DeityStrip';

const WHY = [
  { icon: '🛡️', k: 'verified' },
  { icon: '⏰', k: 'ontime' },
  { icon: '🪔', k: 'samagri' },
  { icon: '💛', k: 'fair' }
];

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [deity, setDeity] = useState(null);
  const { data: pujas, loading, error, reload } = useFetch(() => pujaApi.list(), []);
  const { user } = useAuth();
  const { t, lang } = useLang();
  const navigate = useNavigate();

  const filtered = (pujas ?? []).filter((p) =>
    (!deity || deityForPuja(p).key === deity) &&
    `${p.name} ${p.nameHindi}`.toLowerCase().includes(search.trim().toLowerCase()));

  const book = (id) => {
    if (!user) return navigate(`/login?next=/book/${id}`);
    if (user.role !== ROLES.CUSTOMER) return alert(t('home.customerOnly'));
    navigate(`/book/${id}`);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="hero-tag" lang="hi">ॐ शुभ कार्य, शुभ मुहूर्त</span>
          <h1>{t('home.title')}</h1>
          <p>{t('home.subtitle')}</p>
          <PincodeChecker />
          <div className="hero-actions">
            <a className="btn btn-primary btn-lg" href="#pujas">{t('home.browse')}</a>
            {!user && <Link className="btn btn-ghost btn-lg" to="/register">{t('nav.register')}</Link>}
          </div>
        </div>
        <DeityHero />
      </section>

      <ol className="steps-row" aria-label={t('home.how')}>
        {[1, 2, 3].map((n) => (
          <li key={n}>
            <span className="step-no">{n}</span>
            <div><strong>{t(`home.step${n}`)}</strong><span>{t(`home.step${n}d`)}</span></div>
          </li>
        ))}
      </ol>

      <DeityStrip active={deity} onPick={setDeity} />

      <section id="pujas" className="section">
        <div className="section-head">
          <h2>{t('home.pujas')}</h2>
          <input
            className="input search"
            type="search"
            placeholder={t('home.searchPh')}
            aria-label={t('home.searchLabel')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading && <Loader />}
        <ErrorBox message={error} onRetry={reload} />
        {!loading && !error && filtered.length === 0 && (
          <EmptyState title={t('home.emptyTitle')}>
            <p>{t('home.emptyText')}</p>
          </EmptyState>
        )}

        <div className="puja-grid">
          {filtered.map((p) => {
            const d = deityForPuja(p);
            return (
              <article key={p.id} className="puja-card">
                <div className="puja-img">
                  <img src={d.img} alt={lang === 'hi' ? d.hi : d.en} loading="lazy" width="400" height="260" />
                  <span className="puja-price">{formatINR(p.basePrice)}</span>
                </div>
                <div className="puja-body">
                  <div className="puja-card-top">
                    {/* Hindi me: Devanagari naam bada, English naam chhota. English me ulta. */}
                    <h3>{lang === 'hi' && p.nameHindi ? p.nameHindi : p.name}</h3>
                    <span className="hindi">{lang === 'hi' ? p.name : p.nameHindi}</span>
                  </div>
                  <p>{p.description}</p>
                  <div className="puja-meta">
                    <span>⏱ {t('home.minutes', { n: p.durationMinutes })}</span>
                    <span className="muted">{lang === 'hi' ? d.hi : d.en}</span>
                  </div>
                  <button className="btn btn-primary" onClick={() => book(p.id)}>{t('home.book')}</button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section why">
        <h2>{t('home.whyTitle')}</h2>
        <div className="why-grid">
          {WHY.map((w) => (
            <div key={w.k} className="why-card">
              <span className="why-icon" aria-hidden="true">{w.icon}</span>
              <strong>{t(`why.${w.k}`)}</strong>
              <span>{t(`why.${w.k}d`)}</span>
            </div>
          ))}
        </div>
      </section>

      {!user && (
        <section className="section pandit-cta">
          <div>
            <h2>{t('home.ctaTitle')}</h2>
            <p>{t('home.ctaText')}</p>
          </div>
          <Link className="btn btn-primary" to="/register?role=Pandit">{t('home.ctaBtn')}</Link>
        </section>
      )}
    </>
  );
}
