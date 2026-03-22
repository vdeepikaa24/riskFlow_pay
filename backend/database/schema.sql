CREATE DATABASE IF NOT EXISTS fintech_mor;
USE fintech_mor;

CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  amount DECIMAL(12, 2) NOT NULL,
  account_age_days INT NOT NULL,
  country_mismatch BOOLEAN NOT NULL DEFAULT FALSE,
  transactions_per_hour INT NOT NULL,
  risk_score INT NOT NULL,
  risk_level ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL,
  status ENUM('SUCCESS', 'OTP_REQUIRED', 'BLOCKED') NOT NULL,
  reason VARCHAR(500) NOT NULL,
  razorpay_order_id VARCHAR(120) NULL,
  payment_id VARCHAR(120) NULL,
  payment_status ENUM('pending', 'created', 'paid', 'blocked') NOT NULL DEFAULT 'pending',
  otp_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_transactions_created_at ON transactions (created_at DESC);
CREATE INDEX idx_transactions_status ON transactions (status);
CREATE INDEX idx_transactions_risk_level ON transactions (risk_level);
CREATE INDEX idx_transactions_payment_status ON transactions (payment_status);
