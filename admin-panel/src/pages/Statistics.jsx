import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout.jsx';
import { Card } from '../components/ui.jsx';
import api from '../services/api.js';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

export default function Statistics() {
  const [history, setHistory] = useState([]);
  const [days, setDays] = useState(14);

  useEffect(() => {
    api.get(`/statistics/history?days=${days}`).then(({ data }) => setHistory([...data.data].reverse()));
  }, [days]);

  return (
    <Layout title="Statistics" subtitle="Kunlik statistik ma'lumotlar">
      <div className="flex items-center gap-3 mb-4">
        {[7, 14, 30].map((d) => (
          <button
            key={d}
            onClick={() => setDays(d)}
            className={`px-3 py-1.5 rounded-lg text-sm border ${
              days === d ? 'bg-navy-900 text-white border-navy-900' : 'border-navy-900/15 text-navy-700'
            }`}
          >
            {d} kun
          </button>
        ))}
      </div>

      <Card className="p-5 mb-6">
        <h3 className="font-display font-semibold text-navy-900 mb-4">Yangi obyektlar dinamikasi</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E3DC" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="newUsers" fill="#2A3652" name="Foydalanuvchilar" radius={[4, 4, 0, 0]} />
            <Bar dataKey="newDrivers" fill="#64748B" name="Haydovchilar" radius={[4, 4, 0, 0]} />
            <Bar dataKey="newOrders" fill="#E8871E" name="Buyurtmalar" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-navy-600/60 border-b border-navy-900/10 text-xs uppercase tracking-wide">
              <th className="px-4 py-3">Sana</th>
              <th className="px-4 py-3">Yangi foydalanuvchi</th>
              <th className="px-4 py-3">Yangi haydovchi</th>
              <th className="px-4 py-3">Yangi buyurtma</th>
              <th className="px-4 py-3">Yetkazilgan</th>
              <th className="px-4 py-3">Bekor qilingan</th>
            </tr>
          </thead>
          <tbody>
            {history.map((row) => (
              <tr key={row.date} className="border-b border-navy-900/5">
                <td className="px-4 py-3 font-mono text-xs">{row.date}</td>
                <td className="px-4 py-3">{row.newUsers}</td>
                <td className="px-4 py-3">{row.newDrivers}</td>
                <td className="px-4 py-3">{row.newOrders}</td>
                <td className="px-4 py-3">{row.completedOrders}</td>
                <td className="px-4 py-3">{row.cancelledOrders}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Layout>
  );
}
