// Country Mismatch Factor Component
export class CountryFactor {
  constructor(container) {
    this.container = container;
    this.render();
  }

  render() {
    this.container.innerHTML = `
      <div class="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl border-2 border-orange-200">
        <label class="block text-lg font-semibold text-orange-800 mb-3">🌍 Country Mismatch</label>
        <label class="flex items-center p-4 bg-white rounded-xl border-2 border-orange-300 cursor-pointer hover:border-orange-400 transition-all">
          <input type="checkbox" id="countryMismatch" class="w-5 h-5 text-orange-600 rounded focus:ring-orange-500">
          <span class="ml-3 text-lg font-medium text-orange-800">Mismatch detected</span>
        </label>
        <div class="mt-2 text-sm text-orange-700">
          Checked: +20pts risk
        </div>
      </div>
    `;
  }
}
