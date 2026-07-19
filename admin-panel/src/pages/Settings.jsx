import React from 'react';
import Layout from '../components/Layout.jsx';
import { Card } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Settings() {
  const { admin } = useAuth();

  return (
    <Layout title="Settings" subtitle="Admin hisobi va tizim ma'lumotlari">
      <Card className="p-6 max-w-lg">
        <h3 className="font-display font-semibold text-navy-900 mb-4">Admin ma'lumotlari</h3>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between border-b border-navy-900/5 pb-2">
            <dt className="text-navy-600/60">Login</dt>
            <dd className="font-mono">{admin?.username}</dd>
          </div>
          <div className="flex justify-between border-b border-navy-900/5 pb-2">
            <dt className="text-navy-600/60">To'liq ism</dt>
            <dd>{admin?.fullName || '-'}</dd>
          </div>
          <div className="flex justify-between border-b border-navy-900/5 pb-2">
            <dt className="text-navy-600/60">Rol</dt>
            <dd className="capitalize">{admin?.role?.replace('_', ' ')}</dd>
          </div>
        </dl>
        <p className="text-xs text-navy-600/50 mt-6">
          Parolni o'zgartirish yoki yangi admin qo'shish uchun backend'dagi{' '}
          <code className="bg-navy-900/5 px-1 py-0.5 rounded">npm run seed:admin</code> skriptidan yoki Admin
          koleksiyasidan foydalaning.
        </p>
      </Card>
    </Layout>
  );
}
