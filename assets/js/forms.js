import { isValidEmail, validateRegistration } from './utils.js';
import { saveToStorage, loadFromStorage } from './storage.js';
import { showMessage } from './ui.js';

// ამოწმებს მეილს, აჩვენებს მადლობას ან შეცდომას
export function initNewsletter() {
  const box = document.querySelector('.newsletter-form');
  if (!box) return;

  const input = box.querySelector('input[type="email"]');
  const button = box.querySelector('.subscribe');

  button.addEventListener('click', () => {
    const email = input.value.trim();

    if (!isValidEmail(email)) {
      showMessage(box, 'Please enter a valid email address.', true);
      return;
    }

    showMessage(box, `Thank you! We will send our offers to ${email}.`);
    input.value = '';
  });
}

// ინახავს ეწრილის დრაფს, ამოწმებს ველებს და აგზავნის
export function initContactForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  const { name, email, message } = form.elements;

  message.value = sessionStorage.getItem('contactDraft') ?? '';

  message.addEventListener('input', () => {
    sessionStorage.setItem('contactDraft', message.value);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (name.value.trim() === '' || !isValidEmail(email.value) || message.value.trim() === '') {
      showMessage(form, 'Please fill in all fields with a valid email.', true);
      return;
    }

    showMessage(form, `Thank you, ${name.value}! We will reply soon.`);
    form.reset();
    sessionStorage.removeItem('contactDraft');
  });
}

// ამოწმებს ველებს, ინახავს მომხმარებელს და ესალმება
export function initRegistration() {
  const form = document.querySelector('.registration-form');
  if (!form) return;

  const title = document.querySelector('.account-left h1');
  const { name, email, password } = form.elements;

  const savedUser = loadFromStorage('user');
  if (savedUser) {
    title.textContent = `Welcome Back, ${savedUser.name}!`;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const errors = validateRegistration(name.value, email.value, password.value);

    if (errors.length > 0) {
      showMessage(form, errors.join(' '), true);
      return;
    }

    saveToStorage('user', { name: name.value.trim(), email: email.value.trim() });

    title.textContent = `Welcome, ${name.value.trim()}!`;
    showMessage(form, 'Account created! Use code WELCOME20 for 20% off.');
    form.reset();
  });
}
