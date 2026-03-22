const clampScore = (value) => Math.max(0, Math.min(100, Math.round(value)));

export const evaluateRisk = (payload) => {
  const amount = Number(payload.amount || 0);
  const accountAgeDays = Number(payload.accountAgeDays || 0);
  const countryMismatch =
    payload.countryMismatch === true ||
    payload.countryMismatch === "true" ||
    payload.countryMismatch === 1;
  const transactionsPerHour = Number(payload.transactionsPerHour || 0);

  let score = 0;
  const reasonParts = [];

  if (amount >= 25000) {
    score += 34;
    reasonParts.push("High ticket size compared with a typical low-friction payment.");
  } else if (amount >= 10000) {
    score += 21;
    reasonParts.push("Above-average payment amount increased exposure.");
  } else if (amount >= 5000) {
    score += 12;
    reasonParts.push("Mid-sized transaction added moderate payment risk.");
  } else {
    score += 6;
  }

  if (accountAgeDays < 14) {
    score += 28;
    reasonParts.push("Very new account created a strong fraud signal.");
  } else if (accountAgeDays < 60) {
    score += 18;
    reasonParts.push("Recently created account reduced trust confidence.");
  } else if (accountAgeDays < 180) {
    score += 8;
    reasonParts.push("Limited account history added a small review signal.");
  }

  if (countryMismatch) {
    score += 20;
    reasonParts.push("Country mismatch suggested unusual buyer behavior.");
  }

  if (transactionsPerHour >= 8) {
    score += 24;
    reasonParts.push("Burst transaction velocity indicated possible abuse.");
  } else if (transactionsPerHour >= 4) {
    score += 14;
    reasonParts.push("Elevated transaction velocity warranted extra scrutiny.");
  } else if (transactionsPerHour >= 2) {
    score += 6;
  }

  const riskScore = clampScore(score);

  let riskLevel = "LOW";
  let status = "SUCCESS";
  let reason = "Low-friction payment profile. Merchant can proceed to checkout.";

  if (riskScore > 70) {
    riskLevel = "HIGH";
    status = "BLOCKED";
    reason =
      reasonParts.join(" ") ||
      "Risk controls blocked the payment because the profile was too risky.";
  } else if (riskScore >= 40) {
    riskLevel = "MEDIUM";
    status = "OTP_REQUIRED";
    reason =
      `${reasonParts.join(" ")} OTP step-up verification required before checkout.`.trim();
  } else if (reasonParts.length) {
    reason = `${reasonParts.join(" ")} Final score remained within the low-risk band.`;
  }

  return {
    amount,
    accountAgeDays,
    countryMismatch,
    transactionsPerHour,
    riskScore,
    riskLevel,
    status,
    reason,
  };
};
