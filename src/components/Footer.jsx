import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="site-footer">
      <div className="toran toran-flip" aria-hidden="true" />
      <div className="footer-inner">
        <p className="footer-mantra" lang="hi">ॐ सर्वे भवन्तु सुखिनः</p>
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden="true" />
          <span>PanditJi</span>
        </div>
        <p className="footer-tag">{t('footer.tag')}</p>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/">{t('nav.home')}</Link>
          <Link to="/login">{t('nav.login')}</Link>
          <Link to="/register?role=Pandit">{t('home.ctaBtn')}</Link>
        </nav>
        <p className="footer-dev">{t('footer.developed')} <strong>Ankit Prajapati</strong></p>
      </div>
    </footer>
  );
}
