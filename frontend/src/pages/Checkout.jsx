import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge.jsx";
import api from "../services/api.js";
import { loadRazorpayScript } from "../services/razorpay.js";

const initialForm = {
  amount: 1500,
  accountAgeDays: 120,
  countryMismatch: false,
  transactionsPerHour: 1,
};

function Checkout() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("123456");
  const [otpOpen, setOtpOpen] = useState(false);
  const [transaction, setTransaction] = useState(null);
  const [otpSubmitting, setOtpSubmitting] = useState(false);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]:
        name === "countryMismatch"
          ? value === "true"
          : Number.isNaN(Number(value))
            ? value
            : Number(value),
    }));
  };

  const openRazorpay = async (session) => {
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      toast.error("Unable to load Razorpay checkout.");
      return;
    }

    const options = {
      key: session.razorpay.key,
      amount: session.razorpay.amount,
      currency: session.razorpay.currency,
      name: session.razorpay.name,
      description: session.razorpay.description,
      order_id: session.razorpay.orderId,
      handler: async (response) => {
        try {
          const verificationResponse = await api.post("/payments/verify", {
            transactionId: session.transaction.id,
            razorpayOrderId: response.razorpay_order_id || session.razorpay.orderId,
            razorpayPaymentId:
              response.razorpay_payment_id || `pay_mock_${Date.now()}`,
            razorpaySignature:
              response.razorpay_signature || "mock_signature",
          });

          setTransaction(verificationResponse.data.transaction);
          toast.success("Payment Allowed");
        } catch (error) {
          toast.error(error.response?.data?.message || "Payment verification failed.");
        }
      },
      theme: {
        color: "#1dd3b0",
      },
      modal: {
        ondismiss: () => {
          toast("Checkout closed before payment completion.");
        },
      },
    };

    if (session.razorpay.isMock) {
      options.handler({
        razorpay_order_id: session.razorpay.orderId,
        razorpay_payment_id: `pay_mock_${Date.now()}`,
        razorpay_signature: "mock_signature",
      });
      return;
    }

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  };

  const createCheckout = async () => {
    setLoading(true);
    try {
      const response = await api.post("/payments/checkout", form);
      const session = response.data;
      setTransaction(session.transaction);

      if (session.transaction.status === "SUCCESS" && session.razorpay) {
        toast.success("Payment Allowed");
        await openRazorpay(session);
      } else if (session.transaction.status === "OTP_REQUIRED") {
        setOtpOpen(true);
        toast("OTP verification required before checkout.");
      } else if (session.transaction.status === "BLOCKED") {
        toast.error("Transaction blocked due to high risk.");
        navigate("/monitoring");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to start checkout.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (event) => {
    event.preventDefault();
    if (!transaction) return;

    setOtpSubmitting(true);
    try {
      const response = await api.post("/payments/otp-verify", {
        transactionId: transaction.id,
        otp,
      });

      setOtpOpen(false);
      setTransaction(response.data.transaction);
      toast.success("OTP verified. Redirecting to checkout.");
      await openRazorpay(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "OTP verification failed.");
    } finally {
      setOtpSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="glass-panel rounded-[2rem] p-6">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
            Buyer Checkout
          </p>
          <h2 className="text-3xl font-bold text-white">Simulate a payment attempt</h2>
          <p className="text-slate-400">
            Enter the payment and account signals. The backend will score risk,
            decide the path, and create a Razorpay order when eligible.
          </p>
        </div>

        <div className="mt-8 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-300">Amount</span>
            <input className="field" name="amount" type="number" min="1" value={form.amount} onChange={handleFieldChange} />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-300">Account age in days</span>
            <input className="field" name="accountAgeDays" type="number" min="0" value={form.accountAgeDays} onChange={handleFieldChange} />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-300">Country mismatch</span>
            <select className="field" name="countryMismatch" value={String(form.countryMismatch)} onChange={handleFieldChange}>
              <option value="false">False</option>
              <option value="true">True</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-300">Transactions per hour</span>
            <input className="field" name="transactionsPerHour" type="number" min="0" value={form.transactionsPerHour} onChange={handleFieldChange} />
          </label>

          <button className="button-primary w-full" onClick={createCheckout} disabled={loading}>
            {loading ? "Processing..." : "Pay Now"}
          </button>
        </div>
      </section>

      <section className="space-y-6">
        <div className="glass-panel rounded-[2rem] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Decision Output</p>
              <h3 className="mt-2 text-2xl font-bold text-white">Risk engine response</h3>
            </div>
            {transaction ? <StatusBadge status={transaction.status} /> : null}
          </div>

          {transaction ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
                <p className="text-sm text-slate-400">Risk Score</p>
                <div className="mt-2 text-4xl font-extrabold text-white">{transaction.riskScore}</div>
                <p className="mt-2 text-sm text-slate-400">{transaction.riskLevel} risk band</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
                <p className="text-sm text-slate-400">Payment Status</p>
                <div className="mt-2 text-2xl font-bold text-white">{transaction.paymentStatus || "pending"}</div>
                <p className="mt-2 text-sm text-slate-400">Transaction #{transaction.id}</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5 sm:col-span-2">
                <p className="text-sm text-slate-400">Reason</p>
                <p className="mt-2 leading-7 text-slate-200">{transaction.reason}</p>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-3xl border border-dashed border-slate-800 p-8 text-slate-400">
              No payment decision yet. Submit the form to see whether the flow goes to direct checkout, OTP verification, or monitoring.
            </div>
          )}
        </div>

        <div className="glass-panel rounded-[2rem] p-6">
          <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Test Profiles</p>
          <div className="mt-4 grid gap-3">
            <button className="button-secondary justify-start" onClick={() => setForm({ amount: 900, accountAgeDays: 365, countryMismatch: false, transactionsPerHour: 1 })}>
              Low risk profile
            </button>
            <button className="button-secondary justify-start" onClick={() => setForm({ amount: 12000, accountAgeDays: 40, countryMismatch: true, transactionsPerHour: 3 })}>
              OTP required profile
            </button>
            <button className="button-secondary justify-start" onClick={() => setForm({ amount: 32000, accountAgeDays: 4, countryMismatch: true, transactionsPerHour: 9 })}>
              Blocked profile
            </button>
          </div>
        </div>
      </section>

      {otpOpen ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 px-4">
          <div className="glass-panel w-full max-w-md rounded-[2rem] p-6">
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Step-up Authentication</p>
            <h3 className="mt-2 text-2xl font-bold text-white">Enter OTP to continue</h3>
            <p className="mt-2 text-slate-400">
              This demo uses the simulated OTP <span className="font-semibold text-amber-300">123456</span>.
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleOtpSubmit}>
              <input className="field" value={otp} onChange={(event) => setOtp(event.target.value)} placeholder="Enter OTP" />
              <div className="flex gap-3">
                <button className="button-primary flex-1" disabled={otpSubmitting}>
                  {otpSubmitting ? "Verifying..." : "Verify OTP"}
                </button>
                <button type="button" className="button-secondary" onClick={() => setOtpOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default Checkout;
