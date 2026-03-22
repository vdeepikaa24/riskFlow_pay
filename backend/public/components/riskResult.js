// Risk Result Component
export class RiskResult {
  constructor(container) {
    this.container = container;
  }

  show(result) {
    this.container.innerHTML = `
      <div class="p-6 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-3xl border-4 border-emerald-200 shadow-2xl">
        <h3 class="text-3xl font-bold text-gray-800 mb-6">Risk Assessment Result</h3>
        <div class="grid grid-cols-2 gap-6 mb-8 text-lg">
          <div><strong>Total Score:</strong> <span class="text-4xl font-black text-blue-600">${result.totalScore}</span></div>
          <div class="col-span-2">
            <strong>Status: </strong>
            <span class="px-6 py-3 rounded-full text-2xl font-bold text-white ${
              result.totalScore >= 75 ? 'bg-red-500 shadow-red-300 shadow-lg' : 'bg-emerald-500 shadow-emerald-300 shadow-lg'
            }">
              ${result.totalScore >= 75 ? 'BLOCKED' : 'ALLOWED'}
            </span>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          ${Object.entries(result.breakdown).map(([factor, score]) => `
            <div class="p-4 bg-white rounded-xl shadow-md border-l-4 border-blue-400">
              <div class="font-bold text-lg">${factor.replace(/([A-Z])/g, ' $1').toUpperCase()}</div>
              <div class="text-3xl font-black text-blue-600">${score}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  hide() {
    this.container.innerHTML = '';
  }
}
