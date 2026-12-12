const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 6;

function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) return 'Введите email';
  if (!EMAIL_REGEX.test(value)) return 'Некорректный email';

  return null;
}

function validatePassword(password: string): string | null {
  if (!password) return 'Введите пароль';
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Пароль должен содержать минимум ${PASSWORD_MIN_LENGTH} символов`;
  }

  return null;
}

function validatePasswordConfirm(password: string, passwordConfirm: string): string | null {
  if (!passwordConfirm) return 'Повторите пароль';
  if (password !== passwordConfirm) return 'Пароли не совпадают';

  return null;
}

export {
  validateEmail,
  validatePassword,
  validatePasswordConfirm,
};
