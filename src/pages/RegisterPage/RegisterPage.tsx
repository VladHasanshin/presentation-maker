import { Link, useNavigate } from 'react-router-dom';
import styles from './RegisterPage.module.css'
import { TextInput } from '@/components/UI/TextInput/TextInput';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/UI/Button/Button';
import { validateEmail, validatePassword, validatePasswordConfirm } from '@/functions/authValidation';
import { register } from '@/services/auth';

interface RegisterErrors {
  email?: string;
  password?: string;
  passwordConfirm?: string;
}

function RegisterPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const passwordConfirmError = validatePasswordConfirm(password, passwordConfirm);

    setError({
      email: emailError ?? undefined,
      password: passwordError ?? undefined,
      passwordConfirm: passwordConfirmError ?? undefined,
    });

    if (emailError || passwordError || passwordConfirmError) return;

    setServerError('');
    setLoading(true);

    try {
      await register(email.trim(), password);
      navigate('/login', {replace: true})
    } catch {
      setServerError('Не удалось зарегистрироваться. Попробуйте еще раз.')
    } finally {
      setLoading(false);
    }

  }

  return (
    <div className={styles.register}>
      <form className={styles.registerForm} onSubmit={handleSubmit} noValidate>
        <h1>Регистрация</h1>

        {serverError && <p className={styles.serverError}>{serverError}</p>}
        
        <label className={styles.registerEmail}>
          <span>Почта</span>
          <TextInput
            type='email'
            value={email}
            placeholder='name@example.com'
            onChange={(value) => setEmail(value)}
          />
          {error.email && <span className={styles.error}>{error.email}</span>}
        </label>

        <label className={styles.registerPassword}>
          <span>Пароль</span>
          <TextInput
            type='password'
            value={password}
            placeholder='********'
            onChange={(value) => setPassword(value)}
          />
          {error.password && <span className={styles.error}>{error.password}</span>}
        </label>

        <label className={styles.registerPasswordConfirm}>
          <span>Подтверди пароль</span>
          <TextInput
            type='password'
            value={passwordConfirm}
            placeholder='********'
            onChange={(value) => setPasswordConfirm(value)}
          />
          {error.passwordConfirm && <span className={styles.error}>{error.passwordConfirm}</span>}
        </label>

        <Button
          type='submit'
          text={loading ? "Загрузка..." : "Зарегистрироваться"}
          disabled={loading}
        />
  
        <p>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>

      </form>
    </div>
  );
}

export { RegisterPage };
