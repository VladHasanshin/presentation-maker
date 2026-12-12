import { useState, type SubmitEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/UI/Button/Button.js';
import { TextInput } from '@/components/UI/TextInput/TextInput.js';
import { validateEmail, validatePassword } from '@/functions/authValidation.js';
import { login } from '@/services/auth.js';
import styles from './LoginPage.module.css';

interface LoginErrors {
  email?: string;
  password?: string;
}

function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<LoginErrors>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    setError({
      email: emailError ?? undefined,
      password: passwordError ?? undefined
    })

    if (emailError || passwordError) return;
    
    setServerError('');
    setLoading(true);

    try {
      await login(email.trim(), password);
      navigate('/editor', {replace: true});
    } catch {
      setServerError('Не удалось войти. Попробуйте еще раз.')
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
            onChange={(value) => setPassword(value)}
          />
          {error.password && <span className={styles.error}>{error.password}</span>}
        </label>

        <Button
          type='submit'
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
