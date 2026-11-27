// FridayFinder views: HTML for the deal list and the deal detail page.
// Every value from the deal data is escaped before it reaches the page.
// Store links open the store's own search for the exact product, so each
// link lands on the matching product at that store.

import { CHECKED_LABEL, deals } from './data.js';

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

export const money = (n) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, '')}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saving = (d) => d.was - d.price;

const VERDICT_LABEL = {
  'new-low': 'NEW LOW',
  strong: 'STRONG PRICE',
  routine: 'ROUTINE SALE',
};

export const verdictLabel = (v) => VERDICT_LABEL[v] ?? 'CHECKED';

// Where a store link goes: the store's own search for the exact product.
export function storeUrl(deal) {
  const q = encodeURIComponent(deal.query);
  switch (deal.store) {
    case 'Amazon':
      return `https://www.amazon.com/s?k=${q}`;
    case 'Best Buy':
      return `https://www.bestbuy.com/site/searchpage.jsp?st=${q}`;
    case 'Target':
      return `https://www.target.com/s?searchTerm=${q}`;
    case 'Walmart':
      return `https://www.walmart.com/search?q=${q}`;
    case 'Dell':
      return `https://www.dell.com/en-us/search/${q}`;
    default:
      return '#';
  }
}

function checkedLine(d) {
  return `Checked ${CHECKED_LABEL} &middot; Source: ${escapeHtml(d.source)}`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top">
    <span class="store">${escapeHtml(d.store)}</span>
    <span class="category">${escapeHtml(d.category)}</span>
    <span class="verdict verdict-${escapeHtml(d.verdict)}">${verdictLabel(d.verdict)}</span>
  </div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escapeHtml(d.title)}</a></h2>
  <p class="prices"><span class="sale">${money(d.price)}</span>
    <s class="was">${money(d.was)}</s>
    <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${money(saving(d))}</p>
  <p class="evidence">${escapeHtml(d.evidence)}</p>
  <p class="checked">${checkedLine(d)}</p>
  <p class="actions">
    <a class="buy" href="${storeUrl(d)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} &rarr;</a>
    <a class="details" href="#/deal/${encodeURIComponent(d.id)}">Details</a>
  </p>
</article>`;
}

export function dealRows(list) {
  if (list.length === 0) {
    return '<li class="empty">No deals match those filters. Clear the search or widen a filter.</li>';
  }
  return list.map((d) => `<li>${dealCard(d)}</li>`).join('');
}

export function statsBar(total, shown, newLows) {
  const avg = Math.round(deals.reduce((sum, d) => sum + percentOff(d), 0) / deals.length);
  const best = Math.max(...deals.map(percentOff));
  return `<section class="stats" aria-label="Sale summary">
  <div><strong>${total}</strong><span>deals checked</span></div>
  <div><strong>${newLows}</strong><span>new lows</span></div>
  <div><strong>${avg}%</strong><span>average cut</span></div>
  <div><strong>${best}%</strong><span>biggest cut</span></div>
  <div class="showing"><strong>${shown}</strong><span>showing now</span></div>
</section>`;
}

export function listPage(list, state) {
  const newLows = deals.filter((d) => d.verdict === 'new-low').length;
  return `<h1>Black Friday 2026 deal finder</h1>
