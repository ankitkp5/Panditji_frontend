const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const formatINR = (n) => inr.format(n ?? 0);

/** "2026-12-05" (DateOnly) -> "5 Dec 2026" */
export function formatDate(dateOnly) {
  if (!dateOnly) return '';
  const [y, m, d] = dateOnly.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Server UTC time -> India time */
export function formatDateTime(value) {
  if (!value) return '';
  const iso = /Z|[+-]\d\d:\d\d$/.test(value) ? value : `${value}Z`;
  return new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}

/** Server UTC time -> sirf tareekh, jaise "1 Sept 2026" */
export function formatDay(value) {
  if (!value) return '';
  const iso = /Z|[+-]\d\d:\d\d$/.test(value) ? value : `${value}Z`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const splitList = (s) => (s ? s.split(',').map((x) => x.trim()).filter(Boolean) : []);
