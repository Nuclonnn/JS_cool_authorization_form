const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = 'secret2026';
const STORAGE_KEY = 'auth_saved_email';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const form = document.querySelector('#login-form');
const title = document.querySelector('#login-title');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const rememberCheckbox = document.querySelector('#remember-device');
const messageBox = document.querySelector('#login-message');
const accountPanel = document.querySelector('#account-panel');
const accountMessage = document.querySelector('#account-message');
const accountEmail = document.querySelector('#account-email');
const sessionWarning = document.querySelector('#session-warning');
const signOutButton = document.querySelector('#sign-out');
const contrastToggle = document.querySelector('#contrast-toggle');
const footer = document.querySelector('.page-footer');
const footerLinks = document.querySelectorAll('.footer-link');
const fxLayer = document.querySelector('#fx-layer');

const defaultTitle = title.textContent;

const saveSession = (email) => {
  try {
    localStorage.setItem(STORAGE_KEY, email);
    return true;
  } catch {
    return false;
  }
};

const readSession = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const clearSession = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    messageBox.textContent = 'Не удалось очистить сохранённую сессию.';
  }
};

const clearError = () => {
  const invalidField = form.querySelector('[aria-invalid="true"]');
  if (invalidField) {
    invalidField.removeAttribute('aria-invalid');
    invalidField.removeAttribute('aria-describedby');
    invalidField.classList.remove('is-shaking');
  }
  messageBox.textContent = '';
};

function showFieldError(field, text) {
  messageBox.textContent = text;
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', messageBox.id);
  field.classList.remove('is-shaking');
  void field.offsetWidth;
  field.classList.add('is-shaking');
  field.focus();
}

function showAccount(email) {
  title.textContent = 'Аккаунт';
  emailInput.value = email;
  passwordInput.value = '';
  accountEmail.textContent = email;
  form.hidden = true;
  footer.hidden = true;
  accountPanel.hidden = false;
}

function burstShards(originX, originY, count = 16) {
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

function handleSubmit(event) {
  event.preventDefault();
  clearError();

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (!EMAIL_PATTERN.test(email)) {
    showFieldError(emailInput, 'Введите почту в формате name@example.com.');
    return;
  }

  if (password.length < 8) {
    showFieldError(passwordInput, 'Пароль должен быть не короче 8 символов.');
    return;
  }

  if (email !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
    messageBox.textContent = 'Неверная почта или пароль.';
    return;
  }

  let warning = '';
  if (rememberCheckbox.checked && !saveSession(email)) {
    warning = 'Вход выполнен, но браузер не дал сохранить сессию.';
  }

  const rect = form.getBoundingClientRect();
  burstShards(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);

  showAccount(email);
  sessionWarning.textContent = warning;
  accountMessage.focus();
}

function handleSignOut() {
  clearError();
  sessionWarning.textContent = '';
  clearSession();

  title.textContent = defaultTitle;
  accountPanel.hidden = true;
  form.hidden = false;
  footer.hidden = false;
  rememberCheckbox.checked = false;
  emailInput.focus();
}

form.addEventListener('submit', handleSubmit);
signOutButton.addEventListener('click', handleSignOut);

form.addEventListener('input', (event) => {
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
      messageBox.textContent = button.dataset.notice;
    }
  });
});

const savedEmail = readSession();
if (savedEmail === DEMO_EMAIL) {
  showAccount(savedEmail);
}
