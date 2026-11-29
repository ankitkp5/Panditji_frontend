import { Link } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';

export default function NotFoundPage() {
  const { t } = useLang();
  return (
    <div className="empty">
      <h1>{t('nf.title')}</h1>
      <p>{t('nf.text')}</p>
      <Link className="btn btn-primary" to="/">{t('nf.home')}</Link>
    </div>
  );
}
