import { formatDateTime } from '../utils/format';
import { STATUS_LABELS } from '../utils/constants';

/** Booking ka safar: kab kya hua */
export default function BookingTimeline({ booking }) {
  return (
    <ol className="timeline">
      <li><strong>Booking hui</strong><span>{formatDateTime(booking.createdAt)}</span></li>
      {booking.history.map((h, i) => (
        <li key={i}>
          <strong>{STATUS_LABELS[h.toStatus] ?? h.toStatus}</strong>
          <span>{formatDateTime(h.changedAt)} · {h.changedByRole}{h.note ? ` — ${h.note}` : ''}</span>
        </li>
      ))}
    </ol>
  );
}
