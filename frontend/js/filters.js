/** Category chips that filter which markers are on the map. */

const Filters = (() => {

  let onChange = () => {};

  function init(categories, changeHandler) {
    onChange = changeHandler;
    const container = document.getElementById('categoryChips');

    const chips = [{ name: 'All', colour: '#12362C' }].concat(categories);

    container.innerHTML = chips.map(category => `
      <button class="chip" data-category="${UI.escapeHtml(category.name)}"
              aria-pressed="${category.name === 'All'}">
        <span class="chip-swatch" style="background:${category.colour || CONFIG.fallbackColour}"></span>
        ${UI.escapeHtml(category.name)}
      </button>
    `).join('');

    container.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => select(chip.dataset.category));
    });
  }

  function select(categoryName) {
    State.activeCategory = categoryName;

    document.querySelectorAll('#categoryChips .chip').forEach(chip => {
      chip.setAttribute('aria-pressed', String(chip.dataset.category === categoryName));
    });

    onChange(categoryName);
  }

  /** Facilities that pass the current category filter. */
  function apply(facilities) {
    if (State.activeCategory === 'All') return facilities;
    return facilities.filter(facility => facility.category === State.activeCategory);
  }

  return { init, select, apply };
})();
