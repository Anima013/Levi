// სორტირების ოფციები
export var SortOption;
(function (SortOption) {
    SortOption["Popular"] = "popular";
    SortOption["Newest"] = "newest";
    SortOption["PriceLow"] = "price-low";
    SortOption["PriceHigh"] = "price-high";
})(SortOption || (SortOption = {}));
// ფასი ფასდაკლების შემდეგ
export function getFinalPrice(price, salePercent) {
    return Math.round(price * (100 - salePercent)) / 100;
}
// პროდუქტების გაფილტვრა
export function filterProducts(products, filters) {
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
// პროდუქტების სორტირება
export function sortProducts(products, option) {
    const copy = [...products];
    switch (option) {
        case SortOption.PriceLow:
            return copy.sort((a, b) => getFinalPrice(a.price, a.salePercent) - getFinalPrice(b.price, b.salePercent));
        case SortOption.PriceHigh:
            return copy.sort((a, b) => getFinalPrice(b.price, b.salePercent) - getFinalPrice(a.price, a.salePercent));
        case SortOption.Newest:
            return copy.sort((a, b) => (a.addedAt < b.addedAt ? 1 : -1));
        default:
            return copy.sort((a, b) => b.popularity - a.popularity);
    }
}
// მეილის ვალიდურობის შემოწმება
export function isValidEmail(email) {
    const at = email.indexOf('@');
    const dot = email.lastIndexOf('.');
    return at > 0 && dot > at + 1 && dot < email.length - 1 && !email.includes(' ');
}
// სარეგისტრაციო ველების შემოწმება
export function validateRegistration(name, email, password) {
    const errors = [];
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
// კალათის ჯამის გამოთვლა
export function calcCartTotal(items) {
    let total = 0;
    for (const item of items) {
        total += item.price * item.qty;
    }
    return Math.round(total * 100) / 100;
}
// რაოდენობის შეცვლა
export function changeQuantity(items, id, change) {
    return items
        .map((item) => (item.id === id ? { ...item, qty: item.qty + change } : item))
        .filter((item) => item.qty > 0);
}
// პროდუქტის წაშლა
export function removeItem(items, id) {
    return items.filter((item) => item.id !== id);
}
// კალათის პარსირება
export function parseCart(json) {
    if (json === null) {
        return [];
    }
    try {
        const data = JSON.parse(json);
        if (Array.isArray(data)) {
            return data;
        }
        return [];
    }
    catch {
        return [];
    }
}
