const integerFormatter = new Intl.NumberFormat('ru-RU', { useGrouping: true, maximumFractionDigits: 0 });

export const numberFormat = (value: string): string => {
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(value)) return value;

  const [integer, fraction] = value.split('.');
  const formattedInteger = integerFormatter.format(integer as Intl.StringNumericLiteral);

  return fraction === undefined ? formattedInteger : `${formattedInteger},${fraction}`;
};
