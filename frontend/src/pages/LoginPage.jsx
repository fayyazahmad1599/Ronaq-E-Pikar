import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import API from '../api/axios';
import { setCredentials } from '../store/authSlice';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const LOGO_IMG = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await API.post('/users/login', { email, password });
      dispatch(setCredentials(data));
      toast.success(`Welcome back, ${data.name}!`);
      navigate(redirect || (data.isAdmin ? '/admin' : '/'));
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Visual Side */}
      <div className="auth-visual">
        <div className="auth-visual-bg" />
        <div
          style={{
            position: 'absolute', inset: 0,
            backgroundImage: `url(${LOGO_IMG})`,
            backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.2,
          }}
        />
        <div className="auth-visual-content">
          <div className="auth-visual-logo">
            <div style={{
              width: 72, height: 72, background: 'rgba(201,168,76,0.2)',
              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid var(--gold)', margin: '0 auto',
              fontFamily: 'Playfair Display', fontSize: 28, color: 'var(--gold)',
            }}>R</div>
          </div>
          <h2>Welcome Back</h2>
          <p>
            Sign in to your Ronaq-e-Pikar account to access your orders,
            wishlist, and exclusive member benefits.
          </p>
          <div style={{ marginTop: 40, display: 'flex', gap: 24, justifyContent: 'center' }}>
            {[['10K+', 'Customers'], ['500+', 'Designs'], ['100%', 'Satisfaction']].map(([num, lbl]) => (
              <div key={lbl} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', color: 'var(--gold)' }}>{num}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="auth-form-section">
        <div className="auth-form-box">
          <h2>Sign In</h2>
          <p>Enter your credentials to access your account</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                    color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer',
                  }}
                >
                  {showPass ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              style={{ marginTop: 8 }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-switch">
            Don't have an account? <Link to={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : '/register'}>Create Account</Link>
          </div>

          {/* Demo Credentials */}
          <div style={{
            marginTop: 24, background: 'rgba(255, 255, 255, 0.04)', padding: 16,
            borderRadius: 8, border: '1px solid rgba(201, 168, 76, 0.25)',
          }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--gold)', marginBottom: 8 }}>Demo Credentials:</div>
            <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.7)' }}>
              <div>Admin: <code>admin@ronaqepikar.com</code> / <code>admin123</code></div>
              <div style={{ marginTop: 4 }}>User: <code>ali@example.com</code> / <code>test123</code></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
