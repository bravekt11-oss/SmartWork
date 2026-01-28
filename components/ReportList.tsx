
import React, { useState, useMemo } from 'react';
import { CSKHReport, ReportStatus } from '../types';

interface ReportListProps {
  reports: CSKHReport[];
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, status: ReportStatus, notes?: string) => void;
}

const getStatusBadgeStyle = (status: ReportStatus) => {
  switch (status) {
    case ReportStatus.DONE: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case ReportStatus.PROCESSING: return 'bg-indigo-100 text-indigo-700 border-indigo-200';
    case ReportStatus.PENDING: return 'bg-slate-100 text-slate-600 border-slate-200';
    default: return 'bg-slate-100';
  }
};

export const ReportList: React.FC<ReportListProps> = ({ reports, onDelete, onUpdateStatus }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [editingNotes, setEditingNotes] = useState<{id: string, text: string} | null>(null);

  const filteredReports = useMemo(() => {
    return reports.filter(report => {
      const matchesSearch = 
        report.merchantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (report.phoneNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (report.merchantEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (report.transactionId || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.taskName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'All' || report.status === filterStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [reports, searchTerm, filterStatus]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">Danh sách công việc</h2>
          <p className="text-sm text-slate-500 font-medium">Lịch sử và ghi chú cập nhật</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Tìm kiếm..." 
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-full sm:w-64 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          
          <select 
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">Tất cả trạng thái</option>
            {Object.values(ReportStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">STT</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Merchant & Liên hệ</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Công việc</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Trạng thái</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Ghi chú xử lý</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredReports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="py-4 px-6">
                    <div className="text-xs font-bold text-slate-400">#{report.id}</div>
                    <div className="text-[10px] text-slate-300 whitespace-nowrap">{report.timestamp.split(',')[0]}</div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-bold text-slate-800 text-sm">{report.merchantName}</div>
                    <div className="text-[10px] text-slate-500 font-medium">{report.phoneNumber || 'Không có SĐT'}</div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                      <span className="bg-indigo-50 text-indigo-600 px-1 rounded font-bold">{report.deviceType}</span>
                      <span>•</span>
                      <span>{report.merchantType}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-xs font-bold text-indigo-600 uppercase">{report.taskName}</div>
                    <div className="text-[10px] text-slate-400 line-clamp-1 max-w-[150px]">{report.description}</div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                       <select
                        value={report.status}
                        onChange={(e) => onUpdateStatus(report.id, e.target.value as ReportStatus)}
                        className={`text-[10px] font-bold uppercase py-1 px-2 rounded-lg border outline-none transition-all cursor-pointer ${getStatusBadgeStyle(report.status)}`}
                      >
                        {Object.values(ReportStatus).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div 
                      className="text-[11px] text-slate-600 cursor-pointer hover:bg-slate-100 p-1 rounded italic min-h-[1.5rem]"
                      onClick={() => setEditingNotes({id: report.id, text: report.notes || ''})}
                    >
                      {report.notes || 'Nhấn để thêm ghi chú...'}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button 
                      onClick={() => onDelete(report.id)}
                      className="p-2 text-slate-300 hover:text-rose-500 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingNotes && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tight">Cập nhật ghi chú</h3>
            <p className="text-xs text-slate-400 mb-6">Thông tin này sẽ được lưu cùng với trạng thái của công việc.</p>
            <textarea
              autoFocus
              className="w-full h-32 p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 text-sm mb-6 resize-none"
              placeholder="Nhập ghi chú chi tiết..."
              value={editingNotes.text}
              onChange={(e) => setEditingNotes({...editingNotes, text: e.target.value})}
            />
            <div className="flex gap-3">
              <button 
                onClick={() => setEditingNotes(null)}
                className="flex-1 py-3 text-sm font-bold text-slate-500 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all"
              >
                HỦY
              </button>
              <button 
                onClick={() => {
                  const r = reports.find(rep => rep.id === editingNotes.id);
                  if (r) onUpdateStatus(r.id, r.status, editingNotes.text);
                  setEditingNotes(null);
                }}
                className="flex-1 py-3 text-sm font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
              >
                LƯU GHI CHÚ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
