export function formatMoney(value: string, currency: string): string {
  const [whole, fraction] = value.split('.');

  return `${new Intl.NumberFormat('ru-RU').format(BigInt(whole))}${fraction === '00' ? '' : `,${fraction}`} ${currency === 'RUB' ? 'руб.' : currency}`;
}
