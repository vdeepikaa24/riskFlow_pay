# Transaction Risk Engine - UI Overhaul Plan (Dark Fintech SaaS Theme)
Status: ✅ **Phase 1 Complete** (Tailwind + CSS). Progress: 2/9 steps.

## Current Status
- ✅ Backend complete: risk engine, Razorpay, MySQL, Socket.IO realtime  
- ✅ Light UI functional (form→risk→pay→dashboard live)
- ✅ **Global Styles**: darkMode, fintech palette, glass cards, status badges
- 🔄 **Next**: Home.jsx → Dark hero + glass cards (Step 3)

## Progress Tracker
### Phase 1: Tailwind & Global Styles ✅ (Steps 1-2)
- ✅ Step 1: `frontend/tailwind.config.js` → darkMode:'class' + fintech colors (gray-950, emerald)
- ✅ Step 2: `frontend/src/index.css` → dark theme base (gray-950 gradient), glass-card class, status badges (emerald/amber/red)

### Phase 2: Core Pages UI Overhaul (Steps 3-6) ✅
- ✅ Step 3: `Home.jsx` → Dark hero gradient, glass feature cards, status stats
- ✅ Step 4: `RiskChecker.jsx` → Dark glass forms, dynamic badges, polished OTP modal  
- ✅ Step 5: `Dashboard.jsx` → SaaS metric cards (revenue focus), realtime dark table, color badges, empty state
- ✅ Step 6: `App.jsx` → Dark mode enabled by default, themed Toaster

### Phase 3: Polish & Test (Steps 7-9)
- [ ] Step 7: Loading skeletons + empty states
- [ ] Step 8: Mobile responsive + hover states
- [ ] Step 9: Full UI test → Complete

**Next Action**: Step 3 - Dark Home.jsx"


## Detailed Steps (Breakdown)

### Phase 1: Tailwind & Global Styles (Steps 1-2) ✅
- **Step 1**: Update `frontend/tailwind.config.js` → Add darkMode: 'class', fintech palette (dark:bg-gray-900/950)
- [ ] **Step 2**: Update `frontend/src/index.css` → Add dark class, base dark variables

### Phase 2: Core Pages UI Overhaul (Steps 3-6)
- [ ] **Step 3**: `Home.jsx` → Dark hero gradient (gray-900→950), glass cards, Get Started CTA
- [ ] **Step 4**: `RiskChecker.jsx` → Dark form cards (shadow-xl border-gray-700), result badges (green/yellow/red), OTP/SUCCESS/BLOCKED modals polished
- [ ] **Step 5**: `Dashboard.jsx` → SaaS metric cards (revenue green card), transaction table (dark rows, color badges), empty state, risk charts dark
- [ ] **Step 6**: `App.jsx` → Dark layout wrapper (navbar/sidebar if needed)

### Phase 3: Polish & Test (Steps 7-9)
- [ ] **Step 7**: Add loading skeletons, empty states (no transactions)
- [ ] **Step 8**: UI testing: mobile responsive, hover states, animations
- [ ] **Step 9**: Full flow test + screenshots/demo

## 🎯 Target UI Style
- **Dark theme**: bg-gray-900/950 text-white, accent: emerald/orange/red
- **Cards**: shadow-xl rounded-2xl border-gray-700 hover:border-emerald-500
- **Badges**: SUCCESS=emerald, OTP_REQUIRED=amber, BLOCKED=red
- **SaaS**: Metric cards, realtime indicators, fintech polish

**Progress Tracker**: Update after each step completed.

**Next**: Execute Step 1 → tailwind.config.js"

