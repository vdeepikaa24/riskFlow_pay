import { body, validationResult } from "express-validator";

export const validateCheckoutRequest = [
  body("amount").isFloat({ gt: 0 }).withMessage("Amount must be greater than 0."),
  body("accountAgeDays")
    .isInt({ min: 0 })
    .withMessage("Account age must be a non-negative integer."),
  body("countryMismatch")
    .isBoolean()
    .withMessage("Country mismatch must be a boolean."),
  body("transactionsPerHour")
    .isInt({ min: 0 })
    .withMessage("Transactions per hour must be a non-negative integer."),
];

export const validateOtpRequest = [
  body("transactionId")
    .isInt({ min: 1 })
    .withMessage("A valid transaction id is required."),
  body("otp").isLength({ min: 4 }).withMessage("OTP is required."),
];

export const validatePaymentVerification = [
  body("transactionId")
    .isInt({ min: 1 })
    .withMessage("A valid transaction id is required."),
  body("razorpayOrderId")
    .isString()
    .notEmpty()
    .withMessage("Order id is required."),
  body("razorpayPaymentId")
    .optional()
    .isString()
    .withMessage("Payment id must be a string."),
  body("razorpaySignature")
    .optional()
    .isString()
    .withMessage("Signature must be a string."),
];

export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed.",
      errors: errors.array(),
    });
  }

  next();
};
