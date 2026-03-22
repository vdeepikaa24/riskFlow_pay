const styles = {
  SUCCESS: "bg-emerald-400/15 text-emerald-300 border border-emerald-400/30",
  OTP_REQUIRED: "bg-amber-400/15 text-amber-300 border border-amber-400/30",
  BLOCKED: "bg-rose-400/15 text-rose-300 border border-rose-400/30",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold tracking-wide ${
        styles[status] || "border border-slate-700 bg-slate-800 text-slate-200"
      }`}
    >
      {status}
    </span>
  );
}

export default StatusBadge;
