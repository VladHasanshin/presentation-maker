import { useState, type SubmitEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/UI/Button/Button.js';
import { TextInput } from '@/components/UI/TextInput/TextInput.js';
import { login } from '@/services/auth.js';
import { useApiError } from '@/hooks/useApiError.js';
import { showToast } from '@/store/slices/uiSlice.js';
import { useAppDispatch } from '@/store/hooks.js';
import styles from './LoginPage.module.css';
import { LoginSchema } from '@/schemas/auth.js';

interface LoginErrors {
  email?: string;
  password?: string;
}

function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const handleError = useApiError();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<LoginErrors>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = LoginSchema.safeParse({
      email: email.trim(),
      password
    });

    if (!result.success) {
      const fieldErrors: LoginErrors = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0];

        if (field === 'email' || field === 'password') {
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
      await login(email.trim(), password);
      dispatch(showToast({ message: 'Вы вошли в аккаунт', type: 'success' }));
      navigate('/', { replace: true });
    } catch (e) {
      setServerError(handleError(e, {
        fallback: 'Не удалось войти. Попробуйте еще раз.',
        mode: 'inline',
        auth: false,
        messages: { 401: 'Неверная почта или пароль' }
      }) ?? '');
    } finally {
      setLoading(false);
    }
  }
  
  return (
    <div className={styles.login}>
      <form className={styles.loginForm} onSubmit={handleSubmit} noValidate>
        <h1>Вход</h1>

        {serverError && <p className={styles.serverError}>{serverError}</p>}
        
        <label className={styles.loginEmail}>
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

        <label className={styles.loginPassword}>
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

        <Button
          type='submit'
          variant='primary'
          text={loading ? "Загрузка..." : "Войти"}
          disabled={loading}
        />
  
        <p>
          Еще нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </p>

      </form>
    </div>
  );
}

export { LoginPage };