<p class="lede">Thirty-eight real deals, checked by hand on ${CHECKED_LABEL}. Every card shows the sale price, the usual price, the discount, when it was checked and where it was read &mdash; plus an honest verdict on whether it is really a deal.</p>
${statsBar(deals.length, list.length, newLows)}
<section class="controls" aria-label="Search and filters">
  <label class="search-label">Search deals
    <input id="search" type="search" placeholder="Try &ldquo;AirPods&rdquo;, &ldquo;TV&rdquo; or &ldquo;mixer&rdquo;" value="${escapeHtml(state.q)}">
  </label>
  <label>Category
    <select id="category">
      <option value="">All categories</option>
      ${state.categories.map((c) => `<option value="${escapeHtml(c)}"${state.category === c ? ' selected' : ''}>${escapeHtml(c)}</option>`).join('')}
    </select>
  </label>
  <label>Store
    <select id="store">
      <option value="">All stores</option>
      ${state.stores.map((s) => `<option value="${escapeHtml(s)}"${state.store === s ? ' selected' : ''}>${escapeHtml(s)}</option>`).join('')}
    </select>
  </label>
  <label>Minimum discount
    <select id="mindiscount">
      <option value="0"${state.minDiscount === 0 ? ' selected' : ''}>Any discount</option>
      <option value="20"${state.minDiscount === 20 ? ' selected' : ''}>20% off or more</option>
      <option value="30"${state.minDiscount === 30 ? ' selected' : ''}>30% off or more</option>
      <option value="40"${state.minDiscount === 40 ? ' selected' : ''}>40% off or more</option>
      <option value="50"${state.minDiscount === 50 ? ' selected' : ''}>50% off or more</option>
    </select>
  </label>
  <label>Verdict
    <select id="verdict">
      <option value="">Any verdict</option>
      <option value="new-low"${state.verdict === 'new-low' ? ' selected' : ''}>New lows only</option>
      <option value="strong"${state.verdict === 'strong' ? ' selected' : ''}>Strong prices only</option>
      <option value="routine"${state.verdict === 'routine' ? ' selected' : ''}>Routine sales only</option>
    </select>
  </label>
  <label>Sort by
    <select id="sort">
      <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount first</option>
      <option value="saving"${state.sort === 'saving' ? ' selected' : ''}>Biggest saving first</option>
      <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price first</option>
      <option value="verdict"${state.sort === 'verdict' ? ' selected' : ''}>Best verdict first</option>
    </select>
  </label>
  <button type="button" id="clear-filters" class="clear">Clear filters</button>
</section>
<p class="count" id="count">Showing ${list.length} of ${deals.length} deals</p>
<ul class="grid" id="deal-grid">${dealRows(list)}</ul>`;
}

export function dealPage(d) {
  const others = d.group
    ? deals.filter((x) => x.group === d.group && x.id !== d.id)
    : [];
  const compare =
    others.length === 0
      ? ''
      : `<section class="compare"><h2>Same product, other stores</h2>
  <ul>${others
    .map(
      (o) => `<li><strong>${escapeHtml(o.store)}</strong> &mdash; ${money(o.price)} (usually ${money(o.was)}, ${percentOff(o)}% off)
      <a href="${storeUrl(o)}" target="_blank" rel="noopener">View at ${escapeHtml(o.store)} &rarr;</a></li>`,
    )
    .join('')}</ul>
  <p class="compare-note">The cheapest of the two is <strong>${money(Math.min(d.price, ...others.map((o) => o.price)))}</strong>.</p></section>`;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="store">${escapeHtml(d.store)}</span>
    <span class="category">${escapeHtml(d.category)}</span>
    <span class="verdict verdict-${escapeHtml(d.verdict)}">${verdictLabel(d.verdict)}</span>
  </div>
  <h1>${escapeHtml(d.title)}</h1>
  <p class="prices big"><span class="sale">${money(d.price)}</span>
    <s class="was">${money(d.was)}</s>
    <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${money(saving(d))} against the usual price of ${money(d.was)}.</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escapeHtml(d.store)}</dd>
    <dt>Category</dt><dd>${escapeHtml(d.category)}</dd>
    <dt>Sale price</dt><dd>${money(d.price)}</dd>
    <dt>Usual price</dt><dd>${money(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off (save ${money(saving(d))})</dd>
    <dt>Is it really a deal?</dt><dd><strong>${verdictLabel(d.verdict)}</strong> &mdash; ${escapeHtml(d.evidence)}</dd>
    <dt>Price checked</dt><dd>${CHECKED_LABEL}</dd>
    <dt>Where it was read</dt><dd>${escapeHtml(d.source)}</dd>
  </dl>
  <p class="actions">
    <a class="buy" href="${storeUrl(d)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} &rarr;</a>
  </p>
  <p class="note">Prices change fast on Black Friday. The link opens the store&rsquo;s own search for this exact product &mdash; check the live price there before you buy.</p>
</article>
${compare}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all ${deals.length} deals</a>.</p>`;
}
