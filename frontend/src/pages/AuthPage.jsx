import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CheckSquare, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      if (isSignup) await signup(name, email, password);
      else await login(email, password);
      navigate('/dashboard', { replace: true });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <main className="auth-shell">
    <section className="auth-card">
      <div className="brand"><span className="brand-icon"><CheckSquare size={22} /></span><span>TaskFlow</span></div>
      <p className="eyebrow">YOUR WORK, IN FLOW</p>
      <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
      <p className="muted">{isSignup ? 'Start organizing your day with clarity.' : 'Sign in to continue to your workspace.'}</p>
      {error && <div className="form-error" role="alert">{error}</div>}
      <form onSubmit={submit} className="auth-form">
        {isSignup && <label>Full name<input value={name} onChange={e => setName(e.target.value)} required minLength="2" maxLength="80" autoComplete="name" /></label>}
        <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /></label>
        <label>Password<div className="password-wrap"><input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={isSignup ? 8 : 1} autoComplete={isSignup ? 'new-password' : 'current-password'} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
        <button className="primary-button full" disabled={busy}>{busy ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}</button>
      </form>
      <p className="switch-auth">{isSignup ? 'Already have an account?' : 'New to TaskFlow?'} <a href={isSignup ? '/login' : '/signup'}>{isSignup ? 'Sign in' : 'Create an account'}</a></p>
      <p className="auth-foot">Secure workspace · Your tasks stay yours</p>
    </section>
  </main>;
}
