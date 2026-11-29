import { deityByKey } from '../utils/deities';
import { useLang } from '../context/LanguageContext';

/** Login/Register: bagal me bhagwan ji ki tasveer (mobile par upar chhota banner) */
export default function AuthShell({ deity = 'ganesha', children }) {
  const { lang } = useLang();
  const d = deityByKey(deity);
  return (
    <div className="auth-wrap">
      <aside className="auth-art" aria-hidden="false">
        <img src={d.img} alt={lang === 'hi' ? d.hi : d.en} width="400" height="520" />
        <p lang="hi">{d.mantra}</p>
      </aside>
      {children}
    </div>
  );
}
