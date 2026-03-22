import { query } from "../db/mysql.js";
import { evaluateRisk } from "./riskEngine.js";

const mapRow = (row) => ({
  id: row.id,
  amount: Number(row.amount),
  accountAgeDays: row.account_age_days,
  countryMismatch: Boolean(row.country_mismatch),
  transactionsPerHour: row.transactions_per_hour,
  riskScore: row.risk_score,
  riskLevel: row.risk_level,
  status: row.status,
  reason: row.reason,
  paymentId: row.payment_id,
  paymentStatus: row.payment_status,
  razorpayOrderId: row.razorpay_order_id,
  otpVerified: Boolean(row.otp_verified),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const createTransaction = async (payload) => {
  const assessment = evaluateRisk(payload);

  const [result] = await query(
    `
      INSERT INTO transactions (
        amount,
        account_age_days,
        country_mismatch,
        transactions_per_hour,
        risk_score,
        risk_level,
        status,
        reason,
        payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      assessment.amount,
      assessment.accountAgeDays,
      assessment.countryMismatch,
      assessment.transactionsPerHour,
      assessment.riskScore,
      assessment.riskLevel,
      assessment.status,
      assessment.reason,
      assessment.status === "BLOCKED" ? "blocked" : "pending",
    ],
  );

  return getTransactionById(result.insertId);
};

export const getTransactionById = async (id) => {
  const [rows] = await query(
    `
      SELECT *
      FROM transactions
      WHERE id = ?
      LIMIT 1
    `,
    [id],
  );

  return rows[0] ? mapRow(rows[0]) : null;
};

export const listTransactions = async ({
  limit = 20,
  status,
  riskLevel,
} = {}) => {
  const filters = [];
  const values = [];

  if (status) {
    filters.push("status = ?");
    values.push(status);
  }

  if (riskLevel) {
    filters.push("risk_level = ?");
    values.push(riskLevel);
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : '';

  const [rows] = await query(
    `
      SELECT *
      FROM transactions
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ?
    `,
    [...values, Number(limit || 20)],
  );

  return rows.map(mapRow);
};

export const updateTransactionOrder = async (id, orderId) => {
  await query(
    `
      UPDATE transactions
      SET razorpay_order_id = ?, payment_status = 'created'
      WHERE id = ?
    `,
    [orderId, id],
  );

  return getTransactionById(id);
};

export const markOtpVerified = async (id) => {
  await query(
    `
      UPDATE transactions
      SET otp_verified = 1, payment_status = 'pending'
      WHERE id = ?
    `,
    [id],
  );

  return getTransactionById(id);
};

export const markPaymentPaid = async ({
  transactionId,
  paymentId,
  orderId,
}) => {
  await query(
    `
      UPDATE transactions
      SET payment_id = ?, razorpay_order_id = ?, payment_status = 'paid'
      WHERE id = ?
    `,
    [paymentId, orderId, transactionId],
  );

  return getTransactionById(transactionId);
};

export const getDashboardSummary = async () => {
  const [metricRows] = await query(
    `
      SELECT
        COUNT(*) AS totalTransactions,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN amount ELSE 0 END), 0) AS totalRevenue,
        COALESCE(AVG(risk_score), 0) AS avgRiskScore,
        SUM(CASE WHEN status = 'SUCCESS' THEN 1 ELSE 0 END) AS successCount,
        SUM(CASE WHEN status = 'OTP_REQUIRED' THEN 1 ELSE 0 END) AS otpCount,
        SUM(CASE WHEN status = 'BLOCKED' THEN 1 ELSE 0 END) AS blockedCount
      FROM transactions
    `,
    [],
  );

  const [recentRows] = await query(
    `
      SELECT *
      FROM transactions
      ORDER BY created_at DESC
      LIMIT 8
    `,
    [],
  );

  const metrics = metricRows[0];
  const totalTransactions = Number(metrics.totalTransactions || 0);
  const successCount = Number(metrics.successCount || 0);
  const otpCount = Number(metrics.otpCount || 0);
  const blockedCount = Number(metrics.blockedCount || 0);

  return {
    metrics: {
      totalRevenue: Number(metrics.totalRevenue || 0),
      totalTransactions,
      avgRiskScore: Number(metrics.avgRiskScore || 0),
      approvalRate: totalTransactions
        ? Number(((successCount / totalTransactions) * 100).toFixed(1))
        : 0,
      blockedRate: totalTransactions
        ? Number(((blockedCount / totalTransactions) * 100).toFixed(1))
        : 0,
    },
    insights: {
      successCount,
      otpCount,
      blockedCount,
    },
    recentTransactions: recentRows.map(mapRow),
  };
};
