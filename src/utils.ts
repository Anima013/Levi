export type Gender = 'women' | 'men' | 'kids';
export type Size = 'XXS' | 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ProductData {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  gender: Gender;
  sizes: Size[];
  salePercent: number;
  popularity: number;
  addedAt: string;
}

export interface Filters {
  genders: string[];
  categories: string[];
  sizes: string[];
  onlyOffers: boolean;
  search: string;
}

export interface CartItem {
  id: number;
  name: string;
  price: number;
  qty: number;
}

export enum SortOption {
  Popular = 'popular',
  Newest = 'newest',
  PriceLow = 'price-low',
  PriceHigh = 'price-high',
}

export function getFinalPrice(price: number, salePercent: number): number {
  return Math.round(price * (100 - salePercent)) / 100;
}

export function filterProducts(products: ProductData[], filters: Filters): ProductData[] {
  const search = filters.search.trim().toLowerCase();

  return products.filter((product) => {
    if (filters.genders.length > 0 && !filters.genders.includes(product.gender)) {
      return false;
    }
    if (filters.categories.length > 0 && !filters.categories.includes(product.category)) {
      return false;
    }
    if (filters.sizes.length > 0) {
      const matchingSizes = product.sizes.filter((size) => filters.sizes.includes(size));
      if (matchingSizes.length === 0) {
        return false;
      }
    }
    if (filters.onlyOffers && product.salePercent === 0) {
      return false;
    }
    if (search !== '' && !product.name.toLowerCase().includes(search)) {
      return false;
    }
    return true;
  });
}

export function sortProducts<T extends ProductData>(products: T[], option: string): T[] {
  const copy = [...products];

  switch (option) {
    case SortOption.PriceLow:
      return copy.sort(
        (a, b) => getFinalPrice(a.price, a.salePercent) - getFinalPrice(b.price, b.salePercent)
      );
    case SortOption.PriceHigh:
      return copy.sort(
        (a, b) => getFinalPrice(b.price, b.salePercent) - getFinalPrice(a.price, a.salePercent)
      );
    case SortOption.Newest:
      return copy.sort((a, b) => (a.addedAt < b.addedAt ? 1 : -1));
    default:
      return copy.sort((a, b) => b.popularity - a.popularity);
  }
}

export function isValidEmail(email: string): boolean {
  const at = email.indexOf('@');
  const dot = email.lastIndexOf('.');
  return at > 0 && dot > at + 1 && dot < email.length - 1 && !email.includes(' ');
}

export function validateRegistration(name: string, email: string, password: string): string[] {
  const errors: string[] = [];
  if (name.trim().length < 3) {
    errors.push('Name must be at least 3 characters.');
  }
  if (!isValidEmail(email)) {
    errors.push('Please enter a valid email.');
  }
  if (password.length < 6) {
    errors.push('Password must be at least 6 characters.');
  }
  return errors;
}

export function calcCartTotal(items: CartItem[]): number {
  let total = 0;
  for (const item of items) {
    total += item.price * item.qty;
  }
  return Math.round(total * 100) / 100;
}

export function changeQuantity(items: CartItem[], id: number, change: number): CartItem[] {
  return items
    .map((item) => (item.id === id ? { ...item, qty: item.qty + change } : item))
    .filter((item) => item.qty > 0);
}

export function removeItem(items: CartItem[], id: number): CartItem[] {
  return items.filter((item) => item.id !== id);
}

export function parseCart(json: string | null): CartItem[] {
  if (json === null) {
    return [];
  }
  try {
    const data: unknown = JSON.parse(json);
    if (Array.isArray(data)) {
      return data as CartItem[];
    }
    return [];
  } catch {
    return [];
  }
}
