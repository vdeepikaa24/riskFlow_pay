import dotenv from "dotenv";

dotenv.config();

const parseOrigins = (value) =>
  (value || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

export const PORT = Number(process.env.PORT || 5000);
export const CLIENT_ORIGIN = parseOrigins(process.env.CLIENT_ORIGIN);

export const DB_CONFIG = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "deepi__24",
  database: process.env.DB_NAME || "fintech_mor",
};

export const RAZORPAY_CONFIG = {
  keyId: process.env.RAZORPAY_KEY_ID || "",
  keySecret: process.env.RAZORPAY_KEY_SECRET || "",
  checkoutName: process.env.RAZORPAY_CHECKOUT_NAME || "RiskFlow Pay",
  currency: process.env.RAZORPAY_CURRENCY || "INR",
};

export const OTP_BYPASS_CODE = process.env.OTP_BYPASS_CODE || "123456";
export const IS_RAZORPAY_MOCK =
  process.env.RAZORPAY_MOCK_MODE === "true" ||
  !RAZORPAY_CONFIG.keyId ||
  !RAZORPAY_CONFIG.keySecret;
