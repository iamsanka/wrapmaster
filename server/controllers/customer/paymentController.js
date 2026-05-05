import Stripe from 'stripe';
import { env } from '../../config/env.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';

const stripe = new Stripe(env.stripe.secretKey);

export const createPaymentIntent = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount < 50) return errorResponse(res, 'Invalid amount', 400);
    const intent = await stripe.paymentIntents.create({
      amount: parseInt(amount),
      currency: 'eur',
      automatic_payment_methods: { enabled: true },
    });
    return successResponse(res, { clientSecret: intent.client_secret });
  } catch { return errorResponse(res, 'Payment error', 500); }
};
