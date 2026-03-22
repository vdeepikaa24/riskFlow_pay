import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const RiskChecker = () => {
  const [formData, setFormData] = useState({
    amount: '',
    accountAgeDays: '',
    countryMismatch: false,
    transactionsPerHour: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [approved, setApproved] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setOrderData(null);

    try {
      const res = await axios.post('/api/create-order', formData, {
        headers: { 'Content-Type': 'application/json' }
      });
      
      setResult(res.data);
      
      if (res.data.order_id) {
        toast.success(`✅ Payment approved! Processing $${parseFloat(formData.amount).toLocaleString()}`);
        setOrderData(res.data);
        loadRazorpay();
      } else {
        switch (res.data.status) {
          case 'BLOCKED':
            toast.error('🚫 Transaction Blocked - High risk detected');
            setTimeout(() => window.location.href = '/dashboard', 2000);
            break;
          case 'OTP_REQUIRED':
            toast('⚠️ Additional verification required');
            setShowOTPModal(true);
            break;
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Payment initiation failed');
      if (error.response?.data) setResult(error.response.data);
    } finally {
      setLoading(false);
    }
  };

  const loadRazorpay = () => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      setRazorpayLoaded(true);
      showRazorpay();
      return;
    }
    
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => {
      setRazorpayLoaded(true);
      showRazorpay();
    };
    document.body.appendChild(script);
  };

  const showRazorpay = () => {
    if (!window.Razorpay || !orderData) return;

    const options = {
      key: orderData.key,
      order_id: orderData.order_id,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'RiskFlow Merchant',
      description: `Secure checkout #${orderData.id}`,
      handler: async (response) => {
        try {
          const verifyRes = await axios.post('/api/verify-payment', {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            tx_id: orderData.id
          });
          
          if (verifyRes.data.success) {
            toast.success(`💰 Payment Success! ID: ${response.razorpay_payment_id}`);
            toast('Check dashboard for live update 🟢');
            setTimeout(() => window.location.href = '/dashboard', 2000);
          }
        } catch (error) {
          toast.error('Payment verification failed');
        }
      },
      prefill: {
        name: 'Demo Merchant User',
        email: 'merchant@fintech.com'
      },
      theme: {
        color: '#059669'
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handleOTPSubmit = (e) => {
    e.preventDefault();
    if (otp === '123456') {
      toast.success('✅ OTP Verified! Payment unlocked');
      setShowOTPModal(false);
      setApproved(true);
      setTimeout(loadRazorpay, 1000);
    } else {
      toast.error('❌ Invalid OTP. Try 123456');
    }
  };

  const getStatusClass = (status) => {
    const base = 'status-badge inline-flex items-center px-4 py-2 rounded-2xl font-bold shadow-lg text-sm uppercase tracking-wide';
    if (status === 'BLOCKED') return base + ' status-blocked text-lg';
    if (status === 'OTP_REQUIRED') return base + ' status-otp text-lg';
    return base + ' status-success text-lg';
  };

  const chartData = result ? {
    labels: ['Amount', 'Age', 'Country', 'Velocity'],
    datasets: [{
      label: 'Risk Contribution',
      data: [result.breakdown?.amountRisk || 0, result.breakdown?.ageRisk || 0, result.breakdown?.countryRisk || 0, result.breakdown?.velocityRisk || 0],
      backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
      borderRadius: 8,
    }],
  } : null;

  return (
    <div className="min-h-screen dark:bg-gradient-to-br from-gray-950 via-gray-900 p-8 max-w-6xl mx-auto space-y-12 dark:text-slate-100">
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-emerald-400 via-white to-emerald-400 bg-clip-text text-transparent">
          Transaction Risk Analyzer
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto">Live fraud scoring powered by 4 intelligent risk signals</p>
      </div>

      <div className="glass-card p-10 rounded-3xl shadow-2xl max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="block text-xl font-bold text-slate-200">💰 Amount ($)</label>
            <input
              name="amount"
              type="number"
              step="0.01"
              min="1"
              placeholder="2500"
              value={formData.amount}
              onChange={handleInputChange}
              className="w-full glass-card p-6 text-2xl font-mono text-right rounded-2xl border-2 border-emerald-500/30 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/30 bg-white/5 dark:bg-gray-800/50"
              required
            />
            <p className="text-emerald-400 text-sm font-mono">$25K+: 34pts | $10-25K: 21pts | $5-10K: 12pts</p>
          </div>

          <div className="space-y-3">
            <label className="block text-xl font-bold text-slate-200">📅 Account Age (days)</label>
            <input
              name="accountAgeDays"
              type="number"
              min="0"
              placeholder="90"
              value={formData.accountAgeDays}
              onChange={handleInputChange}
              className="w-full glass-card p-6 text-2xl font-mono text-right rounded-2xl border-2 border-blue-500/30 focus:border-blue-400 focus:ring-4 focus:ring-blue-400/30 bg-white/5 dark:bg-gray-800/50"
              required
            />
            <p className="text-blue-400 text-sm font-mono">14d-: 28pts | 14-60d: 18pts | 60-180d: 8pts</p>
          </div>

          <div className="space-y-3">
            <label className="block text-xl font-bold text-slate-200 flex items-center">🌍 Country Mismatch?</label>
            <label className="glass-card flex items-center p-6 rounded-2xl cursor-pointer hover:shadow-xl border-2 border-amber-500/30 hover:border-amber-400 transition-all w-full">
              <input
                name="countryMismatch"
                type="checkbox"
                checked={formData.countryMismatch}
                onChange={handleInputChange}
                className="w-7 h-7 text-amber-500 rounded-xl focus:ring-amber-400 sr-only"
              />
              <div className="ml-4 flex-1 relative flex items-center min-h-[44px]">
                <div className={`flex-shrink-0 w-7 h-7 border-2 rounded-xl flex items-center justify-center transition-all mr-4 ${
                  formData.countryMismatch 
                    ? 'bg-amber-500 border-amber-500 shadow-md shadow-amber-500/25' 
                    : 'border-slate-600/50 hover:border-slate-500/50'
                }`}>
                  {formData.countryMismatch && (
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <span className={`text-xl font-bold transition-colors ${
                  formData.countryMismatch 
                    ? 'text-amber-300' 
                    : 'text-slate-400 hover:text-slate-300'
                }`}>
                  {formData.countryMismatch ? 'Mismatch (+20pts)' : 'Match ✓'}
                </span>
              </div>
            </label>
          </div>

          <div className="space-y-3">
            <label className="block text-xl font-bold text-slate-200">⚡ Transactions/Hour</label>
            <input
              name="transactionsPerHour"
              type="number"
              min="0"
              placeholder="2"
              value={formData.transactionsPerHour}
              onChange={handleInputChange}
              className="w-full glass-card p-6 text-2xl font-mono text-right rounded-2xl border-2 border-purple-500/30 focus:border-purple-400 focus:ring-4 focus:ring-purple-400/30 bg-white/5 dark:bg-gray-800/50"
              required
            />
            <p className="text-purple-400 text-sm font-mono">8+: 24pts | 4-8: 14pts | 2-4: 6pts</p>
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-xl py-8 px-12 shadow-2xl hover:shadow-3xl rounded-3xl font-black flex items-center justify-center space-x-4 text-lg group"
            >
              {loading ? (
                <>
                  <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Computing Risk Score...</span>
                </>
              ) : (
                <>
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Analyze Transaction Risk</span>
                  <div className="w-2 h-10 bg-gradient-to-b from-white/50 to-transparent rounded-full animate-pulse ml-2" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {result && (
        <div className="glass-card p-10 rounded-3xl shadow-3xl max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <div className={`inline-flex items-center px-8 py-6 rounded-3xl text-4xl font-black shadow-2xl mb-8 ${
              result.status === 'SUCCESS' ? 'bg-emerald-500/20 border-4 border-emerald-500/50 text-emerald-300' :
              result.status === 'OTP_REQUIRED' ? 'bg-amber-500/20 border-4 border-amber-500/50 text-amber-300' :
              'bg-red-500/20 border-4 border-red-500/50 text-red-300'
            }`}>
              <span className="mr-4 text-3xl">
                {result.status === 'SUCCESS' ? '✅' : result.status === 'OTP_REQUIRED' ? '⚠️' : '🚫'}
              </span>
              <span>{result.riskScore} pts ({result.riskLevel})</span>
            </div>
            <p className="text-xl font-bold text-slate-200 mb-4">{result.reason}</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            <div>
              <h4 className="text-2xl font-bold text-slate-200 mb-6 text-center lg:text-left">Risk Breakdown</h4>
              <div className="h-80 bg-gray-900/50 rounded-2xl p-6 backdrop-blur-sm">
                {chartData && <Bar data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />}
              </div>
            </div>
            <div className="space-y-4">
              {[
                { key: 'amountRisk', label: 'Amount Risk', color: 'emerald' },
                { key: 'ageRisk', label: 'Account Age', color: 'blue' },
                { key: 'countryRisk', label: 'Country Match', color: 'amber' },
                { key: 'velocityRisk', label: 'Velocity Check', color: 'purple' }
              ].map(({ key, label, color }) => (
                <div key={key} className="bg-gray-900/50 p-6 rounded-2xl border border-gray-700/50">
                  <h5 className="font-bold text-slate-200 mb-3">{label}</h5>
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-10 bg-${color}-400 rounded`}></div>
                    <span className="font-mono text-lg">{result.breakdown[key] || 0} pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => window.print()} className="px-6 py-3 bg-blue-500/90 hover:bg-blue-600 text-white rounded-xl flex-1">
              📄 Print Report
            </button>
            <button onClick={() => setResult(null)} className="px-6 py-3 bg-slate-500/90 hover:bg-slate-600 text-white rounded-xl flex-1">
              🔄 New Assessment
            </button>
          </div>
        </div>
      )}

      {showOTPModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="glass-card p-8 rounded-2xl shadow-2xl max-w-md w-full">
            <h3 className="text-2xl font-bold text-center mb-6 text-yellow-800 dark:text-amber-300">
              🔐 Additional Verification Required
            </h3>
            <p className="text-center text-slate-600 dark:text-slate-400 mb-8">{result?.reason}</p>
            <form onSubmit={handleOTPSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Enter 6-digit OTP sent to your phone
                </label>
                <input
                  type="text"
                  maxLength="6"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full p-4 text-2xl text-center font-mono border-2 border-yellow-300 dark:border-amber-500 rounded-xl focus:border-yellow-500 dark:focus:border-amber-400 focus:ring-4 focus:ring-yellow-200 dark:focus:ring-amber-400 bg-white dark:bg-gray-900"
                  placeholder="123456"
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOTPModal(false)}
                  className="flex-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 py-3 px-6 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white py-3 px-6 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  Verify OTP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiskChecker;
