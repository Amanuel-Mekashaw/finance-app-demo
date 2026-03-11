export function formatCurrency(value: number, currency = 'ETB'): string {
  if (!Number.isFinite(value)) return `${currency} 0.00`;
  return `${currency} ${value.toFixed(2)}`;
}

export function formatDate(ms: number): string {
  if (!ms) return '-';
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatShortDate(ms: number): string {
  if (!ms) return '-';
  const d = new Date(ms);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
