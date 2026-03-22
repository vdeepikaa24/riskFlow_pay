import { getDashboardSummary } from "../services/transactionService.js";

export const getDashboard = async (_req, res, next) => {
  try {
    const summary = await getDashboardSummary();
    res.json(summary);
  } catch (error) {
    next(error);
  }
};
