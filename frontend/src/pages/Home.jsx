import { Link } from "react-router-dom";

const highlights = [
  "Risk-based payment orchestration",
  "OTP step-up for medium-risk buyers",
  "Live merchant revenue and risk insights",
];

function Home() {
  return (
    <div className="space-y-10">
      <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="space-y-6">
          <span className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-300">
            Fintech SaaS simulation with live payment risk controls
          </span>
          <div className="space-y-4">
            <h2 className="max-w-3xl text-5xl font-extrabold leading-tight text-white sm:text-6xl">
              Lightweight merchant-of-record flows with fraud decisions built in.
            </h2>
            <p className="max-w-2xl text-lg leading-8 text-slate-300">
              RiskFlow Pay blends payment acceptance, decisioning, OTP step-up,
              and merchant analytics into one production-style experience.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/checkout" className="button-primary">
              Get Started
            </Link>
            <Link to="/dashboard" className="button-secondary">
              View Merchant Dashboard
            </Link>
          </div>

          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            {highlights.map((item) => (
              <div key={item} className="glass-panel rounded-2xl px-4 py-4 text-sm text-slate-300">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-[2rem] p-6">
          <div className="rounded-[1.5rem] border border-slate-800 bg-slate-950/80 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                  Merchant Snapshot
                </p>
                <h3 className="mt-2 text-2xl font-bold text-white">Decision Ladder</h3>
              </div>
              <div className="rounded-2xl bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-300">
                Real-time
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
                <p className="text-sm font-semibold text-emerald-300">LOW RISK</p>
                <p className="mt-2 text-slate-200">Approved and pushed straight into Razorpay checkout.</p>
              </div>
              <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4">
                <p className="text-sm font-semibold text-amber-300">MEDIUM RISK</p>
                <p className="mt-2 text-slate-200">Step-up authentication via OTP before payment initiation.</p>
              </div>
              <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4">
                <p className="text-sm font-semibold text-rose-300">HIGH RISK</p>
                <p className="mt-2 text-slate-200">Transaction blocked and routed to monitoring immediately.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
