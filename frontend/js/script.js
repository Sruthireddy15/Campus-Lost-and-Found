/* ==========================================================
   script.js | index.html (home page)
   Requires api.js to be loaded first.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {

  'use strict';

  const $ = (s) => document.querySelector(s);

  const grid = $('#itemsGrid');
  const resultsMessage = $('#resultsMessage');

  if (!window.API) {
    if (resultsMessage) {
      resultsMessage.textContent =
        'Add api.js before script.js in index.html.';
    }
    return;
  }

  if (!grid) {
    console.error('Items grid not found!');
    return;
  }

  const {
    esc,
    fmtDate,
    CATEGORIES,
    CATEGORY_ICONS,
    LOCATIONS
  } = API;

  API.initNav();

  /* ----- Recent items board ----- */

  const input = $('#searchInput');
  const searchButton = $('#searchButton');
  const filterRow = $('#filterRow');

  let filter = 'all';

  /* ----- Create item card ----- */

  function cardHTML(item) {

    const media = item.image
      ? `<img src="${esc(item.image)}" alt="${esc(item.name)}" loading="lazy">`
      : `<span aria-hidden="true">${CATEGORY_ICONS[item.category] || '📦'}</span>`;

    const claim = item.type === 'found'
      ? `
        <div style="margin-top:14px">
          <button
            type="button"
            class="action-btn approve"
            data-claim="${esc(item.id)}">
            Claim this item
          </button>
        </div>
      `
      : '';

    const desc = item.description.length > 90
      ? item.description.slice(0, 90).trimEnd() + '…'
      : item.description;

    return `
      <article class="item-card">

        <div class="item-image">
          ${media}
        </div>

        <div class="item-body">

          <span class="item-status ${item.type}">
            ${item.type}
          </span>

          <h3>${esc(item.name)}</h3>

          <p>${esc(desc)}</p>

          <div class="item-meta">
            <span>${esc(LOCATIONS[item.location] || item.location)}</span>
            <span>${esc(CATEGORIES[item.category] || item.category)}</span>
            <span>${esc(fmtDate(item.date))}</span>
          </div>

          ${claim}

        </div>

      </article>
    `;
  }

  /* ----- Render items ----- */

  function render() {

    const q = input ? input.value.trim().toLowerCase() : '';

    const filtering = q !== '' || filter !== 'all';

    let items = API.getItems().filter(
      (i) => i.status === 'active'
    );

    if (filter !== 'all') {
      items = items.filter((i) => i.type === filter);
    }

    if (q) {

      items = items.filter((i) =>
        [
          i.name,
          i.description,
          i.type,
          CATEGORIES[i.category],
          LOCATIONS[i.location]
        ]
          .join(' ')
          .toLowerCase()
          .includes(q)
      );

    }

    const total = items.length;

    if (!filtering) {
      items = items.slice(0, 6);
    }

    grid.innerHTML = items.map(cardHTML).join('');

    if (total === 0) {

      API.setMessage(
        resultsMessage,
        filtering
          ? 'No items match your search. Try different words.'
          : 'No items have been reported yet.'
      );

    } else {

      API.setMessage(
        resultsMessage,
        filtering
          ? `Showing ${total} matching item${total === 1 ? '' : 's'}.`
          : `Showing the ${items.length} most recent report${items.length === 1 ? '' : 's'}.`
      );

    }

  }

  /* ----- Search ----- */

  searchButton?.addEventListener('click', render);

  input?.addEventListener('input', render);

  input?.addEventListener('keydown', (e) => {

    if (e.key === 'Enter') {
      e.preventDefault();
      render();
    }

  });

  /* ----- Filters ----- */

  filterRow?.addEventListener('click', (e) => {

    const btn = e.target.closest('.filter-btn');

    if (!btn) return;

    filter = btn.dataset.filter;

    filterRow.querySelectorAll('.filter-btn').forEach((b) => {

      const on = b === btn;

      b.classList.toggle('selected', on);

      b.setAttribute('aria-pressed', String(on));

    });

    render();

  });

  /* ==========================================================
     CLAIM BUTTON
  ========================================================== */

  grid.addEventListener('click', async (e) => {

    const btn = e.target.closest('[data-claim]');

    if (!btn) return;

    console.log("CLAIM BUTTON CLICKED");
    console.log("ITEM ID:", btn.dataset.claim);
    console.log("LOGGED IN USER:", API.currentUser());

    if (!API.currentUser()) {

      API.setMessage(
        resultsMessage,
        'Please log in to claim an item. Taking you to the login page…',
        'error'
      );

      setTimeout(() => {
        location.href = 'auth.html?next=index.html';
      }, 1200);

      return;
    }

    const claimMessage = await API.askText(
      'Claim this item',
      'Describe how you can prove it is yours (colour, marks, contents).',
      'Submit claim'
    );

    if (claimMessage === null) return;

    if (!claimMessage.trim()) {

      API.setMessage(
        resultsMessage,
        'Please enter your ownership details.',
        'error'
      );

      return;
    }

    try {

      await API.addClaim(
        btn.dataset.claim,
        claimMessage.trim()
      );

      API.setMessage(
        resultsMessage,
        'Claim submitted. Track it on your dashboard.',
        'success'
      );

    } catch (err) {

      console.error('CLAIM ERROR:', err);

      API.setMessage(
        resultsMessage,
        err.message,
        'error'
      );

    }

  });

  /* ==========================================================
     INITIALIZE ITEMS
     Fetch items first, then render them.
  ========================================================== */

  async function initializeItems() {

    try {

      console.log('Loading items from database...');

      await API.loadItems();

      console.log('Items loaded:', API.getItems());

      render();

    } catch (error) {

      console.error('Unable to load items:', error);

      API.setMessage(
        resultsMessage,
        'Unable to load items. Please check your backend server.',
        'error'
      );

    }

  }

  initializeItems();

  /* ----- Quick preview form ----- */

  const form = $('#itemForm');
  const formMessage = $('#formMessage');

  form?.addEventListener('submit', (e) => {

    e.preventDefault();

    const type = $('#itemType').value;
    const name = $('#itemName').value.trim();
    const place = $('#itemLocation').value.trim();

    if (!name || !place) {

      API.setMessage(
        formMessage,
        'Please fill in the item name and location.',
        'error'
      );

      return;
    }

    API.setMessage(
      formMessage,
      `Preview: you ${type === 'lost' ? 'lost' : 'found'} "${name}" at ${place}. ` +
      (API.currentUser()
        ? 'Open the Report page to submit it.'
        : 'Log in, then open the Report page to submit it.'),
      'success'
    );

  });

  /* ----- Highlight current section in navigation ----- */

  const links = [
    ...document.querySelectorAll('.nav-links a[href^="#"]')
  ];

  const byId = new Map(
    links.map((a) => [
      a.getAttribute('href').slice(1),
      a
    ])
  );

  if ('IntersectionObserver' in window) {

    const io = new IntersectionObserver((entries) => {

      entries.forEach((en) => {

        if (!en.isIntersecting) return;

        links.forEach((a) => a.classList.remove('active'));

        byId.get(en.target.id)?.classList.add('active');

      });

    }, {
      rootMargin: '-45% 0px -50% 0px'
    });

    byId.forEach((_, id) => {

      const section = document.getElementById(id);

      if (section) io.observe(section);

    });

  }

  /* ----- Other pages link to recent items ----- */

  if (location.hash === '#recent-items') {
    $('#items')?.scrollIntoView();
  }

});