import {
  SET_ORDERS,
  ADD_ORDER,
  UPDATE_ORDER,
  DELETE_ORDER,
  DELETE_ORDERS,
} from '../Actions/actionTypes';

const initialState = [];

const entitiesReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_ORDERS:
      return action.payload;
    case ADD_ORDER:
      return [...state, action.payload];
    case UPDATE_ORDER:
      return state.map((order) =>
        order.id === action.payload.id ? { ...order, ...action.payload } : order
      );
    case DELETE_ORDER:
      return state.filter((order) => order.id !== action.payload);
    case DELETE_ORDERS:
      return state.filter((order) => !action.payload.includes(order.id));
    default:
      return state;
  }
};

export default entitiesReducer;
