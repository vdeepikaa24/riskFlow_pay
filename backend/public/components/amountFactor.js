// Amount Factor Component
export class AmountFactor {
  constructor(container) {
    this.container = container;
    this.render();
  }

  render() {
    this.container.innerHTML = `
      <div class="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border-2 border-green-200">
        <label class="block text-lg font-semibold text-green-800 mb-3">💰 Amount Risk</label>
        <input type="number" id="amount" placeholder="Enter amount ($)" class="w-full p-4 text-xl border-2 border-green-300 rounded-xl focus:ring-4 focus:ring-green-200 focus:border-transparent transition-all">
        <div class="mt-2 text-sm text-green-700">
          < $5k: 5pts | $5-20k: 15pts | >$20k: 30pts
        </div>
      </div>
    `;
  }
}
