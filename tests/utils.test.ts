import {
  getFinalPrice,
  filterProducts,
  sortProducts,
  isValidEmail,
  validateRegistration,
  calcCartTotal,
  parseCart,
  changeQuantity,
  removeItem,
  SortOption,
  ProductData,
  Filters,
} from '../src/utils';

const products: ProductData[] = [
  {
    id: 1,
    name: "Levi's 501",
    price: 200,
    image: '',
    category: 'Jeans',
    gender: 'women',
    sizes: ['S', 'M'],
    salePercent: 0,
    popularity: 50,
    addedAt: '2026-01-10',
  },
  {
    id: 2,
    name: 'Logo Tee',
    price: 40,
    image: '',
    category: 'T-Shirts',
    gender: 'men',
    sizes: ['L'],
    salePercent: 0,
    popularity: 90,
    addedAt: '2026-03-05',
  },
  {
    id: 3,
    name: 'Wide Leg',
    price: 100,
    image: '',
    category: 'Jeans',
    gender: 'women',
    sizes: ['XS'],
    salePercent: 50,
    popularity: 70,
    addedAt: '2026-02-01',
  },
];

const noFilters: Filters = {
  genders: [],
  categories: [],
  sizes: [],
  onlyOffers: false,
  search: '',
};

// საბოლოო ფასის შემოწმება
describe('getFinalPrice', () => {
  // ფასდაკლების შემთხვევა
  test('calculates the price after a discount', () => {
    expect(getFinalPrice(200, 20)).toBe(160);
  });

  // ფასდაუკლებელის შემთხვევა
  test('returns the same price without a discount', () => {
    expect(getFinalPrice(200, 0)).toBe(200);
  });
});

// ფილტრის შემოწმება
describe('filterProducts', () => {
  // ფილტრების გარეშე
  test('without filters returns all products', () => {
    expect(filterProducts(products, noFilters)).toHaveLength(3);
  });

  // ფილტრი კატეგორიით
  test('filters by category', () => {
    const result = filterProducts(products, { ...noFilters, categories: ['Jeans'] });
    expect(result.map((p) => p.id)).toEqual([1, 3]);
  });

  // ფილტრი ზომით
  test('filters by size', () => {
    const result = filterProducts(products, { ...noFilters, sizes: ['M'] });
    expect(result.map((p) => p.id)).toEqual([1]);
  });

  // ფილტრი შეთავაზებებით
  test('shows only offers', () => {
    const result = filterProducts(products, { ...noFilters, onlyOffers: true });
    expect(result.map((p) => p.id)).toEqual([3]);
  });

  // case შემოწმება
  test('search ignores upper/lower case', () => {
    const result = filterProducts(products, { ...noFilters, search: 'TEE' });
    expect(result.map((p) => p.id)).toEqual([2]);
  });
});

// სორტირების შემოწმება
describe('sortProducts', () => {
  // ფასის მიხედვით (ფასდაკლების გათვალისწინებით)
  test('sorts by price from low to high (using the sale price)', () => {
    const result = sortProducts(products, SortOption.PriceLow);
    expect(result.map((p) => p.id)).toEqual([2, 3, 1]);
  });

  // უახლესი პროდუქტით
  test('sorts by newest first', () => {
    const result = sortProducts(products, SortOption.Newest);
    expect(result.map((p) => p.id)).toEqual([2, 3, 1]);
  });

  // ორიგინალი მასივი არ იცვლება
  test('does not change the original array', () => {
    sortProducts(products, SortOption.PriceHigh);
    expect(products.map((p) => p.id)).toEqual([1, 2, 3]);
  });
});

// მეილის შემოწმება
describe('isValidEmail', () => {
  // სწორი მეილი მიიღება
  test('accepts a valid email', () => {
    expect(isValidEmail('ani@gmail.com')).toBe(true);
  });

  // მეილი @-ის გარეშე არ მიიღება
  test('rejects an email without @', () => {
    expect(isValidEmail('ani.gmail.com')).toBe(false);
  });

  // მეილი @-ის შემდეგ .-ის გარეშე არ მიიღება
  test('rejects an email without a dot after @', () => {
    expect(isValidEmail('ani@gmail')).toBe(false);
  });
});

// ვალიდური რეგისტრაცია
describe('validateRegistration', () => {
  // არ აბრუნებს შეცდომას სწორ მონაცემებზე
  test('returns no errors for correct data', () => {
    expect(validateRegistration('Ani', 'ani@gmail.com', 'secret1')).toEqual([]);
  });

  // აბრუნებს 3 შეცდომას თუ ყველაფერი არასწორია
  test('returns 3 errors when everything is wrong', () => {
    expect(validateRegistration('A', 'bad', '123')).toHaveLength(3);
  });
});

// ჯამი ითვლება როგორც ფასი * რაოდენობა
describe('calcCartTotal', () => {
  test('adds up price × quantity', () => {
    const items = [
      { id: 1, name: 'A', price: 10, qty: 2 },
      { id: 2, name: 'B', price: 5.5, qty: 1 },
    ];
    expect(calcCartTotal(items)).toBe(25.5);
  });
});

// კალათის პარსირება
describe('parseCart', () => {
  // null-ის შემთხვევაში ბრუნდება ცარიელი მასივი
  test('returns an empty array for null', () => {
    expect(parseCart(null)).toEqual([]);
  });

  // გაფუჭებულ json-ზე ბრუნდება ცარიელი მასივი
  test('returns an empty array for broken JSON', () => {
    expect(parseCart('{not json')).toEqual([]);
  });

  // შენახული კალათა სწორად იკითხება
  test('reads a saved cart', () => {
    expect(parseCart('[{"id":1,"name":"A","price":10,"qty":1}]')).toHaveLength(1);
  });
});

// რაოდენობის ცვლილების შემოწმება
describe('changeQuantity', () => {
  const items = [
    { id: 1, name: 'A', price: 10, qty: 2 },
    { id: 2, name: 'B', price: 5, qty: 1 },
  ];

  // რაოდენობის გაზრდა
  test('increases the quantity', () => {
    expect(changeQuantity(items, 1, 1)[0].qty).toBe(3);
  });

  // პროდუქტის წაშლა როცა რაოდენობა = 0
  test('removes the item when the quantity becomes 0', () => {
    expect(changeQuantity(items, 2, -1).map((item) => item.id)).toEqual([1]);
  });

  // არ ცვლის ორიგინალ მასივს
  test('does not change the original array', () => {
    changeQuantity(items, 1, 1);
    expect(items[0].qty).toBe(2);
  });
});

// პროდუქტის წაშლა
describe('removeItem', () => {
  test('removes the item with the given id', () => {
    const items = [
      { id: 1, name: 'A', price: 10, qty: 2 },
      { id: 2, name: 'B', price: 5, qty: 1 },
    ];
    expect(removeItem(items, 1).map((item) => item.id)).toEqual([2]);
  });
});
