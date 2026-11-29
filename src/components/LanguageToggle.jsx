import { useLang } from '../context/LanguageContext';
import { LANGS } from '../i18n/translations';

/** हिन्दी | English — ek click me bhasha badlein */
export default function LanguageToggle() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="lang-toggle" role="group" aria-label={t('nav.language')}>
      {LANGS.map((l) => (
        <button key={l.code} type="button" lang={l.code}
                className={lang === l.code ? 'on' : ''} aria-pressed={lang === l.code}
                onClick={() => setLang(l.code)}>
          {l.label}
        </button>
      ))}
    </div>
  );
}
