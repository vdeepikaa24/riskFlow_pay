// Velocity Factor Component
export class VelocityFactor {
  constructor(container) {
    this.container = container;
    this.render();
  }

  render() {
    this.container.innerHTML = `
      <div class="p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-2xl border-2 border-purple-200">
        <label class="block text-lg font-semibold text-purple-800 mb-3">⚡ Transaction Velocity</label>
        <div class="text-sm text-purple-700 mb-3">
          Live from DB/Cache (tx/hour)
        </div>
        <div id="velocityDisplay" class="text-2xl font-bold text-purple-600 bg-white p-4 rounded-xl border-2 border-purple-300">
          Loading...
        </div>
      </div>
    `;
  }
}
