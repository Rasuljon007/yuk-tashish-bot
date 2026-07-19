import React from 'react';

export function StatCard({ label, value, hint, accent = false }) {
  return (
    <div
      className={`rounded-xl border p-5 ${
        accent ? 'bg-navy-900 border-navy-900 text-white' : 'bg-white border-navy-900/10 text-navy-900'
      }`}
    >
      <div className={`text-xs uppercase tracking-wide font-medium ${accent ? 'text-white/50' : 'text-navy-600/60'}`}>
        {label}
      </div>
      <div className="font-display text-3xl font-semibold mt-2 tabular-nums">{value}</div>
      {hint && <div className={`text-xs mt-1 ${accent ? 'text-amber-400' : 'text-amber-600'}`}>{hint}</div>}
    </div>
  );
}

const STATUS_STYLES = {
  kutilmoqda: 'bg-amber-100 text-amber-700 border-amber-300',
  tasdiqlandi: 'bg-blue-100 text-blue-700 border-blue-300',
  yolda: 'bg-navy-100 text-navy-700 border-navy-300',
  yetkazildi: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  bekor_qilindi: 'bg-red-100 text-red-700 border-red-300',
};

const STATUS_LABELS = {
  kutilmoqda: 'Kutilmoqda',
  tasdiqlandi: 'Tasdiqlandi',
  yolda: "Yo'lda",
  yetkazildi: 'Yetkazildi',
  bekor_qilindi: 'Bekor qilindi',
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-gray-100 text-gray-700 border-gray-300';
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${style}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-4 text-sm">
      <span className="text-navy-600/60">
        Sahifa {page} / {pages}
      </span>
      <div className="flex gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="px-3 py-1.5 rounded-lg border border-navy-900/15 disabled:opacity-30 hover:bg-navy-900 hover:text-white transition-colors"
        >
          ← Oldingi
        </button>
        <button
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
          className="px-3 py-1.5 rounded-lg border border-navy-900/15 disabled:opacity-30 hover:bg-navy-900 hover:text-white transition-colors"
        >
          Keyingi →
        </button>
      </div>
    </div>
  );
}

export function Card({ children, className = '' }) {
  return <div className={`bg-white rounded-xl border border-navy-900/10 ${className}`}>{children}</div>;
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-amber-500 hover:bg-amber-600 text-navy-950 font-semibold',
    ghost: 'bg-transparent hover:bg-navy-900/5 text-navy-900 border border-navy-900/15',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  };
  return (
    <button
      className={`px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
