import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout.jsx';
import { StatCard, Card } from '../components/ui.jsx';
import api from '../services/api.js';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const STATUS_COLORS = {
  pending: '#E8871E',
  confirmed: '#3B82F6',
  onWay: '#64748B',
  delivered: '#10B981',
  cancelled: '#EF4444',
};

const STATUS_LABELS = {
  pending: 'Kutilmoqda',
  confirmed: 'Tasdiqlandi',
  onWay: "Yo'lda",
  delivered: 'Yetkazildi',
  cancelled: 'Bekor qilindi',
};

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.get('/statistics/dashboard').then(({ data }) => setSummary(data.data));
    api.get('/statistics/history?days=14').then(({ data }) => setHistory([...data.data].reverse()));
  }, []);

  const pieData = summary
    ? Object.entries(summary.ordersByStatus).map(([key, value]) => ({
        name: STATUS_LABELS[key],
        value,
        key,
      }))
    : [];

  return (
    <Layout title="Dashboard" subtitle="Tizimning umumiy holati bir qarashda">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Foydalanuvchilar" value={summary?.totalUsers ?? '—'} hint={summary && `+${summary.newUsers24h} so'nggi 24 soatda`} accent />
        <StatCard label="Haydovchilar" value={summary?.totalDrivers ?? '—'} />
        <StatCard label="Jami buyurtmalar" value={summary?.totalOrders ?? '—'} hint={summary && `+${summary.newOrders24h} bugun`} />
        <StatCard label="So'nggi 7 kun" value={summary?.newOrders7d ?? '—'} hint="yangi buyurtmalar" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 p-5">
          <h3 className="font-display font-semibold text-navy-900 mb-1">Buyurtmalar dinamikasi</h3>
          <p className="text-xs text-navy-600/60 mb-4">So'nggi 14 kunlik statistika</p>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={history}>
              <defs>
                <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E8871E" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#E8871E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E3DC" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="newOrders" stroke="#E8871E" fill="url(#colorOrders)" name="Yangi buyurtmalar" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <h3 className="font-display font-semibold text-navy-900 mb-1">Buyurtmalar holati</h3>
          <p className="text-xs text-navy-600/60 mb-4">Joriy taqsimot</p>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                {pieData.map((entry) => (
                  <Cell key={entry.key} fill={STATUS_COLORS[entry.key]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </Layout>
  );
}
