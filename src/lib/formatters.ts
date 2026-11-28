/**
 * Centralized formatting helpers for TechRelife
 * Ensures consistent Colombian Peso (COP) representation and metrics display.
 */

export function formatCOP(amount: number): string {
  if (isNaN(amount)) return '$ 0';
  // Format with dots as thousand separator: 180000 -> "180.000"
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$ ${formatted}`;
}

export function formatDistance(km: number): string {
  if (isNaN(km)) return '0 km';
  return `${km.toFixed(1).replace('.', ',')} km`;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}
