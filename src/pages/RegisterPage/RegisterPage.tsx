import { Link, useNavigate } from 'react-router-dom';
import styles from './RegisterPage.module.css';
import { TextInput } from '@/components/UI/TextInput/TextInput.js';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/UI/Button/Button.js';
import { register } from '@/services/auth.js';
import { useApiError } from '@/hooks/useApiError.js';
import { showToast } from '@/store/slices/uiSlice.js';
import { useAppDispatch } from '@/store/hooks.js';
import { RegisterSchema } from '@/schemas/auth.js';

interface RegisterErrors {
  email?: string;
  password?: string;
  passwordConfirm?: string;
}

function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const handleError = useApiError();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = RegisterSchema.safeParse({
      email: email.trim(),
      password,
      passwordConfirm
    })

    if (!result.success) {
      const fieldErrors: RegisterErrors = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0];

        if (field === 'email' || field === 'password' || field === 'passwordConfirm') {
          fieldErrors[field] = issue.message;
        }
      }

      setError(fieldErrors);
      return;
    }

    setError({});
    setServerError('');
    setLoading(true);

    try {
      await register(email.trim(), password);
      dispatch(showToast({ message: 'Регистрация прошла успешно', type: 'success' }));
      navigate('/login', { replace: true });
    } catch (e) {
      setServerError(handleError(e, {
        fallback: 'Не удалось зарегистрироваться. Попробуйте еще раз.',
        mode: 'inline',
        auth: false,
        messages: { 409: 'Почта уже зарегистрирована' }
      }) ?? '');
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
            error={Boolean(error.email)}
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
            error={Boolean(error.password)}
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
            error={Boolean(error.passwordConfirm)}
            onChange={(value) => setPasswordConfirm(value)}
          />
          {error.passwordConfirm && <span className={styles.error}>{error.passwordConfirm}</span>}
        </label>

        <Button
          type='submit'
          variant='primary'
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
