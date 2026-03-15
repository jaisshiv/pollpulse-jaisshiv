import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api';

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: { name, email, password },
      });
      if (data?.token) {
        localStorage.setItem('token', data.token);
      }
      navigate('/polls');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page page-narrow">
      <h1 className="page-title">Register</h1>
      <p className="page-subtitle">Create an account to manage polls.</p>
      <form className="card form-grid" onSubmit={handleSubmit}>
        <label className="form-label" htmlFor="register-name">Name</label>
        <input
          id="register-name"
          className="form-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          required
        />

        <label className="form-label" htmlFor="register-email">Email</label>
        <input
          id="register-email"
          className="form-input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />

        <label className="form-label" htmlFor="register-password">Password</label>
        <input
          id="register-password"
          className="form-input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters, letters and numbers"
          required
        />

        {error && <p className="text-error">{error}</p>}

        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Register'}
        </button>
      </form>
      <p className="inline-hint">
        Already have an account? <Link to="/login">Login here</Link>.
      </p>
    </section>
  );
};

export default Register;
