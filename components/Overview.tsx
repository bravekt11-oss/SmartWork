
import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, Cell
} from 'recharts';
import { CSKHReport, ReportStatus } from '../types';

interface OverviewProps {
  reports: CSKHReport[];
}

type TimePeriod = 'Ngày' | 'Tuần' | 'Tháng';

export const Overview: React.FC<OverviewProps> = ({ reports }) => {
  const [period, setPeriod] = useState<TimePeriod>('Tuần');

  const stats = useMemo(() => {
    // Group by Date for trend
    const dailyMap: Record<string, number> = {};
    const errorMap: Record<string, number> = {};
    const deviceMap: Record<string, number> = {};

    reports.forEach(r => {
      const dateKey = r.timestamp.split(',')[0].trim();
      dailyMap[dateKey] = (dailyMap[dateKey] || 0) + 1;
      
      // Error analysis
      if (r.taskName === 'Xử lý lỗi') {
        const descWords = r.description.split(' ').slice(0, 2).join(' ');
        errorMap[descWords] = (errorMap[descWords] || 0) + 1;
      }

      deviceMap[r.deviceType] = (deviceMap[r.deviceType] || 0) + 1;
    });

    const trendData = Object.entries(dailyMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());

    const errorData = Object.entries(errorMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const deviceData = Object.entries(deviceMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return { trendData, errorData, deviceData };
  }, [reports]);

  const filteredTrend = useMemo(() => {
    if (period === 'Ngày') return stats.trendData.slice(-1);
    if (period === 'Tuần') return stats.trendData.slice(-7);
    return stats.trendData.slice(-30);
  }, [stats.trendData, period]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">Báo cáo tổng quan</h2>
          <p className="text-sm text-slate-500 font-medium">Số liệu thống kê xử lý công việc hệ thống</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          {(['Ngày', 'Tuần', 'Tháng'] as TimePeriod[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                period === p ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest">Hiệu suất theo thời gian</h3>
            <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full font-bold">LIVE UPDATE</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={4} dot={{r: 6, fill: '#6366f1', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 8}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-200 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-indigo-200 uppercase tracking-widest mb-4">Chỉ số nổi bật ({period})</h3>
            <div className="space-y-6">
              <div>
                <p className="text-3xl font-black">{reports.length}</p>
                <p className="text-xs text-indigo-200">Tổng công việc đã tiếp nhận</p>
              </div>
              <div>
                <p className="text-3xl font-black">{reports.filter(r => r.status === ReportStatus.DONE).length}</p>
                <p className="text-xs text-indigo-200">Công việc hoàn thành</p>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-indigo-500/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div>
                <p className="text-lg font-bold">Tăng 12%</p>
                <p className="text-[10px] text-indigo-200">So với kỳ trước</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-8">Top lỗi thường xuyên xảy ra</h3>
          <div className="space-y-4">
            {stats.errorData.length > 0 ? stats.errorData.map((err, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">{idx + 1}</span>
                  <p className="text-sm font-bold text-slate-700 capitalize">{err.name}...</p>
                </div>
                <span className="text-xs font-black text-slate-400">{err.value} lần</span>
              </div>
            )) : <p className="text-center text-slate-400 py-10 text-xs">Chưa ghi nhận dữ liệu lỗi.</p>}
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-8">Phân bổ theo thiết bị</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.deviceData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b'}} width={100} />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {stats.deviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#c7d2fe'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
