/**
 * LEI DESIGN WORKS — THEME.JS
 * Cart API, add-to-cart, cart drawer rendering.
 * Vanilla JS — geen externe dependencies.
 */

(function () {
  'use strict';

  window.LDW = window.LDW || {};

  const FREE_SHIPPING_THRESHOLD = 7500; // €75.00 in cents

  /* ================================================================
     MONEY FORMATTING
     ================================================================ */
  function formatMoney(cents) {
    return '€' + (cents / 100).toFixed(2).replace('.', ',');
  }

  LDW.formatMoney = formatMoney;

  /* ================================================================
     CART API
     ================================================================ */
  const CartAPI = {
    async get() {
      const res = await fetch('/cart.js');
      return res.json();
    },

    async add(variantId, quantity = 1, properties = {}) {
      const res = await fetch('/cart/add.js', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ id: variantId, quantity, properties }),
      });
      if (!res.ok) throw new Error('Kon product niet toevoegen');
      return res.json();
    },

    async change(key, quantity) {
      const res = await fetch('/cart/change.js', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ id: key, quantity }),
      });
      return res.json();
    },

    async remove(key) {
      return this.change(key, 0);
    },
  };

  LDW.CartAPI = CartAPI;

  /* ================================================================
     CART DRAWER
     ================================================================ */
  const CartDrawer = {
    drawer:  null,
    overlay: null,

    init() {
      this.drawer  = document.getElementById('cart-drawer');
      this.overlay = document.getElementById('cart-overlay');

      if (!this.drawer) return;

      // Close button
      const closeBtn = this.drawer.querySelector('.cart-drawer__close');
      closeBtn?.addEventListener('click', () => this.close());

      // Overlay click
      this.overlay?.addEventListener('click', () => this.close());

      // Escape key
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.close(); });

      // Open buttons
      document.querySelectorAll('[data-open-cart]').forEach((btn) =>
        btn.addEventListener('click', () => this.open())
      );

      // Initial fetch
      this.refresh();
    },

    open() {
      this.drawer?.classList.add('is-open');
      this.overlay?.classList.add('is-visible');
      document.body.style.overflow = 'hidden';
    },

    close() {
      this.drawer?.classList.remove('is-open');
      this.overlay?.classList.remove('is-visible');
      document.body.style.overflow = '';
    },

    async refresh() {
      const cart = await CartAPI.get();
      this.render(cart);
    },

    render(cart) {
      this._updateCount(cart.item_count);
      this._updateSubtotal(cart.total_price);
      this._updateShippingBar(cart.total_price);
      this._renderItems(cart.items);
    },

    _updateCount(count) {
      const el = document.querySelector('.header__cart-count');
      if (!el) return;
      el.textContent = count;
      el.setAttribute('data-count', count);

      // Bump animation
      const btn = document.querySelector('.header__cart-btn');
      if (btn) {
        btn.classList.add('cart-bump');
        setTimeout(() => btn.classList.remove('cart-bump'), 400);
      }
    },

    _updateSubtotal(cents) {
      const el = document.querySelector('.cart-drawer__subtotal-price');
      if (el) el.textContent = formatMoney(cents);
    },

    _updateShippingBar(cents) {
      const fill    = document.querySelector('.cart-shipping-bar__fill');
      const textEl  = document.querySelector('.cart-shipping-bar__text');
      if (!fill) return;

      const pct       = Math.min((cents / FREE_SHIPPING_THRESHOLD) * 100, 100);
      fill.style.width = pct + '%';

      if (textEl) {
        const remaining = FREE_SHIPPING_THRESHOLD - cents;
        if (remaining <= 0) {
          textEl.innerHTML = '<em>Gratis verzending</em> van toepassing!';
        } else {
          textEl.innerHTML = `Nog <em>${formatMoney(remaining)}</em> voor gratis verzending`;
        }
      }
    },

    _renderItems(items) {
      const body = this.drawer?.querySelector('.cart-drawer__body');
      if (!body) return;

      if (!items || items.length === 0) {
        body.innerHTML = `
          <div class="cart-drawer__empty">
            <svg class="cart-drawer__empty-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            <p>Je winkelwagen is nog leeg.</p>
            <a href="/collections/all" class="btn btn--outline btn--sm" onclick="LDW.CartDrawer.close()">Bekijk collectie</a>
          </div>`;
        return;
      }

      const html = items.map((item) => `
        <div class="cart-item" data-key="${item.key}">
          <div class="cart-item__image">
            ${item.featured_image?.url
              ? `<img src="${item.featured_image.url}&width=160" alt="${item.product_title}" loading="lazy">`
              : '<div class="placeholder-img" style="height:100%"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>'
            }
          </div>
          <div class="cart-item__info">
            <p class="cart-item__title">${item.product_title}</p>
            ${item.variant_title && item.variant_title !== 'Default Title'
              ? `<p class="cart-item__variant">${item.variant_title}</p>`
              : ''
            }
            ${item.properties && Object.keys(item.properties).length
              ? Object.entries(item.properties).map(([k, v]) =>
                  v ? `<p class="cart-item__variant">${k}: ${v}</p>` : ''
                ).join('')
              : ''
            }
            <div class="cart-item__qty">
              <button class="cart-item__qty-btn" data-action="dec" data-key="${item.key}" aria-label="Minder">−</button>
              <span class="cart-item__qty-val">${item.quantity}</span>
              <button class="cart-item__qty-btn" data-action="inc" data-key="${item.key}" aria-label="Meer">+</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.5rem">
            <p class="cart-item__price">${formatMoney(item.final_line_price)}</p>
            <button class="cart-item__remove" data-key="${item.key}" aria-label="Verwijder item">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>`).join('');

      body.innerHTML = `<div class="cart-items">${html}</div>`;

      // Bind qty buttons
      body.querySelectorAll('.cart-item__qty-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const key    = btn.dataset.key;
          const action = btn.dataset.action;
          const qtyEl  = btn.closest('.cart-item__qty').querySelector('.cart-item__qty-val');
          const qty    = parseInt(qtyEl?.textContent || '1');
          const newQty = action === 'inc' ? qty + 1 : Math.max(0, qty - 1);
          btn.disabled = true;
          const cart = await CartAPI.change(key, newQty);
          this.render(cart);
        });
      });

      // Bind remove
      body.querySelectorAll('.cart-item__remove').forEach((btn) => {
        btn.addEventListener('click', async () => {
          btn.disabled = true;
          const cart = await CartAPI.remove(btn.dataset.key);
          this.render(cart);
        });
      });
    },
  };

  LDW.CartDrawer = CartDrawer;

  /* ================================================================
     ADD TO CART FORMS
     ================================================================ */
  function initAddToCartForms() {
    document.querySelectorAll('[data-product-form]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const variantInput  = form.querySelector('[name="id"]');
        const qtyInput      = form.querySelector('[name="quantity"]');
        const engravingInput = document.getElementById('engraving-input');
        const submitBtn     = form.querySelector('[type="submit"]');

        if (!variantInput) return;

        const variantId  = variantInput.value;
        const quantity   = qtyInput ? parseInt(qtyInput.value) || 1 : 1;
        const properties = {};

        if (engravingInput?.value.trim()) {
          properties['Gravure'] = engravingInput.value.trim();
        }

        const originalText = submitBtn.textContent;
        submitBtn.disabled    = true;
        submitBtn.textContent = 'Toevoegen...';

        try {
          await CartAPI.add(variantId, quantity, properties);
          await CartDrawer.refresh();
          CartDrawer.open();
          submitBtn.textContent = 'Toegevoegd ✓';
          setTimeout(() => { submitBtn.textContent = originalText; }, 2000);
        } catch (err) {
          submitBtn.textContent = 'Fout, probeer opnieuw';
          console.error(err);
          setTimeout(() => { submitBtn.textContent = originalText; }, 3000);
        } finally {
          submitBtn.disabled = false;
        }
      });
    });
  }

  /* ================================================================
     INIT
     ================================================================ */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      CartDrawer.init();
      initAddToCartForms();
    });
  } else {
    CartDrawer.init();
    initAddToCartForms();
  }

})();
