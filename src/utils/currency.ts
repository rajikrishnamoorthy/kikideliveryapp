export function formatCurrency(amount: number): string {
  // Japanese Yen, no decimals typically
  return amount.toLocaleString('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function formatPriceDelta(amount: number): string {
  // For +¥xxx or Free labels
  if (amount === 0) return 'Free';
  return `+${formatCurrency(amount)}`;
} 