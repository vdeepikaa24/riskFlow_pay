import StatusBadge from "./StatusBadge.jsx";

function TransactionTable({ transactions, emptyMessage = "No transactions yet." }) {
  if (!transactions.length) {
    return (
      <div className="glass-panel rounded-3xl p-8 text-center text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="glass-panel overflow-hidden rounded-3xl">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-800 text-sm">
          <thead className="bg-slate-950/50 text-left text-slate-400">
            <tr>
              <th className="px-5 py-4 font-semibold">Amount</th>
              <th className="px-5 py-4 font-semibold">Risk Score</th>
              <th className="px-5 py-4 font-semibold">Risk Level</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 font-semibold">Reason</th>
              <th className="px-5 py-4 font-semibold">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="align-top">
                <td className="px-5 py-4 font-semibold text-white">
                  INR {Number(transaction.amount).toLocaleString("en-IN")}
                </td>
                <td className="px-5 py-4 text-slate-100">{transaction.riskScore}</td>
                <td className="px-5 py-4 text-slate-300">{transaction.riskLevel}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={transaction.status} />
                </td>
                <td className="max-w-md px-5 py-4 text-slate-400">{transaction.reason}</td>
                <td className="px-5 py-4 text-slate-400">
                  {new Date(transaction.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TransactionTable;
