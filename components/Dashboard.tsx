
import React, { useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  XAxis, AreaChart, Area
} from 'recharts';
import { CSKHReport, ReportStatus } from '../types';

interface DashboardProps {
  reports: CSKHReport[];
}

const COLORS = {
  Done: '#10b981',
  Processing: '#6366f1',
  Pending: '#94a3b8',
  AsOff: '#f59e0b',
  AsOn: '#0ea5e9',
  TechOps: '#f43f5e',
};

const getStatusColor = (name: string) => {
  switch (name) {
    case ReportStatus.DONE: return COLORS.Done;
    case ReportStatus.PROCESSING: return COLORS.Processing;
    case ReportStatus.PENDING: return COLORS.Pending;
    case ReportStatus.AS_OFF: return COLORS.AsOff;
    case ReportStatus.AS_ON: return COLORS.AsOn;
    case ReportStatus.TECH_OPS: return COLORS.TechOps;
    default: return '#94a3b8';
  }
};

export const Dashboard: React.FC<DashboardProps> = ({ reports }) => {
  const stats = useMemo(() => {
    const statusMap: Record<string, number> = {};
    const trendMap: Record<string, number> = {};
    let totalKpiPoints = 0;

    reports.forEach(r => {
      statusMap[r.status] = (statusMap[r.status] || 0) + 1;
      const dateKey = r.timestamp.split(' ')[0];
      trendMap[dateKey] = (trendMap[dateKey] || 0) + 1;

      // Logic tính điểm KPI: Hoàn thành 1đ, Chuyển bộ phận (AS, KT-VH) 2đ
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

    const statusData = Object.entries(statusMap).map(([name, value]) => ({ name, value }));
    const trendData = Object.entries(trendMap)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7);

    const pendingCount = statusMap[ReportStatus.PENDING] || 0;
    const processingCount = statusMap[ReportStatus.PROCESSING] || 0;
    const handledCount = reports.length - (pendingCount + processingCount);
    const successRate = reports.length > 0 ? Math.round((handledCount / reports.length) * 100) : 0;

    return { statusData, trendData, successRate, totalKpiPoints };
  }, [reports]);

  if (reports.length === 0) {
    return (
      <div className="bg-white rounded-[2rem] border border-slate-200 p-8 text-center shadow-sm">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest italic">Đang chờ dữ liệu vận hành...</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-[1.8rem] border border-slate-200 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Bản ghi hệ thống</p>
            <h4 className="text-3xl font-black text-slate-900 leading-none">{reports.length}</h4>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[1.8rem] border border-indigo-100 shadow-sm flex items-center justify-between transition-all hover:shadow-md bg-gradient-to-br from-white to-indigo-50/30">
          <div>
            <p className="text-[10px] font-black text-indigo-400 uppercase mb-1">Điểm KPI Tích lũy</p>
            <h4 className="text-3xl font-black text-indigo-600 leading-none">{stats.totalKpiPoints}</h4>
            <div className="flex gap-2 mt-2">
              <span className="text-[8px] font-bold bg-emerald-100 text-emerald-700 px-1 rounded">Done: 1đ</span>
              <span className="text-[8px] font-bold bg-amber-100 text-amber-700 px-1 rounded">Trans: 2đ</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[1.8rem] border border-slate-200 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Tỷ lệ Hoàn thành</p>
            <h4 className="text-3xl font-black text-slate-900 leading-none">{stats.successRate}%</h4>
          </div>
          <div className="w-16 h-16 relative">
             <svg className="w-full h-full transform -rotate-90">
               <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-100" />
               <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray={176} strokeDashoffset={176 - (176 * stats.successRate) / 100} className="text-emerald-500 transition-all duration-1000" />
             </svg>
             <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[10px] font-black text-emerald-600">{stats.successRate}%</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-[1.8rem] border border-slate-200 p-6 shadow-sm">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Sản lượng theo ngày</h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trendData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" hide />
                <Tooltip 
                  formatter={(value: any) => [value, 'Số lượng']}
                  contentStyle={{ borderRadius: '12px', fontSize: '10px', fontWeight: 'bold' }} 
                />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-[1.8rem] border border-slate-200 p-6 shadow-sm flex items-center">
          <div className="w-1/2 h-32">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={45}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getStatusColor(entry.name as ReportStatus)} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => [value, 'Số lượng']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="w-1/2 space-y-1">
            {stats.statusData.map((s) => (
              <div key={s.name} className="flex items-center justify-between group">
                <div className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getStatusColor(s.name as ReportStatus) }}></span>
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-tighter truncate w-20">{s.name}</span>
                </div>
                <span className="text-[10px] font-black text-slate-900">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
