import { HeartPulse } from 'lucide-react';

export function Sidebar({ brand, items, activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <HeartPulse size={24} aria-hidden="true" />
        </div>
        <div>
          <strong>{brand}</strong>
          <span>SDG 3 Health</span>
        </div>
      </div>

      <nav className="nav-list" aria-label="Navigasi utama">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activePage;

          return (
            <button
              className={`nav-item ${isActive ? 'active' : ''}`}
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              title={item.label}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
