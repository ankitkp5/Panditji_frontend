import { useLang } from '../context/LanguageContext';

export default function StatusBadge({ status }) {
  const { t } = useLang();
  const label = t(`status.${status}`);
  return <span className={`badge badge-${status}`}>{label === `status.${status}` ? status : label}</span>;
}
