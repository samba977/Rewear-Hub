import axios from 'axios';

export const getAllProducts = () => axios.get('/api/products');
export const getProductById = (id) => axios.get(`/api/products/${id}`);
export const addProduct = (productData) => axios.post('/api/products', productData);
