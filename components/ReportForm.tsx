
import React, { useState, useEffect } from 'react';
import { CSKHReport, ReportStatus } from '../types';

interface ReportFormProps {
  onReportAdded: (report: CSKHReport) => void;
}

const DEVICE_OPTIONS = [
  "Tingbox", "PR02", "Mpos Pro", "N31", "N33", 
  "miniSmart Pos", "SmartPos Pro", "Phần mềm"
];

export const ReportForm: React.FC<ReportFormProps> = ({ onReportAdded }) => {
  const [loading, setLoading] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  
  const [formData, setFormData] = useState({
    taskName: 'Xử lý lỗi',
    merchantName: '',
    merchantEmail: '',
    phoneNumber: '',
    deviceType: DEVICE_OPTIONS[0],
    merchantType: 'MASS',
    transactionId: '',
    description: '',
    transactionValue: '',
    channel: 'Zulip',
    status: ReportStatus.PENDING
  });

  useEffect(() => {
    const savedUrl = localStorage.getItem('gas_webhook_url');
    if (savedUrl) setWebhookUrl(savedUrl);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (webhookUrl && !webhookUrl.includes('/exec')) {
      alert("Cảnh báo: URL Webhook không hợp lệ. Vui lòng kiểm tra lại Deployment.");
      return;
    }

    setLoading(true);
    try {
      const newReport: CSKHReport = {
        id: (Date.now() % 100000).toString(), // Dùng timestamp nhỏ để làm ID STT duy nhất
        timestamp: new Date().toLocaleString('vi-VN'),
        ...formData,
        notes: '' // Mặc định ghi chú trống khi tạo mới
      };

      if (webhookUrl) {
        await fetch(webhookUrl, {
          method: 'POST',
          mode: 'no-cors', 
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify(newReport)
        });
      }

      onReportAdded(newReport);
      setFormData({ 
        taskName: 'Xử lý lỗi', merchantName: '', merchantEmail: '', phoneNumber: '', deviceType: DEVICE_OPTIONS[0], 
        merchantType: 'MASS', transactionId: '', description: '', transactionValue: '', 
        channel: 'Zulip', status: ReportStatus.PENDING 
      });
      alert("Đã lưu và đồng bộ Google Sheet thành công!");
      
    } catch (error) {
      console.error(error);
      alert("Lỗi kết nối. Vui lòng kiểm tra URL Webhook.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowConfig(!showConfig)} className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 uppercase transition-colors">
           Cấu hình kết nối {showConfig ? '▲' : '▼'}
        </button>
      </div>

      {showConfig && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 shadow-sm animate-in fade-in slide-in-from-top-2">
          <label className="block text-[10px] font-bold text-indigo-400 uppercase mb-2 tracking-widest">Google Apps Script Web App URL</label>
          <input
            type="text"
            className="w-full px-3 py-2 text-xs bg-white border border-indigo-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            value={webhookUrl}
            onChange={(e) => {
              setWebhookUrl(e.target.value); 
              localStorage.setItem('gas_webhook_url', e.target.value);
            }}
            placeholder="https://script.google.com/macros/s/.../exec"
          />
        </div>
      )}

      <div className="bg-white rounded-[2rem] shadow-2xl shadow-indigo-100 border border-slate-100 p-8">
        <div className="mb-8">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Nhập báo cáo mới</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tên công việc (*)</label>
              <select 
                required 
                className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-medium transition-all" 
                value={formData.taskName} 
                onChange={e => setFormData({...formData, taskName: e.target.value})}
              >
                <option value="Xử lý lỗi">Xử lý lỗi</option>
                <option value="Tư vấn hướng dẫn">Tư vấn hướng dẫn</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Kênh tiếp nhận</label>
              <select className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-medium" value={formData.channel} onChange={e => setFormData({...formData, channel: e.target.value})}>
                <option>Zulip</option>
                <option>Zalo</option>
                <option>Phone</option>
                <option>Email</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tên MC (*)</label>
              <input required type="text" className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-medium" placeholder="Tên Merchant..." value={formData.merchantName} onChange={e => setFormData({...formData, merchantName: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Số điện thoại MC</label>
              <input type="tel" className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-medium" placeholder="09xxx..." value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email MC</label>
            <input type="email" className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-medium" placeholder="mc@email.com" value={formData.merchantEmail} onChange={e => setFormData({...formData, merchantEmail: e.target.value})} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Loại thiết bị</label>
              <select 
                className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-medium" 
                value={formData.deviceType} 
                onChange={e => setFormData({...formData, deviceType: e.target.value})}
              >
                {DEVICE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Loại MC</label>
              <select className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-medium" value={formData.merchantType} onChange={e => setFormData({...formData, merchantType: e.target.value})}>
                <option>MASS</option>
                <option>VIP</option>
                <option>CHAIN</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID Giao dịch</label>
              <input type="text" className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-medium" placeholder="Mã TXN..." value={formData.transactionId} onChange={e => setFormData({...formData, transactionId: e.target.value})} />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Giá trị (VNĐ)</label>
              <input type="number" className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-medium" placeholder="0" value={formData.transactionValue} onChange={e => setFormData({...formData, transactionValue: e.target.value})} />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mô tả chi tiết (*)</label>
            <textarea required rows={3} className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-medium resize-none" placeholder="..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Trạng thái xử lý (*)</label>
            <select className="w-full px-4 py-2.5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none text-sm font-black" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as ReportStatus})}>
              <option value={ReportStatus.PENDING}>Chờ xử lý</option>
              <option value={ReportStatus.PROCESSING}>Đang xử lý</option>
              <option value={ReportStatus.DONE}>Hoàn thành</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-2xl font-black text-white transition-all transform active:scale-95 shadow-xl ${
              loading ? 'bg-slate-400' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200 hover:-translate-y-1'
            }`}
          >
            {loading ? 'ĐANG GỬI...' : 'LƯU & ĐẨY GOOGLE SHEET'}
          </button>
        </form>
      </div>
    </div>
  );
};
