export function orderStatus(status: string): string {
  switch (status) {
    case 'draft':
      return 'Заказ ещё не подтверждён';
    case 'confirming':
      return 'Проверяем наличие товаров';
    case 'rejecting':
      return 'Завершаем проверку';
    case 'rejected':
      return 'Не удалось оформить заказ';
    case 'ready':
      return 'Заказ ожидает оплаты';
    case 'processing':
      return 'Платёж обрабатывается';
    case 'paid':
      return 'Заказ оплачен';
    case 'expiring':
      return 'Завершаем срок оплаты';
    case 'expired':
      return 'Срок оплаты истёк';
    case 'cancelled':
      return 'Заказ отменён';
    case 'completed':
      return 'Заказ исполнен';
    case 'partially_returned':
      return 'Заказ частично возвращён';
    case 'returned':
      return 'Заказ возвращён';
    default:
      return 'Обновляем состояние заказа';
  }
}
