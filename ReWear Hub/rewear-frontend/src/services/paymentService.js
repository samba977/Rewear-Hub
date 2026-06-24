import axios from 'axios';

// Initiate eSewa payment (create order before redirect)
export const initiateEsewaPayment = (paymentData) => {
  return axios.post('/api/payment/initiate', paymentData);
};

// Verify eSewa payment after redirect
export const verifyEsewaPayment = (queryParams) => {
  return axios.post('/api/payment/verify', queryParams);
};

// Save successful payment in the database
export const saveOrder = (orderData) => {
  return axios.post('/api/payment/record', orderData);
};
