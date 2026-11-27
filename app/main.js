// FridayFinder controller: hash routing, live search, filters and sorting.
// Routes:  #/            the deal list, with search and filters
//          #/deal/<id>  one deal, with a cross-store comparison when the
//                        same product is listed at more than one store.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, STORES, deals } from './data.js';
import { dealPage, dealRows, listPage, missingPage, percentOff, saving } from './views.js';

const app = document.getElementById('app');

const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2 };

const state = {
  q: '',
  category: '',
  store: '',
  minDiscount: 0,
  verdict: '',
  sort: 'discount',
  categories: CATEGORIES,
  stores: STORES,
};

// A filtered view can be shared as a link: ?q=tv&category=TVs&store=Amazon
// &min=40&verdict=new-low&sort=saving. Only values the site itself knows
// are accepted; anything else is ignored.
const shared = new URLSearchParams(location.search);
if (shared.get('q')) state.q = shared.get('q');
if (CATEGORIES.includes(shared.get('category'))) state.category = shared.get('category');
if (STORES.includes(shared.get('store'))) state.store = shared.get('store');
if (['20', '30', '40', '50'].includes(shared.get('min'))) state.minDiscount = Number(shared.get('min'));
if (['new-low', 'strong', 'routine'].includes(shared.get('verdict'))) state.verdict = shared.get('verdict');
if (['discount', 'saving', 'price', 'verdict'].includes(shared.get('sort'))) state.sort = shared.get('sort');

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== '' && d.category !== state.category) return false;
    if (state.store !== '' && d.store !== state.store) return false;
    if (percentOff(d) < state.minDiscount) return false;
    if (state.verdict !== '' && d.verdict !== state.verdict) return false;
    return true;
  });
  const byDiscount = (a, b) => percentOff(b) - percentOff(a) || saving(b) - saving(a);
  const bySaving = (a, b) => saving(b) - saving(a) || percentOff(b) - percentOff(a);
  const byPrice = (a, b) => a.price - b.price || percentOff(b) - percentOff(a);
  const byVerdict = (a, b) =>
    VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || percentOff(b) - percentOff(a);
  const sorters = { discount: byDiscount, saving: bySaving, price: byPrice, verdict: byVerdict };
  shown = [...shown].sort(sorters[state.sort] ?? byDiscount);
  return shown;
}

function renderList() {
  const shown = applyFilters();
  document.title = 'FridayFinder \u2014 Black Friday 2026 deal finder';
  app.innerHTML = listPage(shown, state);
  const grid = app.querySelector('#deal-grid');
  const count = app.querySelector('#count');

  const refresh = () => {
    const next = applyFilters();
    grid.innerHTML = dealRows(next);
    count.textContent = `Showing ${next.length} of ${deals.length} deals`;
  };

  const search = app.querySelector('#search');
  search.addEventListener('input', () => {
    state.q = search.value;
    refresh();
  });
  const bind = (id, key, parse) => {
    const el = app.querySelector(id);
    el.addEventListener('change', () => {
      state[key] = parse ? parse(el.value) : el.value;
      refresh();
    });
  };
  bind('#category', 'category');
  bind('#store', 'store');
  bind('#mindiscount', 'minDiscount', (v) => Number(v));
  bind('#verdict', 'verdict');
  bind('#sort', 'sort');
  app.querySelector('#clear-filters').addEventListener('click', () => {
    state.q = '';
    state.category = '';
    state.store = '';
    state.minDiscount = 0;
    state.verdict = '';
    state.sort = 'discount';
    renderList();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | FridayFinder`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
