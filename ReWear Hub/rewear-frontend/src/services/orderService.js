import axios from 'axios';

export const createOrder = (orderData) => axios.post('/api/orders', orderData);
export const getUserOrders = () => axios.get('/api/orders/user');
