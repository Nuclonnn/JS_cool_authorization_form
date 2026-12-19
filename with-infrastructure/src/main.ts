import './form.css';
import {
  DEMO_EMAIL,
  clearSession,
  isDemoAccount,
  readSession,
  saveSession,
  validateCredentials,
} from './auth';
import { initGarland, initSnow } from './winter';

function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Элемент ${selector} не найден на странице.`);
  }
  return element;
}

const form = getElement<HTMLFormElement>('#login-form');
const title = getElement<HTMLHeadingElement>('#login-title');
const emailInput = getElement<HTMLInputElement>('#email');
const passwordInput = getElement<HTMLInputElement>('#password');
const rememberCheckbox = getElement<HTMLInputElement>('#remember-device');
const messageBox = getElement<HTMLParagraphElement>('#login-message');
const accountPanel = getElement<HTMLElement>('#account-panel');
const accountMessage = getElement<HTMLParagraphElement>('#account-message');
const accountEmail = getElement<HTMLElement>('#account-email');
const sessionWarning = getElement<HTMLParagraphElement>('#session-warning');
const signOutButton = getElement<HTMLButtonElement>('#sign-out');
const contrastToggle = getElement<HTMLButtonElement>('#contrast-toggle');
const footer = getElement<HTMLElement>('.page-footer');
const footerLinks = document.querySelectorAll<HTMLButtonElement>('.footer-link');
const fxLayer = getElement<HTMLDivElement>('#fx-layer');

const defaultTitle = title.textContent ?? 'Вход в аккаунт';

const clearError = (): void => {
  const invalidField = form.querySelector<HTMLInputElement>('[aria-invalid="true"]');
  if (invalidField) {
    invalidField.removeAttribute('aria-invalid');
    invalidField.removeAttribute('aria-describedby');
    invalidField.classList.remove('is-shaking');
  }
  messageBox.textContent = '';
};

function showFieldError(field: HTMLInputElement, text: string): void {
  messageBox.textContent = text;
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', messageBox.id);
  field.classList.remove('is-shaking');
  void field.offsetWidth;
  field.classList.add('is-shaking');
  field.focus();
}

function showAccount(email: string): void {
  title.textContent = 'Аккаунт';
  emailInput.value = email;
  passwordInput.value = '';
  accountEmail.textContent = email;
  form.hidden = true;
  footer.hidden = true;
  accountPanel.hidden = false;
}

function burstShards(originX: number, originY: number, count = 16): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  for (let i = 0; i < count; i += 1) {
    const shard = document.createElement('span');
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const distance = 60 + Math.random() * 120;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const rot = Math.round((Math.random() - 0.5) * 320);

    shard.className = i % 3 === 0 ? 'shard is-accent' : 'shard';
    shard.style.left = `${originX}px`;
    shard.style.top = `${originY}px`;
    shard.style.setProperty('--dx', `${dx}px`);
    shard.style.setProperty('--dy', `${dy}px`);
    shard.style.setProperty('--rot', `${rot}deg`);

    fxLayer.append(shard);
    shard.addEventListener('animationend', () => shard.remove());
  }
}

function handleSubmit(event: SubmitEvent): void {
  event.preventDefault();
  clearError();

  const validation = validateCredentials(emailInput.value, passwordInput.value);
  if (!validation.ok) {
    const targetField = validation.field === 'email' ? emailInput : passwordInput;
    showFieldError(targetField, validation.message);
    return;
  }

  if (!isDemoAccount(validation.credentials)) {
    messageBox.textContent = 'Неверная почта или пароль.';
    return;
  }

  let warning = '';
  if (rememberCheckbox.checked && !saveSession(validation.credentials.email)) {
    warning = 'Вход выполнен, но браузер не дал сохранить сессию.';
  }

  const rect = form.getBoundingClientRect();
  burstShards(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);

  showAccount(validation.credentials.email);
  sessionWarning.textContent = warning;
  accountMessage.focus();
}

function handleSignOut(): void {
  clearError();
  sessionWarning.textContent = '';
  if (!clearSession()) {
    messageBox.textContent = 'Не удалось очистить сохранённую сессию.';
  }

  title.textContent = defaultTitle;
  accountPanel.hidden = true;
  form.hidden = false;
  footer.hidden = false;
  rememberCheckbox.checked = false;
  emailInput.focus();
}

form.addEventListener('submit', handleSubmit);
signOutButton.addEventListener('click', handleSignOut);

form.addEventListener('input', (event: Event) => {
  if (event.target === emailInput || event.target === passwordInput) {
    clearError();
  }
});

contrastToggle.addEventListener('click', () => {
  const isInverted = document.body.classList.toggle('is-inverted');
  contrastToggle.setAttribute('aria-pressed', String(isInverted));
  const rect = contrastToggle.getBoundingClientRect();
  burstShards(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
});

footerLinks.forEach((button) => {
  button.addEventListener('click', () => {
    if (!form.hidden) {
      clearError();
      messageBox.textContent = button.dataset.notice ?? '';
    }
  });
});

const savedEmail = readSession();
if (savedEmail === DEMO_EMAIL) {
  showAccount(savedEmail);
}

initSnow();
initGarland();
