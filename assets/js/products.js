import { filterProducts, sortProducts, getFinalPrice } from './utils.js';

// პროდუქტის კლასი
export class Product {
  constructor(data) {
    Object.assign(this, data);
  }

  get finalPrice() {
    return this.price;
  }

  // ქმნის ბარათის <div>-ს
  createCard() {
    const card = document.createElement('div');
    card.className = 'prod-card';
    card.innerHTML = `
      <a href="#">
        <img src="${this.image}" alt="${this.name}">
        <p class="prod-name">${this.name}</p>
        <p class="prod-price">$${this.finalPrice}</p>
      </a>
      <button class="add-to-cart" data-id="${this.id}">Add to Cart</button>
    `;
    return card;
  }
}

// ფასდაკლებული პროდუქტის კლასი
export class SaleProduct extends Product {
  get finalPrice() {
    return getFinalPrice(this.price, this.salePercent);
  }

  createCard() {
    const card = super.createCard();
    const priceElement = card.querySelector('.prod-price');
    priceElement.innerHTML = `
      $${this.finalPrice}
      <s class="old-price">$${this.price}</s>
      <span class="sale-badge">-${this.salePercent}%</span>
    `;
    return card;
  }
}

// json-დან მიღებულ ობიექტს აქცევს კლასის ობიექტად
const toProduct = (data) => (data.salePercent > 0 ? new SaleProduct(data) : new Product(data));

// პროდუქტის ჩატვირთვა
export async function loadProducts() {
  const response = await fetch('assets/data/products.json');

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  const data = await response.json();
  return data.map(toProduct);
}

// პოულობს ელემენტებს, ტვირთავს პროდუქტებს და ივენთებს აკავშირებს
export async function initCatalog(cart) {
  const grid = document.querySelector('.products-grid');
  if (!grid) return;

  const countText = document.querySelector('.products-count');
  const sortSelect = document.querySelector('#sort-select');
  const applyButton = document.querySelector('.filter-button');
  const searchInput = document.querySelector('.search-bar input');
  const offersCheckbox = document.querySelector('#offers');
  const filters = document.querySelector('.filters');
  const mobileFilterButton = document.querySelector('.mobile-filter-button');

  let products = [];
  try {
    products = await loadProducts();
  } catch (error) {
    console.error(error);
    grid.textContent = 'Products could not be loaded. Please try again later.';
    return;
  }

  const savedSort = sessionStorage.getItem('sort');
  if (savedSort) {
    sortSelect.value = savedSort;
  }

  function getCheckedValues(name) {
    const checked = document.querySelectorAll(`input[name="${name}"]:checked`);
    return Array.from(checked).map((input) => input.value);
  }

  // ფილტრებისან ქმნის selected ობიექტს, ფილტრავს, ასორტირებს, grid-ს ასუფთავებს და სვამს ბარათებს
  function render() {
    const selected = {
      genders: getCheckedValues('gender'),
      categories: getCheckedValues('category'),
      sizes: getCheckedValues('size'),
      onlyOffers: offersCheckbox.checked,
      search: searchInput.value,
    };

    const visible = sortProducts(filterProducts(products, selected), sortSelect.value);

    grid.innerHTML = '';
    visible.forEach((product) => {
      grid.append(product.createCard());
    });

    countText.textContent = `Showing ${visible.length} of ${products.length} Products`;
  }

  applyButton.addEventListener('click', render);
  searchInput.addEventListener('input', render);

  sortSelect.addEventListener('change', () => {
    sessionStorage.setItem('sort', sortSelect.value);
    render();
  });

  mobileFilterButton.addEventListener('click', () => {
    filters.classList.toggle('show');
  });

  grid.addEventListener('click', (event) => {
    if (!event.target.matches('.add-to-cart')) return;

    const id = Number(event.target.dataset.id);
    const product = products.find((p) => p.id === id);
    cart.add(product);
    event.target.textContent = 'Added ✓';
  });

  render();
}
