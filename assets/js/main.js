import { initPromoBanner, initHeaderScroll, initHamburger } from './ui.js';
import Cart, { initCartUI } from './cart.js'; // default + named import
import { initCatalog } from './products.js';
import { initNewsletter, initContactForm, initRegistration } from './forms.js';

initPromoBanner();
initHeaderScroll();
initHamburger();

const cart = new Cart();
initCartUI(cart);
initCatalog(cart);

initNewsletter();
initContactForm();
initRegistration();
