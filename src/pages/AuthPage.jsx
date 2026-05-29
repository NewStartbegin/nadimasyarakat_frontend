import { useState } from 'react';
import {
  Calendar,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus
} from 'lucide-react';

const initialLogin = {
  email: '',
  password: '',
  remember: true
};

export function AuthPage({ onLogin, onRegister }) {
  const [mode, setMode] = useState('login');
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    age: '',
    gender: 'other'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const updateLogin = (event) => {
    const { name, type, checked, value } = event.target;
    setLoginForm((form) => ({ ...form, [name]: type === 'checkbox' ? checked : value }));
  };

  const updateRegister = (event) => {
    const { name, value } = event.target;
    setRegisterForm((form) => ({ ...form, [name]: value }));
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await onLogin(loginForm);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Login gagal. Pastikan API dan database aktif.');
    } finally {
      setLoading(false);
    }
  };

  const submitRegister = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await onRegister({
        ...registerForm,
        age: registerForm.age ? Number(registerForm.age) : null
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Registrasi gagal. Pastikan API aktif.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-card">
        <div className="auth-art" aria-hidden="true">
          <img src="/auth-visual.svg" alt="" />
          <div className="auth-art-copy">
            <span>WELCOME</span>
            <h1>NadiMasyarakat</h1>
            <p>Dashboard kesehatan untuk pengguna dan admin dalam satu akun berbasis role.</p>
          </div>
        </div>

        <div className="auth-panel">
          <div className="auth-brand">
            <div className="brand-mark large">
              <HeartPulse size={30} aria-hidden="true" />
            </div>
            <div>
              <strong>NadiMasyarakat</strong>
              <span>SDG 3 Health</span>
            </div>
          </div>

          <div className="auth-heading">
            <h1>{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
            <p>{mode === 'login' ? 'Masuk sesuai role akun Anda.' : 'Daftar sebagai pengguna baru.'}</p>
          </div>

          {error && <div className="alert danger">{error}</div>}

          {mode === 'login' ? (
            <form className="auth-form" onSubmit={submitLogin}>
              <label className="auth-input-group">
                <span>Email</span>
                <div className="auth-input-shell">
                  <Mail size={18} aria-hidden="true" />
                  <input name="email" type="email" required value={loginForm.email} onChange={updateLogin} />
                </div>
              </label>

              <label className="auth-input-group">
                <span>Password</span>
                <div className="auth-input-shell">
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
                    name="password"
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={loginForm.password}
                    onChange={updateLogin}
                  />
                  <button
                    className="auth-icon-button"
                    type="button"
                    onClick={() => setShowLoginPassword((visible) => !visible)}
                    title={showLoginPassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    {showLoginPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                  </button>
                </div>
              </label>

              <div className="auth-row">
                <label className="remember-field">
                  <input name="remember" type="checkbox" checked={loginForm.remember} onChange={updateLogin} />
                  <span>Ingat saya</span>
                </label>
              </div>

              <button className="primary-button auth-submit" type="submit" disabled={loading}>
                <LogIn size={18} aria-hidden="true" />
                {loading ? 'Memproses' : 'Sign in'}
              </button>

              <div className="auth-alt-divider">
                <span>atau</span>
              </div>

              <button className="secondary-button auth-secondary" type="button" onClick={() => switchMode('register')}>
                <UserPlus size={18} aria-hidden="true" />
                Daftar akun pengguna
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={submitRegister}>
              <label className="auth-input-group">
                <span>Nama</span>
                <div className="auth-input-shell">
                  <User size={18} aria-hidden="true" />
                  <input name="name" required value={registerForm.name} onChange={updateRegister} />
                </div>
              </label>

              <label className="auth-input-group">
                <span>Email</span>
                <div className="auth-input-shell">
                  <Mail size={18} aria-hidden="true" />
                  <input name="email" type="email" required value={registerForm.email} onChange={updateRegister} />
                </div>
              </label>

              <label className="auth-input-group">
                <span>Password</span>
                <div className="auth-input-shell">
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
                    name="password"
                    type={showRegisterPassword ? 'text' : 'password'}
                    minLength="6"
                    required
                    value={registerForm.password}
                    onChange={updateRegister}
                  />
                  <button
                    className="auth-icon-button"
                    type="button"
                    onClick={() => setShowRegisterPassword((visible) => !visible)}
                    title={showRegisterPassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    {showRegisterPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                  </button>
                </div>
              </label>

              <div className="auth-form-grid">
                <label className="auth-input-group">
                  <span>Telepon</span>
                  <div className="auth-input-shell">
                    <Phone size={18} aria-hidden="true" />
                    <input name="phone" value={registerForm.phone} onChange={updateRegister} />
                  </div>
                </label>
                <label className="auth-input-group">
                  <span>Usia</span>
                  <div className="auth-input-shell">
                    <Calendar size={18} aria-hidden="true" />
                    <input name="age" type="number" min="1" max="120" value={registerForm.age} onChange={updateRegister} />
                  </div>
                </label>
              </div>

              <label className="auth-input-group">
                <span>Gender</span>
                <div className="auth-input-shell">
                  <ShieldCheck size={18} aria-hidden="true" />
                  <select name="gender" value={registerForm.gender} onChange={updateRegister}>
                    <option value="female">Perempuan</option>
                    <option value="male">Laki-laki</option>
                    <option value="other">Lainnya</option>
                  </select>
                </div>
              </label>

              <button className="primary-button auth-submit" type="submit" disabled={loading}>
                <UserPlus size={18} aria-hidden="true" />
                {loading ? 'Mendaftar' : 'Buat akun'}
              </button>

              <button className="secondary-button auth-secondary" type="button" onClick={() => switchMode('login')}>
                <LogIn size={18} aria-hidden="true" />
                Masuk ke akun
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
