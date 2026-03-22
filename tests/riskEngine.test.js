import { calculateRisk } from "../src/services/riskEngine.js";
import { DATABASE_PATH } from "../src/config/config.js";
import sqlite3 from "sqlite3";

describe("Production Transaction Risk Engine", () => {
  let db;

  beforeAll(() => {
    db = new sqlite3.Database(DATABASE_PATH);
    // Create test data
    db.run("DELETE FROM transactions");
    db.run("INSERT INTO accounts (id, age_days) VALUES (999, 365)");
    db.run("INSERT INTO transactions (account_id, amount, risk_score) VALUES (999, 500, 10)");
  });

  afterAll(() => {
    db.close();
  });

  test("Low risk transaction (DB velocity)", () => {
    const result = calculateRisk({
      accountId: 999,
      amount: 1000,
      accountAgeDays: 365,
      countryMismatch: false
    });

    expect(result.totalScore).toBeLessThan(60);
    expect(result.breakdown.transactionsPerHour).toBeDefined();
  });

  test("High risk transaction", () => {
    const result = calculateRisk({
      accountId: 999,
      amount: 30000,
      accountAgeDays: 5,
      countryMismatch: true
    });

    expect(result.totalScore).toBeGreaterThanOrEqual(60);
  });

  test("Score capped at 100", () => {
    const result = calculateRisk({
      accountId: 999,
      amount: 100000,
      accountAgeDays: 1,
      countryMismatch: true
    });

    expect(result.totalScore).toBeLessThanOrEqual(100);
  });

  test("Transaction logged to DB", (done) => {
    const testTx = calculateRisk({ accountId: 999, amount: 100 });
    
    setTimeout(() => {
      db.get("SELECT COUNT(*) as count FROM transactions WHERE account_id = 999 AND amount = 100", (err, row) => {
        expect(row.count).toBeGreaterThan(0);
        done();
      });
    }, 100);
  });
});
