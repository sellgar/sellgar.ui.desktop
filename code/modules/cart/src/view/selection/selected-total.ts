import type { CartItemEntity } from '@library/domain';

export const selectedTotal = (items: readonly CartItemEntity[]): string | null => {
  let total = BigInt(0);

  for (const item of items) {
    if (item.subtotal === null) return null;

    total += BigInt(item.subtotal.replace('.', ''));
  }

  return `${total / BigInt(100)}.${String(total % BigInt(100)).padStart(2, '0')}`;
};
