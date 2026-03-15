import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      localStorage.setItem('token', data.token);
      navigate('/polls');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="login-hero">
      <div className="login-promo">
        <p className="login-badge">PollPulse</p>
        <h1>Turn Every Opinion Into Action</h1>
        <p>
          Run quick polls, share links instantly, and watch vote counts update live in real-time charts.
        </p>
        <div className="login-kpi-row">
          <div className="login-kpi">
            <strong>Live</strong>
            <span>Vote updates</span>
          </div>
          <div className="login-kpi">
            <strong>Secure</strong>
            <span>JWT auth</span>
          </div>
          <div className="login-kpi">
            <strong>Smart</strong>
            <span>Expiry + anti-duplicate</span>
          </div>
        </div>
      </div>

      <div className="login-form-card">
        <h2 className="page-title">Login</h2>
        <p className="page-subtitle">Sign in to create polls and vote.</p>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="form-label" htmlFor="login-email">Email</label>
          <input
            id="login-email"
            className="form-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <label className="form-label" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            className="form-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            required
          />

          {error && <p className="text-error">{error}</p>}

          <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>
        <p className="inline-hint">
          No account? <Link to="/register">Register here</Link>.
        </p>
      </div>
    </section>
  );
};

export default Login;
