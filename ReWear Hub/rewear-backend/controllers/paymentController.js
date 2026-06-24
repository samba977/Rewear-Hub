// backend/controllers/paymentController.js
import crypto from 'crypto';
import axios from 'axios';
import Payment from '../models/Payment.js';

const FORM_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://epay.esewa.com.np/api/epay/main/v2/form'
    : 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';

const STATUS_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://epay.esewa.com.np/api/epay/transaction/status/'
    : 'https://rc-epay.esewa.com.np/api/epay/transaction/status/';

const PRODUCT_CODE = process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST';
const SUCCESS_URL = process.env.ESEWA_SUCCESS_URL;
const FAILURE_URL = process.env.ESEWA_FAILURE_URL;
const CLIENT_SUCCESS_URL = process.env.CLIENT_SUCCESS_URL;
const CLIENT_FAILURE_URL = process.env.CLIENT_FAILURE_URL;
const SECRET = process.env.ESEWA_SECRET_KEY || process.env.ESEWA_SECRET;

// eSewa v2: HMAC-SHA256 base64 over "total_amount,transaction_uuid,product_code"
const signFields = ({ total_amount, transaction_uuid, product_code }) => {
  const signed_field_names = 'total_amount,transaction_uuid,product_code';
  const toSign = `total_amount=${Number(total_amount).toFixed(2)},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
  const signature = crypto.createHmac('sha256', SECRET).update(toSign).digest('base64');
  return { signature, signed_field_names };
};

/* ===========================
   INIT PAYMENT
   =========================== */
export const initEsewaPaymentController = async (req, res) => {
  try {
    const { amount, items = [] } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Amount is required' });
    }
    if (!SECRET) {
      return res.status(500).json({ message: 'eSewa secret key is missing' });
    }

    const transaction_uuid = crypto.randomUUID();

    // Charges (set to 0 if not used)
    const baseAmount = Number(amount);
    const tax_amount = 0;
    const product_service_charge = 0;
    const product_delivery_charge = 0;

    // total_amount must equal the sum of all components
    const total_amount = (
      baseAmount +
      tax_amount +
      product_service_charge +
      product_delivery_charge
    ).toFixed(2);

    const baseFields = {
      amount: baseAmount.toFixed(2),
      tax_amount: String(tax_amount),
      product_service_charge: String(product_service_charge),
      product_delivery_charge: String(product_delivery_charge),
      total_amount,
      transaction_uuid,
      product_code: PRODUCT_CODE,
      success_url: SUCCESS_URL,
      failure_url: FAILURE_URL,
    };

    const { signature, signed_field_names } = signFields(baseFields);
    const fields = { ...baseFields, signature, signed_field_names };

    await Payment.create({
      user: req.user._id,
      items,
      amount: baseAmount,
      transaction_uuid,
      product_code: PRODUCT_CODE,
      status: 'initiated',
    });

    return res.status(200).json({
      formUrl: FORM_URL,
      fields,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to initialize eSewa payment' });
  }
};

/* ===========================
   VERIFY PAYMENT (redirect target)
   =========================== */
export const verifyEsewaPaymentController = async (req, res) => {
  try {
    const transaction_uuid =
      req.body?.transaction_uuid || req.query?.transaction_uuid;

    if (!transaction_uuid) {
      const failUrl = `${CLIENT_FAILURE_URL}?reason=missing_uuid`;
      return res.redirect(failUrl);
    }

    const payment = await Payment.findOne({ transaction_uuid });
    if (!payment) {
      const failUrl = `${CLIENT_FAILURE_URL}?uuid=${encodeURIComponent(
        transaction_uuid
      )}&reason=not_found`;
      return res.redirect(failUrl);
    }

    if (!SECRET) {
      const failUrl = `${CLIENT_FAILURE_URL}?uuid=${encodeURIComponent(
        transaction_uuid
      )}&reason=server_secret_missing`;
      return res.redirect(failUrl);
    }

    // Use DB amount to avoid tampering
    const baseAmount = Number(payment.amount);
    const tax_amount = 0;
    const product_service_charge = 0;
    const product_delivery_charge = 0;

    const total_amount = (
      baseAmount +
      tax_amount +
      product_service_charge +
      product_delivery_charge
    ).toFixed(2);

    // Server-to-server verification
    const { signature } = signFields({
      total_amount,
      transaction_uuid,
      product_code: PRODUCT_CODE,
    });

    const { data } = await axios.post(
      STATUS_URL,
      {
        product_code: PRODUCT_CODE,
        total_amount,
        transaction_uuid,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Signature ${signature}`,
        },
        timeout: 15000,
      }
    );

    // data.status: COMPLETE | PENDING | FAILED
    const gatewayStatus = (data?.status || '').toString().toUpperCase();
    let newStatus = 'failed';
    if (gatewayStatus === 'COMPLETE') newStatus = 'success';
    else if (gatewayStatus === 'PENDING') newStatus = 'pending';

    payment.status = newStatus;
    payment.gatewayResponse = data || {};
    await payment.save();

    if (newStatus === 'success') {
      const successUrl = `${CLIENT_SUCCESS_URL}?uuid=${encodeURIComponent(
        transaction_uuid
      )}&amount=${encodeURIComponent(total_amount)}`;
      return res.redirect(successUrl);
    }

    const failUrl = `${CLIENT_FAILURE_URL}?uuid=${encodeURIComponent(
      transaction_uuid
    )}&state=${encodeURIComponent(gatewayStatus || 'FAILED')}`;
    return res.redirect(failUrl);
  } catch (err) {
    const failUrl = `${CLIENT_FAILURE_URL}?reason=verify_error`;
    return res.redirect(failUrl);
  }
};

// Aliases to match route imports like initiateEsewaPayment / verifyEsewaPayment
export { initEsewaPaymentController as initiateEsewaPayment };
export { verifyEsewaPaymentController as verifyEsewaPayment };
