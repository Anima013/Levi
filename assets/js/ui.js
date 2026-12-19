import { getCookie, setCookie } from './storage.js';

// პრომო ბანერი ყველა გვერდზე
export function initPromoBanner() {
  const banner = document.querySelector('.sign-up-promo');
  const closeButton = document.querySelector('.sign-up-promo .fa-xmark');
  if (!banner || !closeButton) return;

  if (getCookie('promoClosed') === 'yes') {
    banner.style.display = 'none';
    return;
  }

  closeButton.addEventListener('click', () => {
    banner.style.display = 'none';
    setCookie('promoClosed', 'yes', 60 * 60 * 24);
  });
}

// ჰედერი იმალება ქვემოთ სქროლისას და ჩნდება ზემოთ სქროლისას ყველა გვერდზე
export function initHeaderScroll() {
  const header = document.querySelector('header');
  if (!header) return;

  let lastScrollTop = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;

    if (currentScroll > lastScrollTop) {
      header.classList.add('header-hidden');
    } else {
      header.classList.remove('header-hidden');
    }

    lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
  });
}

// მობილურზე ბურგერ მენიუს გახსნა და დახურვა ყველა გვერდზე
export function initHamburger() {
  const hamburger = document.querySelector('.hamburger');
  const menu = document.querySelector('.menu');
  if (!hamburger || !menu) return;

  hamburger.addEventListener('click', () => {
    menu.classList.toggle('active');
  });
}

// შეტყობინება newsletter, contact, რეგისტრაცია
export function showMessage(element, text, isError = false) {
  let message = element.nextElementSibling;

  if (!message || !message.classList.contains('form-message')) {
    message = document.createElement('p');
    message.className = 'form-message';
    element.after(message);
  }

  message.textContent = text;

  if (isError) {
    message.classList.add('error');
  } else {
    message.classList.remove('error');
  }
}
