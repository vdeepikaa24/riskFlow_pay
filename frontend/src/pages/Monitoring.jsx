import { useEffect, useState } from "react";
import TransactionTable from "../components/TransactionTable.jsx";
import api from "../services/api.js";

function Monitoring() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/transactions?status=BLOCKED&limit=20")
      .then((response) => setTransactions(response.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <section className="glass-panel rounded-[2rem] p-6">
        <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
          Transaction Monitoring
        </p>
        <h2 className="mt-2 text-3xl font-bold text-white">
          High-risk transactions routed for review
        </h2>
        <p className="mt-3 max-w-3xl text-slate-400">
          Blocked payments land here with their decision rationale so the merchant ops
          team can investigate unusual patterns, escalation spikes, and potential abuse.
        </p>
      </section>

      {loading ? (
        <div className="glass-panel rounded-[2rem] p-10 text-center text-slate-400">
          Loading monitoring queue...
        </div>
      ) : (
        <TransactionTable
          transactions={transactions}
          emptyMessage="No blocked transactions right now. Monitoring queue is clear."
        />
      )}
    </div>
  );
}

export default Monitoring;
