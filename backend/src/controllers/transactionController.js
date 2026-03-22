import {
  getTransactionById,
  listTransactions,
} from "../services/transactionService.js";

export const getTransactions = async (req, res, next) => {
  try {
    const transactions = await listTransactions({
      limit: req.query.limit || 20,
      status: req.query.status,
      riskLevel: req.query.riskLevel,
    });

    res.json(transactions);
  } catch (error) {
    next(error);
  }
};

export const getTransaction = async (req, res, next) => {
  try {
    const transaction = await getTransactionById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found." });
    }

    res.json(transaction);
  } catch (error) {
    next(error);
  }
};
