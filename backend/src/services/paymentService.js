import crypto from "node:crypto";
import {
  IS_RAZORPAY_MOCK,
  OTP_BYPASS_CODE,
  RAZORPAY_CONFIG,
} from "../config/config.js";
import {
  createTransaction,
  getTransactionById,
  markOtpVerified,
  markPaymentPaid,
  updateTransactionOrder,
} from "./transactionService.js";

const buildMockOrder = (transaction) => ({
  id: `order_mock_${transaction.id}_${Date.now()}`,
  amount: Math.round(transaction.amount * 100),
  currency: RAZORPAY_CONFIG.currency,
});

const createRazorpayOrder = async (transaction) => {
  if (IS_RAZORPAY_MOCK) {
    return buildMockOrder(transaction);
  }

  const auth = Buffer.from(
    `${RAZORPAY_CONFIG.keyId}:${RAZORPAY_CONFIG.keySecret}`,
  ).toString("base64");

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: Math.round(transaction.amount * 100),
      currency: RAZORPAY_CONFIG.currency,
      receipt: `txn_${transaction.id}`,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Razorpay order creation failed: ${errorText}`);
  }

  return response.json();
};

const buildCheckoutPayload = (transaction, order) => ({
  transaction,
  razorpay: {
    key: IS_RAZORPAY_MOCK ? "rzp_test_mock_key" : RAZORPAY_CONFIG.keyId,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    name: RAZORPAY_CONFIG.checkoutName,
    description: `Merchant checkout for transaction #${transaction.id}`,
    isMock: IS_RAZORPAY_MOCK,
  },
});

export const startCheckout = async (payload) => {
  const transaction = await createTransaction(payload);

  if (transaction.status === "BLOCKED") {
    return { transaction };
  }

  if (transaction.status === "OTP_REQUIRED") {
    return { transaction };
  }

  const order = await createRazorpayOrder(transaction);
  const updatedTransaction = await updateTransactionOrder(transaction.id, order.id);

  return buildCheckoutPayload(updatedTransaction, order);
};

export const completeOtpAndCreateOrder = async ({ transactionId, otp }) => {
  if (otp !== OTP_BYPASS_CODE) {
    const error = new Error("The OTP code is invalid.");
    error.status = 400;
    throw error;
  }

  const transaction = await getTransactionById(transactionId);

  if (!transaction) {
    const error = new Error("Transaction not found.");
    error.status = 404;
    throw error;
  }

  if (transaction.status !== "OTP_REQUIRED") {
    const error = new Error("This transaction does not require OTP verification.");
    error.status = 400;
    throw error;
  }

  const otpVerifiedTransaction = await markOtpVerified(transactionId);
  const order = await createRazorpayOrder(otpVerifiedTransaction);
  const updatedTransaction = await updateTransactionOrder(transactionId, order.id);

  return buildCheckoutPayload(updatedTransaction, order);
};

export const verifyCheckout = async ({
  transactionId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  const transaction = await getTransactionById(transactionId);

  if (!transaction) {
    const error = new Error("Transaction not found.");
    error.status = 404;
    throw error;
  }

  if (!IS_RAZORPAY_MOCK) {
    const expectedSignature = crypto
      .createHmac("sha256", RAZORPAY_CONFIG.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      const error = new Error("Payment signature validation failed.");
      error.status = 400;
      throw error;
    }
  }

  return markPaymentPaid({
    transactionId,
    paymentId: razorpayPaymentId || `pay_mock_${Date.now()}`,
    orderId: razorpayOrderId,
  });
};
