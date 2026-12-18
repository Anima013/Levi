import { parseCart, calcCartTotal, changeQuantity, removeItem } from './utils.js';

// Cart კლასი
export default class Cart {
  static STORAGE_KEY = 'levis-cart';

  #items = [];

  constructor() {
    this.onChange = null;
    this.reload();
  }

  get items() {
    return [...this.#items];
  }

  get count() {
    let count = 0;
    for (const item of this.#items) {
      count += item.qty;
    }
    return count;
  }

  get total() {
    return calcCartTotal(this.#items);
  }

  add(product) {
    const existing = this.#items.find((item) => item.id === product.id);

    if (existing) {
      existing.qty++;
    } else {
      this.#items.push({ id: product.id, name: product.name, price: product.finalPrice, qty: 1 });
    }
    this.#save();
  }

  increase(id) {
    this.#items = changeQuantity(this.#items, id, 1);
    this.#save();
  }

  decrease(id) {
    this.#items = changeQuantity(this.#items, id, -1);
    this.#save();
  }

  remove(id) {
    this.#items = removeItem(this.#items, id);
    this.#save();
  }

  clear() {
    this.#items = [];
    this.#save();
  }

  reload() {
    this.#items = parseCart(localStorage.getItem(Cart.STORAGE_KEY));
  }

  #save() {
    localStorage.setItem(Cart.STORAGE_KEY, JSON.stringify(this.#items));
    this.onChange?.();
  }
}

// ქმნის ბეჯს და გვერდზე პანელს. აკავშირებს ივენთებს
export function initCartUI(cart) {
  const cartLink = document.querySelector('.nav-icons a');
  if (!cartLink) return;

  const badge = document.createElement('span');
  badge.className = 'cart-count';
  cartLink.append(badge);

  const panel = document.createElement('div');
  panel.className = 'cart-panel';
  panel.hidden = true;
  document.body.append(panel);

  function renderPanel() {
    if (cart.count === 0) {
      panel.innerHTML = '<p>Your cart is empty.</p>';
      return;
    }

    const rows = cart.items
      .map(
        (item) => `
        <li class="cart-item">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-controls">
            <button data-action="decrease" data-id="${item.id}">−</button>
            <span>${item.qty}</span>
            <button data-action="increase" data-id="${item.id}">+</button>
            <span class="cart-item-price">$${item.price * item.qty}</span>
            <button data-action="remove" data-id="${item.id}">✕</button>
          </span>
        </li>`
      )
      .join('');

    panel.innerHTML = `
      <h3>Your Cart</h3>
      <ul>${rows}</ul>
      <p class="cart-total">Total: $${cart.total}</p>
      <button class="cart-clear">Clear Cart</button>
    `;
  }

  function update() {
    badge.textContent = cart.count;
    badge.hidden = cart.count === 0;
    renderPanel();
  }

  cartLink.addEventListener('click', (event) => {
    event.preventDefault();
    panel.hidden = !panel.hidden;
  });

  panel.addEventListener('click', (event) => {
    const button = event.target;

    if (button.matches('.cart-clear')) {
      cart.clear();
      return;
    }

    const id = Number(button.dataset.id);

    switch (button.dataset.action) {
      case 'increase':
        cart.increase(id);
        break;
      case 'decrease':
        cart.decrease(id);
        break;
      case 'remove':
        cart.remove(id);
        break;
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      panel.hidden = true;
    }
  });

  document.addEventListener(
    'click',
    (event) => {
      if (!panel.contains(event.target) && !cartLink.contains(event.target)) {
        panel.hidden = true;
      }
    },
    true
  );

  window.addEventListener('storage', (event) => {
    if (event.key === Cart.STORAGE_KEY) {
      cart.reload();
      update();
    }
  });

  cart.onChange = update;
  update();
}
