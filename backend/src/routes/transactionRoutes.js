import express from "express";
import {
  getTransaction,
  getTransactions,
} from "../controllers/transactionController.js";

const router = express.Router();

router.get("/", getTransactions);
router.get("/:id", getTransaction);

export default router;
