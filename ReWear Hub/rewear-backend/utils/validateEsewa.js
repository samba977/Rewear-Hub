// utils/validEsewa.js

import axios from 'axios';
import { eSewaConfig } from '../config/esewaConfig.js';

export const verifyEsewaTransaction = async ({ amt, pid, refId }) => {
  try {
    const verificationXML = `
      <paymentVerificationRequest>
        <amt>${amt}</amt>
        <scd>${eSewaConfig.merchantCode}</scd>
        <pid>${pid}</pid>
        <rid>${refId}</rid>
      </paymentVerificationRequest>`;

    const response = await axios.post(
      'https://uat.esewa.com.np/epay/transrec',
      verificationXML,
      {
        headers: {
          'Content-Type': 'application/xml',
        },
      }
    );

    return response.data.includes('<response_code>Success</response_code>');
  } catch (err) {
    console.error('eSewa verification failed:', err.message);
    return false;
  }
};
