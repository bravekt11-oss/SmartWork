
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
    const dailyMap: Record<string, number> = {};
    const errorMap: Record<string, number> = {};
    const deviceMap: Record<string, number> = {};
    let totalKpiPoints = 0;

    reports.forEach(r => {
      const dateKey = r.timestamp.split(',')[0].trim();
      dailyMap[dateKey] = (dailyMap[dateKey] || 0) + 1;
      
      if (r.taskName === 'Xử lý lỗi') {
        const descWords = r.description.split(' ').slice(0, 3).join(' ');
        if (descWords) {
          errorMap[descWords] = (errorMap[descWords] || 0) + 1;
        }
      }

      deviceMap[r.deviceType] = (deviceMap[r.deviceType] || 0) + 1;

      // KPI Point Logic: Hoàn thành 1đ, Chuyển bộ phận (AS, KT-VH) 2đ
      if (r.status === ReportStatus.DONE) {
        totalKpiPoints += 1;
      } else if (
        r.status === ReportStatus.AS_OFF || 
        r.status === ReportStatus.AS_ON || 
        r.status === ReportStatus.TECH_OPS
      ) {
        totalKpiPoints += 2;
      }
    });

    const trendData = Object.entries(dailyMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());

    const errorData = Object.entries(errorMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    const deviceData = Object.entries(deviceMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return { trendData, errorData, deviceData, totalKpiPoints };
  }, [reports]);

  const filteredTrend = useMemo(() => {
    if (period === 'Ngày') return stats.trendData.slice(-1);
    if (period === 'Tuần') return stats.trendData.slice(-7);
    return stats.trendData.slice(-30);
  }, [stats.trendData, period]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Phân tích <span className="text-indigo-600">Vận hành</span></h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Hệ thống phân tích dữ liệu hiệu suất CSKH</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          {(['Ngày', 'Tuần', 'Tháng'] as TimePeriod[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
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
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hiệu suất xử lý theo thời gian</h3>
            <span className="text-[9px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-black border border-emerald-100 uppercase tracking-tighter animate-pulse">Trực tiếp</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 800, fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 800, fill: '#94a3b8'}} />
                <Tooltip 
                  formatter={(value: any) => [value, 'Số lượng']}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold'}}
                />
                <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={5} dot={{r: 6, fill: '#6366f1', strokeWidth: 3, stroke: '#fff'}} activeDot={{r: 8, strokeWidth: 0}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-slate-200 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
          <div className="relative z-10">
            <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-6">Chỉ số Hiệu suất Chính (KPI)</h3>
            <div className="space-y-8">
              <div>
                <p className="text-5xl font-black tracking-tighter text-indigo-400">{stats.totalKpiPoints}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Tổng điểm KPI tích lũy</p>
                <p className="text-[8px] text-slate-500 mt-1 italic tracking-tight">* Hoàn thành: 1đ | Chuyển bộ phận: 2đ</p>
              </div>
              <div>
                <p className="text-4xl font-black tracking-tighter text-white">{reports.length}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Tổng số yêu cầu tiếp nhận</p>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-white/5 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div>
                <p className="text-lg font-black italic">Tăng trưởng +12%</p>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">So với chu kỳ trước</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Danh sách <span className="text-indigo-600">Lỗi thường gặp nhất</span></h3>
            <span className="text-[9px] font-black text-slate-400">XẾP HẠNG TOP 10</span>
          </div>
          <div className="space-y-3 custom-scrollbar overflow-y-auto pr-2 max-h-[500px]">
            {stats.errorData.length > 0 ? stats.errorData.map((err, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100/50 hover:bg-indigo-50 transition-colors group">
                <div className="flex items-center gap-4">
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-[10px] shadow-sm ${
                    idx < 3 ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400 border border-slate-100'
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-black text-slate-700 capitalize leading-tight group-hover:text-indigo-700 transition-colors">{err.name}...</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5 tracking-tighter">Phân loại lỗi hệ thống</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-slate-900">{err.value}</span>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">Lần xuất hiện</p>
                </div>
              </div>
            )) : (
              <div className="py-20 text-center">
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                   <svg className="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Chưa có dữ liệu lỗi được ghi nhận</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8 italic">Phân bổ <span className="text-indigo-600">Theo thiết bị</span></h3>
          <div className="flex-1 min-h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.deviceData} layout="vertical" barSize={20}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 800, fill: '#64748b'}} width={100} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}} 
                  formatter={(value: any) => [value, 'Số lượng']}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold'}}
                />
                <Bar dataKey="value" radius={[0, 10, 10, 0]}>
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
