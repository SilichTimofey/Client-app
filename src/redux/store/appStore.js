import store from './store';
import { login, logout } from '../Actions/userActions';
import {
  setOrders,
  addOrder,
  updateOrder,
  deleteOrder,
  deleteOrders,
} from '../Actions/entitiesActions';
import OrderData from '../Data/OrderData';

// Обёртка над Redux в стиле TodosStore из vscode-react-sample:
// add / remove / getAll / subscribe
class AppStore {
  setOrders(orders) {
    store.dispatch(setOrders(orders));
  }

  addOrder(fromCity, toCity, recipient, weight, status, cost) {
    const order = new OrderData(fromCity, toCity, recipient, weight, status, cost);
    store.dispatch(addOrder(order));
    return order.id;
  }

  updateOrder(order) {
    store.dispatch(updateOrder(order));
  }

  removeOrder(order) {
    store.dispatch(deleteOrder(order.id));
  }

  removeOrders(ids) {
    store.dispatch(deleteOrders(ids));
  }

  login(user) {
    store.dispatch(login(user));
  }

  logout() {
    store.dispatch(logout());
  }

  getOrders() {
    return store.getState().entities;
  }

  getUser() {
    return store.getState().user;
  }

  // subscriber получает актуальные orders и user (как action в примере)
  subscribe(subscriber) {
    return store.subscribe(() => {
      subscriber({
        orders: this.getOrders(),
        user: this.getUser(),
      });
    });
  }
}

export default new AppStore();
