import { useEffect, useState } from 'react';
import { DEITIES } from '../utils/deities';
import { useLang } from '../context/LanguageContext';

/** Mandir ke arch me bhagwan ji ki tasveerein — apne aap badalti hain, dot dabakar bhi badal sakte hain */
export default function DeityHero() {
  const { lang } = useLang();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setI((x) => (x + 1) % DEITIES.length), 4500);
    return () => clearInterval(id);
  }, [paused]);

  const d = DEITIES[i];
  return (
    <figure className="deity-hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="deity-glow" aria-hidden="true" />
      <div className="deity-arch">
        {DEITIES.map((x, n) => (
          <img key={x.key} src={x.img} alt={n === i ? (lang === 'hi' ? x.hi : x.en) : ''}
               className={n === i ? 'show' : ''} loading={n === 0 ? 'eager' : 'lazy'} width="320" height="440" />
        ))}
        <span className="diya diya-l" aria-hidden="true">🪔</span>
        <span className="diya diya-r" aria-hidden="true">🪔</span>
      </div>
      <figcaption>
        <strong>{lang === 'hi' ? d.hi : d.en}</strong>
        <span lang="hi">{d.mantra}</span>
      </figcaption>
      <div className="deity-dots" role="tablist" aria-label="Bhagwan ji">
        {DEITIES.map((x, n) => (
          <button key={x.key} type="button" role="tab" aria-selected={n === i}
                  aria-label={lang === 'hi' ? x.hi : x.en} className={n === i ? 'on' : ''} onClick={() => setI(n)} />
        ))}
      </div>
    </figure>
  );
}
