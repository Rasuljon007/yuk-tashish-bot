import React from 'react';
import Sidebar from './Sidebar.jsx';

export default function Layout({ children, title, subtitle }) {
  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar />
      <div className="flex-1 min-w-0">
        <header className="px-8 pt-8 pb-4">
          <h1 className="font-display text-2xl font-semibold text-navy-900">{title}</h1>
          {subtitle && <p className="text-sm text-navy-600/70 mt-1">{subtitle}</p>}
        </header>
        <main className="px-8 pb-12 animate-fade-in">{children}</main>
      </div>
    </div>
  );
}
