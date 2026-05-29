import { LogOut } from 'lucide-react';

export function Header({ icon: Icon, user, onLogout }) {
  return (
    <header className="topbar">
      <div className="topbar-title">
        <div className="topbar-icon">
          <Icon size={22} aria-hidden="true" />
        </div>
        <div>
          <h1>Dashboard Kesehatan</h1>
          <p>NadiMasyarakat</p>
        </div>
      </div>

      <div className="account-box">
        <div>
          <strong>{user?.name}</strong>
          <span>{user?.role === 'admin' ? 'Administrator' : 'Pengguna'}</span>
        </div>
        <button className="icon-button" type="button" onClick={onLogout} title="Keluar">
          <LogOut size={18} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
