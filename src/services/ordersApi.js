import orders from '../redux/Data/orders';

// Эмуляция получения данных заказов от сервера (side-effect)
export function fetchOrders() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(orders.map((order) => ({ ...order })));
    }, 600);
  });
}
