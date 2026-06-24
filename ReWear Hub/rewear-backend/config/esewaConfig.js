// config/esewaConfig.js

export const eSewaConfig = {
  merchantCode: process.env.ESEWA_MERCHANT_CODE,
  successURL: process.env.ESEWA_SUCCESS_URL,
  failureURL: process.env.ESEWA_FAILURE_URL,
  paymentURL: 'https://uat.esewa.com.np/epay/main', // UAT URL for testing
};
