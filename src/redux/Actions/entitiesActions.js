import {
  SET_ORDERS,
  ADD_ORDER,
  UPDATE_ORDER,
  DELETE_ORDER,
  DELETE_ORDERS,
} from './actionTypes';

export const setOrders = (orders) => ({
  type: SET_ORDERS,
  payload: orders,
});

export const addOrder = (order) => ({
  type: ADD_ORDER,
  payload: order,
});

export const updateOrder = (order) => ({
  type: UPDATE_ORDER,
  payload: order,
});

export const deleteOrder = (id) => ({
  type: DELETE_ORDER,
  payload: id,
});

export const deleteOrders = (ids) => ({
  type: DELETE_ORDERS,
  payload: ids,
});
