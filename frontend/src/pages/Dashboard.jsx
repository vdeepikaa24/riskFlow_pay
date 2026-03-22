import { useEffect, useState } from "react";
import MetricCard from "../components/MetricCard.jsx";
import TransactionTable from "../components/TransactionTable.jsx";
import api from "../services/api.js";
import { getSocket } from "../services/socket.js";

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    const [summaryResponse, transactionsResponse] = await Promise.all([
      api.get("/dashboard/summary"),
      api.get("/transactions?limit=12"),
    ]);

    setSummary(summaryResponse.data);
    setTransactions(transactionsResponse.data);
  };

  useEffect(() => {
    loadDashboard()
      .catch(() => {})
      .finally(() => setLoading(false));

    const socket = getSocket();
    const refresh = () => {
      loadDashboard().catch(() => {});
    };

    socket.on("new-transaction", refresh);
    socket.on("transaction-updated", refresh);

    return () => {
      socket.off("new-transaction", refresh);
      socket.off("transaction-updated", refresh);
    };
  }, []);

  if (loading) {
    return (
      <div className="glass-panel rounded-[2rem] p-10 text-center text-slate-400">
        Loading merchant dashboard...
      </div>
    );
  }

  const metrics = summary?.metrics || {
    totalRevenue: 0,
    totalTransactions: 0,
    avgRiskScore: 0,
    approvalRate: 0,
    blockedRate: 0,
  };
  const insights = summary?.insights || {
    successCount: 0,
    otpCount: 0,
    blockedCount: 0,
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
            Merchant Dashboard
          </p>
          <h2 className="mt-2 text-4xl font-extrabold text-white">
            Revenue, risk, and live transaction health
          </h2>
        </div>
        <div className="glass-panel rounded-3xl px-5 py-4 text-sm text-slate-300">
          Real-time updates arrive automatically through Socket.IO.
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          label="Total Revenue"
          value={`INR ${Number(metrics.totalRevenue).toLocaleString("en-IN", {
            maximumFractionDigits: 2,
          })}`}
        />
        <MetricCard label="Transactions" value={metrics.totalTransactions} />
        <MetricCard label="Approval Rate" value={`${metrics.approvalRate}%`} />
        <MetricCard label="Blocked Rate" value={`${metrics.blockedRate}%`} />
        <MetricCard
          label="Average Risk"
          value={Number(metrics.avgRiskScore).toFixed(1)}
          hint="Based on all stored transactions"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="glass-panel rounded-[2rem] p-6">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
            Recent Transactions
          </p>
          <h3 className="mt-2 text-2xl font-bold text-white">Payment stream</h3>
          <div className="mt-6">
            <TransactionTable
              transactions={transactions}
              emptyMessage="No transactions yet. Use the payment simulator to generate activity."
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel rounded-[2rem] p-6">
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
              Risk Insights
            </p>
            <div className="mt-5 space-y-4">
              <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-300">SUCCESS</span>
                  <span className="text-2xl font-extrabold text-white">{insights.successCount}</span>
                </div>
                <p className="mt-2 text-sm text-slate-300">
                  Payments allowed directly into checkout.
                </p>
              </div>
              <div className="rounded-3xl border border-amber-400/20 bg-amber-400/10 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-amber-300">OTP_REQUIRED</span>
                  <span className="text-2xl font-extrabold text-white">{insights.otpCount}</span>
                </div>
                <p className="mt-2 text-sm text-slate-300">
                  Buyers challenged with OTP before payment creation.
                </p>
              </div>
              <div className="rounded-3xl border border-rose-400/20 bg-rose-400/10 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-rose-300">BLOCKED</span>
                  <span className="text-2xl font-extrabold text-white">{insights.blockedCount}</span>
                </div>
                <p className="mt-2 text-sm text-slate-300">
                  Transactions routed away from checkout for merchant review.
                </p>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-[2rem] p-6">
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
              Ops Notes
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
              <li>Medium-risk buyers can still convert through OTP verification.</li>
              <li>Revenue only counts transactions with verified payment status.</li>
              <li>High-risk decisions redirect users into the monitoring workflow.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
