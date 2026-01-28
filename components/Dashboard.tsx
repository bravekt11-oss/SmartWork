
import React, { useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  XAxis, YAxis, CartesianGrid,
  AreaChart, Area
} from 'recharts';
import { CSKHReport, ReportStatus } from '../types';

interface DashboardProps {
  reports: CSKHReport[];
}

const COLORS = {
  Done: '#10b981',
  Processing: '#6366f1',
  Pending: '#94a3b8',
};

export const Dashboard: React.FC<DashboardProps> = ({ reports }) => {
  const stats = useMemo(() => {
    const statusMap: Record<string, number> = {};
    const trendMap: Record<string, number> = {};

    reports.forEach(r => {
      statusMap[r.status] = (statusMap[r.status] || 0) + 1;
      const dateKey = r.timestamp.split(' ')[0];
      trendMap[dateKey] = (trendMap[dateKey] || 0) + 1;
    });

    const statusData = Object.entries(statusMap).map(([name, value]) => ({ name, value }));
    const trendData = Object.entries(trendMap)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7);

    const doneCount = statusMap[ReportStatus.DONE] || 0;
    const successRate = reports.length > 0 ? Math.round((doneCount / reports.length) * 100) : 0;

    return { statusData, trendData, successRate };
  }, [reports]);

  if (reports.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
        <h3 className="text-lg font-semibold text-slate-600">Đang chờ dữ liệu báo cáo...</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase mb-1">Tổng bản ghi</p>
          <h4 className="text-3xl font-black text-slate-800">{reports.length}</h4>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase mb-1">Tỷ lệ hoàn thành</p>
          <div className="flex items-end justify-between">
            <h4 className="text-3xl font-black text-indigo-600">{stats.successRate}%</h4>
            <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-indigo-500" style={{ width: `${stats.successRate}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6">Lưu lượng báo cáo</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trendData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis hide />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6">Trạng thái xử lý</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {stats.statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.name === 'Hoàn thành' ? 'Done' : entry.name === 'Đang xử lý' ? 'Processing' : 'Pending'] || '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {stats.statusData.map((s) => (
              <div key={s.name} className="flex items-center space-x-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase">{s.name}: {s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
