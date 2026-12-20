(() => {
  const state = { data: null, filter: 'All', query: '', sort: 'newest' };

  function withReferral(url, code) {
    if (!code || !url || !url.startsWith('https://apify.com/')) return url;
    const parsed = new URL(url);
    parsed.searchParams.set('fpr', code);
    return parsed.href;
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  function renderFilters(categories) {
    const el = document.getElementById('filters');
    const items = ['All', 'Apify', 'Shopify', ...categories];
    el.innerHTML = items.map((label) => (
      `<button type="button" class="pill${state.filter === label ? ' active' : ''}" data-filter="${escapeHtml(label)}">${escapeHtml(label)}</button>`
    )).join('');
  }

  function renderGrid() {
    const { products, studio } = state.data;
    const q = state.query.trim().toLowerCase();
    let list = products.filter((item) => {
      if (state.filter === 'Apify' && item.platform !== 'apify') return false;
      if (state.filter === 'Shopify' && item.platform !== 'shopify') return false;
      if (!['All', 'Apify', 'Shopify'].includes(state.filter) && item.category !== state.filter) return false;
      if (!q) return true;
      const hay = [item.title, item.category, item.summary, item.pricing, ...(item.outputs || [])].join(' ').toLowerCase();
      return hay.includes(q);
    });

    if (state.sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    else if (state.sort === 'platform') list = [...list].sort((a, b) => a.platform.localeCompare(b.platform) || a.title.localeCompare(b.title));
    else list = [...list].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    const grid = document.getElementById('grid');
    const empty = document.getElementById('empty');
    if (!list.length) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');
    grid.innerHTML = list.map((item) => {
      const href = withReferral(item.url, studio.apifyReferralCode);
      const isApify = item.platform === 'apify';
      const cta = isApify ? 'Open on Apify Store' : 'View App Details';
      return `
        <article class="card">
          <div class="card-meta">
            <span class="badge ${isApify ? 'badge-apify' : 'badge-shopify'}">${escapeHtml(item.category)}</span>
            <span class="status">${escapeHtml(item.status)}</span>
          </div>
          <h3>${escapeHtml(item.title)}</h3>
          <p class="pricing">${escapeHtml(item.pricing)}</p>
          <p class="summary">${escapeHtml(item.summary)}</p>
          <div class="outputs">${(item.outputs || []).map((o) => `<span class="tag">${escapeHtml(o)}</span>`).join('')}</div>
          <a class="card-link" href="${escapeHtml(href)}" target="_blank" rel="noopener">
            <span>${cta}</span>
            <span>&rarr;</span>
          </a>
        </article>`;
    }).join('');
  }

  async function init() {
    document.getElementById('year').textContent = String(new Date().getFullYear());
    const response = await fetch('./catalog.json');
    state.data = await response.json();
    const { products, studio } = state.data;

    const apifyProfile = withReferral(studio.apifyProfileUrl, studio.apifyReferralCode);
    document.getElementById('nav-apify').href = apifyProfile;
    document.getElementById('hero-apify').href = apifyProfile;
    if (studio.apifyReferralCode) {
      document.getElementById('affiliate-note').textContent = 'Apify links include a referral code that supports our maintenance at no extra cost to you.';
    }

    const categories = [...new Set(products.map((p) => p.category))];
    document.getElementById('stat-total').textContent = String(products.length);
    document.getElementById('stat-apify').textContent = String(products.filter((p) => p.platform === 'apify').length);
    document.getElementById('stat-shopify').textContent = String(products.filter((p) => p.platform === 'shopify').length);
    document.getElementById('stat-categories').textContent = String(categories.length);

    renderFilters(categories);
    renderGrid();

    document.getElementById('filters').addEventListener('click', (event) => {
      const btn = event.target.closest('[data-filter]');
      if (!btn) return;
      state.filter = btn.dataset.filter;
      renderFilters(categories);
      renderGrid();
    });
    document.getElementById('search').addEventListener('input', (event) => {
      state.query = event.target.value;
      renderGrid();
    });
    document.getElementById('sort').addEventListener('change', (event) => {
      state.sort = event.target.value;
      renderGrid();
    });
  }

  init().catch((err) => {
    document.getElementById('grid').innerHTML = `<p class="empty">Failed to load catalog: ${escapeHtml(err.message)}</p>`;
  });
})();
