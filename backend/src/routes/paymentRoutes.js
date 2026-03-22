import express from "express";
import {
  createCheckoutSession,
  verifyOtp,
  verifyPayment,
} from "../controllers/paymentController.js";
import {
  handleValidation,
  validateCheckoutRequest,
  validateOtpRequest,
  validatePaymentVerification,
} from "../middlewares/validation.js";

const router = express.Router();

router.post("/checkout", validateCheckoutRequest, handleValidation, createCheckoutSession);
router.post("/otp-verify", validateOtpRequest, handleValidation, verifyOtp);
router.post("/verify", validatePaymentVerification, handleValidation, verifyPayment);

export default router;
