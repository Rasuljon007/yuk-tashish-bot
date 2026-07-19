import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout.jsx';
import { Card, Pagination, Button } from '../components/ui.jsx';
import api from '../services/api.js';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('all');
  const [sending, setSending] = useState(false);
  const [sentInfo, setSentInfo] = useState('');

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    const { data } = await api.get('/notifications', { params: { page, limit: 10 } });
    setItems(data.data.items);
    setPages(data.data.pages);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  async function sendBroadcast() {
    if (!message.trim()) return;
    setSending(true);
    setSentInfo('');
    try {
      const { data } = await api.post('/notifications/broadcast', { message, audience });
      setSentInfo(`✅ ${data.data.queued} ta foydalanuvchiga navbatga qo'yildi.`);
      setMessage('');
    } finally {
      setSending(false);
    }
  }

  return (
    <Layout title="Notifications" subtitle="Ommaviy xabarlar va bildirishnomalar tarixi">
      <Card className="p-5 mb-6">
        <h3 className="font-display font-semibold text-navy-900 mb-3">Ommaviy xabar yuborish</h3>
        <div className="flex flex-col gap-3">
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="border border-navy-900/15 rounded-lg px-3 py-2 text-sm bg-white w-fit"
          >
            <option value="all">Barcha foydalanuvchilar</option>
            <option value="users">Faqat yuk egalari</option>
            <option value="drivers">Faqat haydovchilar</option>
          </select>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder="Xabar matnini kiriting..."
            className="border border-navy-900/15 rounded-lg px-3 py-2 text-sm w-full"
          />
          <div className="flex items-center gap-3">
            <Button onClick={sendBroadcast} disabled={sending || !message.trim()}>
              {sending ? 'Yuborilmoqda...' : 'Yuborish'}
            </Button>
            {sentInfo && <span className="text-sm text-emerald-600">{sentInfo}</span>}
          </div>
        </div>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-navy-600/60 border-b border-navy-900/10 text-xs uppercase tracking-wide">
              <th className="px-4 py-3">Turi</th>
              <th className="px-4 py-3">Qabul qiluvchi</th>
              <th className="px-4 py-3">Xabar</th>
              <th className="px-4 py-3">Holat</th>
              <th className="px-4 py-3">Vaqti</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-navy-600/50">
                  Yuklanmoqda...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-navy-600/50">
                  Bildirishnomalar yo'q
                </td>
              </tr>
            ) : (
              items.map((n) => (
                <tr key={n._id} className="border-b border-navy-900/5">
                  <td className="px-4 py-3 text-xs">{n.type}</td>
                  <td className="px-4 py-3 font-mono text-xs">{n.recipientTelegramId}</td>
                  <td className="px-4 py-3 max-w-[320px] truncate" title={n.message}>
                    {n.message}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        n.status === 'yuborildi'
                          ? 'text-emerald-600 text-xs'
                          : n.status === 'xatolik'
                          ? 'text-red-600 text-xs'
                          : 'text-amber-600 text-xs'
                      }
                    >
                      {n.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs">{new Date(n.createdAt).toLocaleString('uz-UZ')}</td>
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
