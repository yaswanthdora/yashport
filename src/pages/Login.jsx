import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './AuthPages.css';

export default function Login() {
  const { user, loading, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Go back to the protected page the visitor asked for first.
  const from = location.state?.from?.pathname || '/admin';

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await signIn(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.message || 'Could not sign in. Check your details and try again.');
      setSubmitting(false);
    }
  }

  if (!loading && user) {
    return <Navigate to={from} replace />;
  }

  return (
    <div className="auth-page">
      <header className="auth-header">
        <div className="container auth-header__inner">
          <Link className="auth-header__brand" to="/" aria-label="Yaswanth, back to portfolio">
            Yaswanth
          </Link>
          <Link className="auth-header__back" to="/">
            Back to portfolio
          </Link>
        </div>
      </header>

      <main id="main-content" className="auth-main container">
        <section className="auth-card" aria-labelledby="login-title">
          <p className="auth-card__eyebrow">Admin</p>
          <h1 id="login-title" className="auth-card__title">
            Sign in
          </h1>
          <p className="auth-card__lead">
            Log in with your email and password to manage the portfolio.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label className="auth-field__label" htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                className="auth-field__input"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-field__label" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                className="auth-field__input"
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={submitting}
                required
              />
            </div>

            {error && (
              <p className="auth-form__error" role="alert">
                {error}
              </p>
            )}

            <button
              className="auth-form__submit"
              type="submit"
              disabled={submitting || loading}
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
