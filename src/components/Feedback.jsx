import { useLang } from '../context/LanguageContext';

/** Loading / error / empty — har screen par ek jaise */
export function Loader({ text }) {
  const { t } = useLang();
  return <div className="loader" role="status"><span className="spinner" aria-hidden="true" />{text ?? t('common.loading')}</div>;
}

export function ErrorBox({ message, onRetry }) {
  const { t } = useLang();
  if (!message) return null;
  return (
    <div className="alert alert-error" role="alert">
      <span>{message}</span>
      {onRetry && <button className="btn btn-ghost btn-sm" onClick={onRetry}>{t('common.retry')}</button>}
    </div>
  );
}

export function SuccessBox({ message }) {
  if (!message) return null;
  return <div className="alert alert-success" role="status">{message}</div>;
}

export function EmptyState({ title, children }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children}
    </div>
  );
}
