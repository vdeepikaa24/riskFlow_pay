function MetricCard({ label, value, hint }) {
  return (
    <div className="metric-card">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-400">
        {label}
      </p>
      <div className="mt-4 text-3xl font-extrabold text-white">{value}</div>
      {hint ? <p className="mt-2 text-sm text-slate-400">{hint}</p> : null}
    </div>
  );
}

export default MetricCard;
