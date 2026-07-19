import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout.jsx';
import { Card, Pagination, Button } from '../components/ui.jsx';
import api from '../services/api.js';

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [onlyPending, setOnlyPending] = useState(false);

  const fetchDrivers = useCallback(async () => {
    setLoading(true);
    const params = { page, limit: 10 };
    if (onlyPending) params.isApproved = false;
    const { data } = await api.get('/drivers', { params });
    setDrivers(data.data.items);
    setPages(data.data.pages);
    setLoading(false);
  }, [page, onlyPending]);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  async function approve(driverId) {
    await api.patch(`/drivers/${driverId}/approve`);
    fetchDrivers();
  }
  async function toggleBlock(driver) {
    const action = driver.isBlocked ? 'unblock' : 'block';
    await api.patch(`/drivers/${driver.driverId}/${action}`);
    fetchDrivers();
  }
  async function remove(driverId) {
    if (!window.confirm(`${driverId} ni o'chirishni tasdiqlaysizmi?`)) return;
    await api.delete(`/drivers/${driverId}`);
    fetchDrivers();
  }

  return (
    <Layout title="Drivers" subtitle="Ro'yxatdan o'tgan haydovchilarni boshqarish">
      <div className="flex items-center gap-3 mb-4">
        <label className="flex items-center gap-2 text-sm text-navy-700">
          <input
            type="checkbox"
            checked={onlyPending}
            onChange={(e) => {
              setPage(1);
              setOnlyPending(e.target.checked);
            }}
          />
          Faqat tasdiqlanmaganlar
        </label>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-navy-600/60 border-b border-navy-900/10 text-xs uppercase tracking-wide">
              <th className="px-4 py-3 font-mono">ID</th>
              <th className="px-4 py-3">Ism</th>
              <th className="px-4 py-3">Telefon</th>
              <th className="px-4 py-3">Mashina</th>
              <th className="px-4 py-3">Sig'im</th>
              <th className="px-4 py-3">Joylashuv</th>
              <th className="px-4 py-3">Yo'nalishlar</th>
              <th className="px-4 py-3">Holat</th>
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
            ) : drivers.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-navy-600/50">
                  Haydovchilar topilmadi
                </td>
              </tr>
            ) : (
              drivers.map((d) => (
                <tr key={d.driverId} className="border-b border-navy-900/5 hover:bg-navy-900/[0.02]">
                  <td className="px-4 py-3 font-mono text-xs">{d.driverId}</td>
                  <td className="px-4 py-3">{d.fullName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{d.phone}</td>
                  <td className="px-4 py-3">{d.vehicleType}</td>
                  <td className="px-4 py-3">{d.capacityTon} t</td>
                  <td className="px-4 py-3">{d.currentLocation?.region}</td>
                  <td className="px-4 py-3 max-w-[200px] truncate" title={d.routes?.join(', ')}>
                    {d.routes?.join(', ')}
                  </td>
                  <td className="px-4 py-3">
                    {d.isBlocked ? (
                      <span className="text-red-600 text-xs font-medium">Bloklangan</span>
                    ) : d.isApproved ? (
                      <span className="text-emerald-600 text-xs font-medium">Tasdiqlangan</span>
                    ) : (
                      <span className="text-amber-600 text-xs font-medium">Kutilmoqda</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      {!d.isApproved && (
                        <Button variant="primary" className="py-1 px-2 text-xs" onClick={() => approve(d.driverId)}>
                          Tasdiqlash
                        </Button>
                      )}
                      <Button variant="ghost" className="py-1 px-2 text-xs" onClick={() => toggleBlock(d)}>
                        {d.isBlocked ? 'Blokdan chiqarish' : 'Bloklash'}
                      </Button>
                      <button onClick={() => remove(d.driverId)} className="text-red-500 hover:text-red-700 text-xs px-1">
                        O'chirish
                      </button>
                    </div>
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
