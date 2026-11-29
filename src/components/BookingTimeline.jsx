import { formatDateTime } from '../utils/format';
import { useLang } from '../context/LanguageContext';

/** Booking ka safar: kab kya hua */
export default function BookingTimeline({ booking }) {
  const { t } = useLang();
  const label = (s) => { const v = t(`status.${s}`); return v === `status.${s}` ? s : v; };
  return (
    <ol className="timeline">
      <li><strong>{t('tl.booked')}</strong><span>{formatDateTime(booking.createdAt)}</span></li>
      {booking.history.map((h, i) => (
        <li key={i}>
          <strong>{label(h.toStatus)}</strong>
          <span>{formatDateTime(h.changedAt)} · {h.changedByRole}{h.note ? ` — ${h.note}` : ''}</span>
        </li>
      ))}
    </ol>
  );
}
