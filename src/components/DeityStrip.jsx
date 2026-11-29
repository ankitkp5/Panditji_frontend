import { DEITIES } from '../utils/deities';
import { useLang } from '../context/LanguageContext';

/** Gol tasveeron me bhagwan ji — dabate hi un se judi pujayein dikhein */
export default function DeityStrip({ active, onPick }) {
  const { lang, t } = useLang();
  return (
    <section className="section" aria-labelledby="deity-h">
      <h2 id="deity-h">{t('home.deityTitle')}</h2>
      <div className="deity-strip">
        {DEITIES.map((d) => (
          <button key={d.key} type="button" className={`deity-chip ${active === d.key ? 'on' : ''}`}
                  aria-pressed={active === d.key} onClick={() => onPick(active === d.key ? null : d.key)}>
            <img src={d.img} alt="" loading="lazy" width="84" height="84" />
            <span>{lang === 'hi' ? d.hi : d.en}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
