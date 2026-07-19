import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout.jsx';
import { Card, Pagination, Button } from '../components/ui.jsx';
import api from '../services/api.js';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const { data } = await api.get('/users', { params: { page, limit: 10 } });
    setUsers(data.data.items);
    setPages(data.data.pages);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  async function toggleBlock(user) {
    if (user.isBlocked) {
      await api.patch(`/users/${user.telegramId}/unblock`);
    } else {
      const reason = window.prompt('Bloklash sababini kiriting:', 'Qoidabuzarlik');
      if (reason === null) return;
      await api.patch(`/users/${user.telegramId}/block`, { reason });
    }
    fetchUsers();
  }

  return (
    <Layout title="Users" subtitle="Bot foydalanuvchilari ro'yxati">
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-navy-600/60 border-b border-navy-900/10 text-xs uppercase tracking-wide">
              <th className="px-4 py-3 font-mono">Telegram ID</th>
              <th className="px-4 py-3">Ism</th>
              <th className="px-4 py-3">Telefon</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Buyurtmalar</th>
              <th className="px-4 py-3">Ro'yxatdan o'tgan</th>
              <th className="px-4 py-3">Holat</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-navy-600/50">
                  Yuklanmoqda...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-navy-600/50">
                  Foydalanuvchilar topilmadi
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.telegramId} className="border-b border-navy-900/5 hover:bg-navy-900/[0.02]">
                  <td className="px-4 py-3 font-mono text-xs">{u.telegramId}</td>
                  <td className="px-4 py-3">{u.fullName || '-'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{u.phone || '-'}</td>
                  <td className="px-4 py-3 capitalize">{u.role.replace('_', ' ')}</td>
                  <td className="px-4 py-3">{u.ordersCount}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{new Date(u.createdAt).toLocaleDateString('uz-UZ')}</td>
                  <td className="px-4 py-3">
                    {u.isBlocked ? (
                      <span className="text-red-600 text-xs font-medium">Bloklangan</span>
                    ) : (
                      <span className="text-emerald-600 text-xs font-medium">Faol</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" className="py-1 px-2 text-xs" onClick={() => toggleBlock(u)}>
                      {u.isBlocked ? 'Blokdan chiqarish' : 'Bloklash'}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
      <Pagination page={page} pages={pages} onChange={setPage} />
    </Layout>
  );
}
