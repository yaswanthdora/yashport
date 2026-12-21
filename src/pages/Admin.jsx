import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './AuthPages.css';

export default function Admin() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');

  async function handleSignOut() {
    setError('');
    setSigningOut(true);

    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err?.message || 'Could not sign out. Please try again.');
      setSigningOut(false);
    }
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
        <section className="auth-card auth-card--wide" aria-labelledby="admin-title">
          <p className="auth-card__eyebrow">Admin</p>
          <h1 id="admin-title" className="auth-card__title">
            Dashboard
          </h1>
          <p className="auth-card__lead">
            This is a placeholder page. Project, skill and message tools will live here.
          </p>

          <p className="admin-account">
            Signed in as <strong>{user?.email}</strong>
          </p>

          {error && (
            <p className="auth-form__error" role="alert">
              {error}
            </p>
          )}

          <div className="admin-actions">
            <button
              className="auth-form__submit admin-actions__button"
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
