
import React, { useState, useMemo } from 'react';
import { CSKHReport, ReportStatus } from '../types';

interface ReportListProps {
  reports: CSKHReport[];
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, status: ReportStatus, notes?: string) => void;
  onUpdateFullReport?: (report: CSKHReport) => void;
  canDelete?: boolean;
  compact?: boolean;
}

const DEVICE_OPTIONS = [
  "Tingbox", "PR02", "Mpos Pro", "N31", "N33", 
  "miniSmart Pos", "SmartPos Pro", "Phần mềm"
];

const getStatusBadgeStyle = (status: ReportStatus) => {
  switch (status) {
    case ReportStatus.DONE: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case ReportStatus.PROCESSING: return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case ReportStatus.PENDING: return 'bg-slate-100 text-slate-700 border-slate-200';
    case ReportStatus.AS_OFF: return 'bg-amber-50 text-amber-700 border-amber-200';
    case ReportStatus.AS_ON: return 'bg-sky-50 text-sky-700 border-sky-200';
    case ReportStatus.TECH_OPS: return 'bg-rose-50 text-rose-700 border-rose-200';
    default: return 'bg-slate-100';
  }
};

export const ReportList: React.FC<ReportListProps> = ({ reports, onDelete, onUpdateStatus, onUpdateFullReport, canDelete = true, compact = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('Tất cả');
  const [editingNotes, setEditingNotes] = useState<{id: string, text: string, targetStatus?: ReportStatus} | null>(null);
  const [editingReport, setEditingReport] = useState<CSKHReport | null>(null);

  const filteredReports = useMemo(() => {
    return reports.filter(report => {
      const matchesSearch = 
        report.merchantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (report.phoneNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.taskName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'Tất cả' || report.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [reports, searchTerm, filterStatus]);

  const handleStatusChangeAttempt = (id: string, currentStatus: ReportStatus, newStatus: ReportStatus) => {
    const transferStatuses = [ReportStatus.AS_OFF, ReportStatus.AS_ON, ReportStatus.TECH_OPS];
    
    if (transferStatuses.includes(newStatus)) {
      // Mở popup ghi chú và lưu lại trạng thái đích
      const report = reports.find(r => r.id === id);
      setEditingNotes({
        id, 
        text: report?.notes || '', 
        targetStatus: newStatus 
      });
    } else {
      onUpdateStatus(id, newStatus);
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingReport && onUpdateFullReport) {
      onUpdateFullReport(editingReport);
      setEditingReport(null);
    }
  };

  const labelClass = "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 block";
  const inputClass = "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:border-indigo-500 outline-none";

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase italic">
          Lịch sử <span className="text-indigo-600">Ghi nhận</span>
        </h3>
        
        <div className="flex gap-2">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Tìm kiếm khách hàng..." 
              className="pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:border-indigo-500 outline-none w-full sm:w-48 transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <select 
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-black outline-none focus:border-indigo-500 shadow-sm"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="Tất cả">Tất cả trạng thái</option>
            {Object.values(ReportStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/30 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left table-fixed min-w-[900px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest w-24 text-center">Thời gian</th>
                <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest w-48">Khách hàng (MC)</th>
                <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest w-48">Nội dung công việc</th>
                <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest w-40">Trạng thái</th>
                <th className="py-4 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Ghi chú nội bộ</th>
                <th className="py-4 px-4 w-20"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredReports.map((report) => (
                <tr key={report.id} className="hover:bg-indigo-50/30 transition-colors group">
                  <td className="py-4 px-4 text-center">
                    <div className="text-[10px] font-black text-slate-900 leading-none">{report.timestamp.split(' ')[1]}</div>
                    <div className="text-[9px] text-slate-400 font-bold mt-1 uppercase">{report.timestamp.split(',')[0]}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-extrabold text-slate-900 text-xs truncate uppercase tracking-tight" title={report.merchantName}>{report.merchantName}</div>
                    <div className="text-[10px] text-slate-500 font-bold mt-0.5">{report.phoneNumber || '--'}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="text-[10px] font-black text-indigo-700 uppercase tracking-tighter">{report.taskName}</div>
                    <div className="text-[10px] text-slate-600 font-medium truncate mt-0.5" title={report.description}>{report.description}</div>
                  </td>
                  <td className="py-4 px-4">
                    <select
                      value={report.status}
                      onChange={(e) => handleStatusChangeAttempt(report.id, report.status, e.target.value as ReportStatus)}
                      className={`text-[9px] font-black uppercase py-1 px-2 rounded-lg border outline-none cursor-pointer transition-all w-full ${getStatusBadgeStyle(report.status)}`}
                    >
                      {Object.values(ReportStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="py-4 px-4">
                    <div 
                      className="text-[10px] text-slate-700 font-bold cursor-pointer hover:bg-white border border-transparent hover:border-indigo-100 px-3 py-1.5 rounded-xl transition-all truncate bg-slate-50/50 italic"
                      onClick={() => setEditingNotes({id: report.id, text: report.notes || ''})}
                    >
                      {report.notes || 'Thêm ghi chú...'}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right space-x-2">
                    <button 
                      onClick={() => setEditingReport(report)}
                      className="text-slate-300 hover:text-indigo-600 transition-colors opacity-0 group-hover:opacity-100"
                      title="Sửa thông tin"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    {canDelete && (
                      <button onClick={() => onDelete(report.id)} className="text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100" title="Xóa">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">Không tìm thấy bản ghi nào phù hợp</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Cập nhật Ghi chú / Xác nhận chuyển bộ phận */}
      {editingNotes && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-slate-900 mb-2 uppercase italic">
              {editingNotes.targetStatus ? 'Lý do chuyển bộ phận' : 'Cập nhật Ghi chú'}
            </h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">
              {editingNotes.targetStatus ? `Xác nhận chuyển sang: ${editingNotes.targetStatus}` : 'Ghi chú nội bộ cho bản ghi này'}
            </p>
            <textarea
              autoFocus
              className="w-full h-32 p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 text-xs font-bold mb-6 resize-none"
              placeholder={editingNotes.targetStatus ? "Nhập lý do chuyển bộ phận (Bắt buộc)..." : "Nhập nội dung ghi chú nội bộ..."}
              value={editingNotes.text}
              onChange={(e) => setEditingNotes({...editingNotes, text: e.target.value})}
            />
            <div className="flex gap-3">
              <button 
                onClick={() => setEditingNotes(null)} 
                className="flex-1 py-3 text-[10px] font-black text-slate-500 uppercase tracking-widest border border-slate-200 rounded-xl"
              >
                Hủy bỏ
              </button>
              <button 
                disabled={editingNotes.targetStatus && !editingNotes.text.trim()}
                onClick={() => {
                  const statusToUpdate = editingNotes.targetStatus || reports.find(r => r.id === editingNotes.id)?.status!;
                  onUpdateStatus(editingNotes.id, statusToUpdate, editingNotes.text);
                  setEditingNotes(null);
                }}
                className={`flex-1 py-3 text-[10px] font-black text-white rounded-xl shadow-lg uppercase tracking-widest transition-all ${
                  editingNotes.targetStatus && !editingNotes.text.trim() 
                  ? 'bg-slate-300 shadow-none cursor-not-allowed' 
                  : 'bg-indigo-600 shadow-indigo-100 hover:bg-indigo-700'
                }`}
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Chỉnh sửa thông tin chi tiết */}
      {editingReport && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-2xl w-full shadow-2xl animate-in zoom-in-95 duration-200 my-8">
            <h3 className="text-2xl font-black text-slate-900 mb-6 uppercase italic">Chỉnh sửa <span className="text-indigo-600">Thông tin</span></h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Loại công việc</label>
                  <select className={inputClass} value={editingReport.taskName} onChange={e => setEditingReport({...editingReport, taskName: e.target.value})}>
                    <option value="Xử lý lỗi">Xử lý lỗi</option>
                    <option value="Tư vấn hướng dẫn">Tư vấn hướng dẫn</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Kênh tiếp nhận</label>
                  <select className={inputClass} value={editingReport.channel} onChange={e => setEditingReport({...editingReport, channel: e.target.value})}>
                    <option>Zulip</option>
                    <option>Zalo</option>
                    <option>Hotline</option>
                    <option>Email</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Tên Khách hàng (MC)</label>
                  <input type="text" className={inputClass} value={editingReport.merchantName} onChange={e => setEditingReport({...editingReport, merchantName: e.target.value})} />
                </div>
                <div>
                  <label className={labelClass}>Số điện thoại MC</label>
                  <input type="tel" className={inputClass} value={editingReport.phoneNumber} onChange={e => setEditingReport({...editingReport, phoneNumber: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Loại thiết bị</label>
                  <select className={inputClass} value={editingReport.deviceType} onChange={e => setEditingReport({...editingReport, deviceType: e.target.value})}>
                    {DEVICE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Phân loại MC</label>
                  <select className={inputClass} value={editingReport.merchantType} onChange={e => setEditingReport({...editingReport, merchantType: e.target.value})}>
                    <option>MASS</option>
                    <option>KEY</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Mô tả nội dung</label>
                <textarea rows={3} className={inputClass + " resize-none h-24"} value={editingReport.description} onChange={e => setEditingReport({...editingReport, description: e.target.value})} />
              </div>

              <div>
                <label className={labelClass}>Ghi chú nội bộ</label>
                <textarea rows={2} className={inputClass + " resize-none h-16"} value={editingReport.notes} onChange={e => setEditingReport({...editingReport, notes: e.target.value})} />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setEditingReport(null)} className="flex-1 py-3 text-[10px] font-black text-slate-500 uppercase tracking-widest border border-slate-200 rounded-xl">Hủy bỏ</button>
                <button 
                  type="submit"
                  className="flex-1 py-3 text-[10px] font-black text-white bg-indigo-600 rounded-xl shadow-lg shadow-indigo-100 uppercase tracking-widest"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
