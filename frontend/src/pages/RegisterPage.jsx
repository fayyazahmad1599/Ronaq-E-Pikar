import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import API from '../api/axios';
import { setCredentials } from '../store/authSlice';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const { data } = await API.post('/users/register', {
        name: form.name, email: form.email, phone: form.phone, password: form.password,
      });
      dispatch(setCredentials(data));
      toast.success('Account created successfully!');
      navigate(redirect || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual" style={{ background: 'linear-gradient(135deg, var(--navy-dark), var(--navy))' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(circle at 30% 50%, rgba(201,168,76,0.15) 0%, transparent 60%)',
        }} />
        <div className="auth-visual-content">
          <div style={{ fontFamily: 'Playfair Display', fontSize: 72, color: 'var(--gold)', opacity: 0.8, marginBottom: 32 }}>R</div>
          <h2>Join Ronaq-e-Pikar</h2>
          <p>Create your account and enjoy exclusive member benefits, early access to new arrivals, and personalized recommendations.</p>
          <div style={{ marginTop: 40, background: 'rgba(201,168,76,0.1)', borderRadius: 12, padding: '20px 24px', border: '1px solid rgba(201,168,76,0.2)' }}>
            <div style={{ fontSize: 13, color: 'var(--gold)', fontWeight: 600, marginBottom: 8 }}>Member Benefits:</div>
            {['🚚 Free shipping on first order', '❤️ Save items to wishlist', '📋 Track your orders', '🎁 Exclusive member offers'].map((b) => (
              <div key={b} style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', padding: '4px 0' }}>{b}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-form-section">
        <div className="auth-form-box">
          <h2>Create Account</h2>
          <p>Join thousands of fashion lovers across Pakistan</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Full Name</label>
              <input
                type="text" name="name" className="form-input"
                placeholder="Your full name" value={form.name}
                onChange={onChange} required
              />
            </div>
            <div className="form-row">
              <div className="input-group">
                <label>Email Address</label>
                <input
                  type="email" name="email" className="form-input"
                  placeholder="your@email.com" value={form.email}
                  onChange={onChange} required
                />
              </div>
              <div className="input-group">
                <label>Phone Number</label>
                <input
                  type="tel" name="phone" className="form-input"
                  placeholder="03XX-XXXXXXX" value={form.phone}
                  onChange={onChange}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="input-group">
                <label>Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPass ? 'text' : 'password'} name="password" className="form-input"
                    placeholder="Min 6 characters" value={form.password}
                    onChange={onChange} required
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                    {showPass ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>
              <div className="input-group">
                <label>Confirm Password</label>
                <input
                  type="password" name="confirmPassword" className="form-input"
                  placeholder="Repeat password" value={form.confirmPassword}
                  onChange={onChange} required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account? <Link to={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'}>Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
