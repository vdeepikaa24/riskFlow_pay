import {
  completeOtpAndCreateOrder,
  startCheckout,
  verifyCheckout,
} from "../services/paymentService.js";

const emitTransaction = (req, eventName, payload) => {
  const io = req.app.get("io");
  if (io) {
    io.emit(eventName, payload);
  }
};

export const createCheckoutSession = async (req, res, next) => {
  try {
    const session = await startCheckout(req.body);

    emitTransaction(req, "new-transaction", session.transaction);

    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const session = await completeOtpAndCreateOrder(req.body);

    emitTransaction(req, "transaction-updated", session.transaction);

    res.json(session);
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const transaction = await verifyCheckout(req.body);

    emitTransaction(req, "transaction-updated", transaction);

    res.json({
      success: true,
      transaction,
      message: "Payment verified successfully.",
    });
  } catch (error) {
    next(error);
  }
};
