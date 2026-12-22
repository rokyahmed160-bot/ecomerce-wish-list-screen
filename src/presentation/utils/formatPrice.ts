export function formatPrice(amount: number, currency: string): string {
  const rounded = Math.round(amount).toString();
  const formatted = rounded.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${currency} ${formatted}`;
}
