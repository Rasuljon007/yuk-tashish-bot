import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout.jsx';
import { Card, StatusBadge, Pagination, Button } from '../components/ui.jsx';
import api from '../services/api.js';

const STATUS_OPTIONS = ['kutilmoqda', 'tasdiqlandi', 'yolda', 'yetkazildi', 'bekor_qilindi'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', region: '' });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const params = { page, limit: 10, ...filters };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    const { data } = await api.get('/orders', { params });
    setOrders(data.data.items);
    setPages(data.data.pages);
    setLoading(false);
  }, [page, filters]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  async function updateStatus(orderId, status) {
    await api.patch(`/orders/${orderId}/status`, { status });
    fetchOrders();
  }

  async function approve(orderId) {
    await api.patch(`/orders/${orderId}/approve`);
    fetchOrders();
  }

  async function remove(orderId) {
    if (!window.confirm(`${orderId} ni o'chirishni tasdiqlaysizmi?`)) return;
    await api.delete(`/orders/${orderId}`);
    fetchOrders();
  }

  function exportFile(type) {
    window.open(`/api/orders/export/${type}`, '_blank');
  }

  return (
    <Layout title="Orders" subtitle="Barcha yuk buyurtmalarini boshqarish">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <select
          value={filters.status}
          onChange={(e) => {
            setPage(1);
            setFilters((f) => ({ ...f, status: e.target.value }));
          }}
          className="border border-navy-900/15 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="">Barcha holatlar</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          placeholder="Viloyat bo'yicha qidirish..."
          value={filters.region}
          onChange={(e) => {
            setPage(1);
            setFilters((f) => ({ ...f, region: e.target.value }));
          }}
          className="border border-navy-900/15 rounded-lg px-3 py-2 text-sm bg-white flex-1 min-w-[200px]"
        />
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" onClick={() => exportFile('excel')}>
            ⭳ Excel
          </Button>
          <Button variant="ghost" onClick={() => exportFile('pdf')}>
            ⭳ PDF
          </Button>
        </div>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-navy-600/60 border-b border-navy-900/10 text-xs uppercase tracking-wide">
              <th className="px-4 py-3 font-mono">ID</th>
              <th className="px-4 py-3">Yuk turi</th>
              <th className="px-4 py-3">Yo'nalish</th>
              <th className="px-4 py-3">Vazni</th>
              <th className="px-4 py-3">Sana</th>
              <th className="px-4 py-3">Telefon</th>
              <th className="px-4 py-3">Holat</th>
              <th className="px-4 py-3">Tasdiq</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-navy-600/50">
                  Yuklanmoqda...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-navy-600/50">
                  Buyurtmalar topilmadi
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.orderId} className="border-b border-navy-900/5 hover:bg-navy-900/[0.02]">
                  <td className="px-4 py-3 font-mono text-xs">{o.orderId}</td>
                  <td className="px-4 py-3">{o.cargoType}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {o.fromLocation.region} → {o.toLocation.region}
                  </td>
                  <td className="px-4 py-3">{o.weightTon} t</td>
                  <td className="px-4 py-3 whitespace-nowrap">{new Date(o.loadingDate).toLocaleDateString('uz-UZ')}</td>
                  <td className="px-4 py-3 font-mono text-xs">{o.owner.phone}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o.orderId, e.target.value)}
                      className="border border-navy-900/15 rounded-md text-xs px-2 py-1 bg-white"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    {o.isApproved ? (
                      <StatusBadge status="yetkazildi" />
                    ) : (
                      <Button variant="primary" className="py-1 px-2 text-xs" onClick={() => approve(o.orderId)}>
                        Tasdiqlash
                      </Button>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => remove(o.orderId)} className="text-red-500 hover:text-red-700 text-xs">
                      O'chirish
                    </button>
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
