import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '◧', end: true },
  { to: '/orders', label: 'Orders', icon: '▤' },
  { to: '/drivers', label: 'Drivers', icon: '▲' },
  { to: '/users', label: 'Users', icon: '●' },
  { to: '/statistics', label: 'Statistics', icon: '◔' },
  { to: '/notifications', label: 'Notifications', icon: '◈' },
  { to: '/settings', label: 'Settings', icon: '◐' },
];

export default function Sidebar() {
  const { admin, logout } = useAuth();

  return (
    <aside className="w-64 shrink-0 bg-navy-900 text-white/90 flex flex-col h-screen sticky top-0">
      <div className="px-6 py-6">
        <div className="font-display font-semibold text-lg tracking-tight text-white">Yuk Tashish</div>
        <div className="text-xs text-white/40 font-mono mt-0.5">ADMIN PANEL</div>
      </div>

      <div className="route-divider mx-6 opacity-30" />

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-amber-500 text-navy-950'
                  : 'text-white/60 hover:bg-navy-800 hover:text-white'
              }`
            }
          >
            <span className="w-4 text-center">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-5 pt-3 border-t border-white/10">
        <div className="px-3 py-2 mb-2">
          <div className="text-sm font-medium text-white truncate">{admin?.fullName || admin?.username}</div>
          <div className="text-xs text-white/40 font-mono uppercase">{admin?.role}</div>
        </div>
        <button
          onClick={logout}
          className="w-full text-left px-3 py-2 rounded-lg text-sm text-white/60 hover:bg-navy-800 hover:text-white transition-colors"
        >
          ⏻ Chiqish
        </button>
      </div>
    </aside>
  );
}
