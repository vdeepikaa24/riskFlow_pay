// Account Age Factor Component
export class AgeFactor {
  constructor(container) {
    this.container = container;
    this.render();
  }

  render() {
    this.container.innerHTML = `
      <div class="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border-2 border-blue-200">
        <label class="block text-lg font-semibold text-blue-800 mb-3">📅 Account Age</label>
        <input type="number" id="accountAgeDays" placeholder="Days since creation" class="w-full p-4 text-xl border-2 border-blue-300 rounded-xl focus:ring-4 focus:ring-blue-200 focus:border-transparent transition-all">
        <div class="mt-2 text-sm text-blue-700">
          <30d: 25pts | 30-180d: 10pts | >180d: 0pts
        </div>
      </div>
    `;
  }
}
