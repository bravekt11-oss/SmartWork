
import React, { useState, useEffect } from 'react';
import { CSKHReport, ReportStatus, FormField, UserRole } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

interface ReportFormProps {
  onReportAdded: (report: CSKHReport) => void;
  currentUser: { id: string; fullName: string; role: UserRole; lineId?: string };
  fields: FormField[];
}

const DEVICE_OPTIONS = [
  "Tingbox", "PR02", "Mpos Pro", "N31", "N33", 
  "miniSmart Pos", "SmartPos Pro", "Phần mềm"
];

export const ReportForm: React.FC<ReportFormProps> = ({ onReportAdded, currentUser, fields }) => {
  const [loading, setLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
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

  const [dynamicValues, setDynamicValues] = useState<Record<string, any>>({});

  useEffect(() => {
    const savedUrl = localStorage.getItem('gas_webhook_url');
    if (savedUrl) setWebhookUrl(savedUrl);
  }, []);

  const visibleDynamicFields = fields.filter(f => 
    f.roleScope === 'ALL' || f.roleScope === currentUser.role
  );

  const handleAiAnalysis = async () => {
    if (!formData.description.trim()) {
      alert("Vui lòng nhập mô tả trước khi phân tích!");
      return;
    }

    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Trích xuất thông tin khách hàng từ mô tả sau: "${formData.description}"`,
        config: {
          systemInstruction: "Bạn là một trợ lý thông minh giúp trích xuất thông tin từ yêu cầu hỗ trợ khách hàng. Chỉ trả về JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              merchantName: { type: Type.STRING, description: "Tên khách hàng hoặc tên cửa hàng" },
              phoneNumber: { type: Type.STRING, description: "Số điện thoại của khách hàng" }
            },
            required: ["merchantName", "phoneNumber"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      
      setFormData(prev => ({
        ...prev,
        merchantName: result.merchantName || prev.merchantName,
        phoneNumber: result.phoneNumber || prev.phoneNumber
      }));
      
      if (result.merchantName || result.phoneNumber) {
        console.log("AI Extraction success:", result);
      }
    } catch (error) {
      console.error("AI Analysis failed:", error);
      alert("Không thể phân tích nội dung bằng AI lúc này.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (webhookUrl && !webhookUrl.includes('/exec')) {
      alert("Cảnh báo: URL Webhook không hợp lệ.");
      return;
    }

    setLoading(true);
    try {
      const newReport: CSKHReport = {
        id: (Date.now() % 100000).toString(),
        timestamp: new Date().toLocaleString('vi-VN'),
        userId: currentUser.id,
        userName: currentUser.fullName,
        lineId: currentUser.lineId || 'N/A',
        ...formData,
        notes: '',
        dynamicData: dynamicValues 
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
      setDynamicValues({});
      
      alert("Đã lưu báo cáo thành công!");
    } catch (error) {
      alert("Lỗi kết nối Webhook. Vui lòng kiểm tra lại cấu hình.");
    } finally {
      setLoading(false);
    }
  };

  const labelClass = "text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 block ml-1";
  const inputClass = "w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 focus:border-indigo-500 rounded-2xl outline-none text-sm font-semibold transition-all placeholder:text-slate-400 text-slate-900";

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowConfig(!showConfig)} className="text-[10px] font-black text-slate-500 hover:text-indigo-600 uppercase transition-colors tracking-widest">
           {showConfig ? 'Đóng cấu hình' : 'Cấu hình Webhook'}
        </button>
      </div>

      {showConfig && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xl animate-in fade-in slide-in-from-top-2">
          <label className="block text-[10px] font-black text-indigo-600 uppercase mb-2 tracking-widest">URL Web App Google Apps Script</label>
          <input
            type="text"
            className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            value={webhookUrl}
            onChange={(e) => {
              setWebhookUrl(e.target.value); 
              localStorage.setItem('gas_webhook_url', e.target.value);
            }}
            placeholder="https://script.google.com/macros/s/.../exec"
          />
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-100/50 border border-white p-8">
        <div className="mb-8">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase italic">Ghi nhận <span className="text-indigo-600">Thông tin</span></h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <div className="flex justify-between items-end mb-2">
              <label className={labelClass + " mb-0"}>Mô tả chi tiết nội dung (*)</label>
              <button 
                type="button" 
                onClick={handleAiAnalysis}
                disabled={isAnalyzing || !formData.description.trim()}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                  isAnalyzing 
                  ? 'bg-slate-100 text-slate-400 animate-pulse' 
                  : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white border border-indigo-100'
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    <span>Đang phân tích...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    <span>Trích xuất AI (Autofill)</span>
                  </>
                )}
              </button>
            </div>
            <textarea 
              required 
              rows={3} 
              className={inputClass + " h-28 resize-none py-4"} 
              placeholder="Ví dụ: Chị Lan cửa hàng Bún Đậu (0912345678) báo lỗi không in được bill..." 
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Loại công việc (*)</label>
              <select required className={inputClass} value={formData.taskName} onChange={e => setFormData({...formData, taskName: e.target.value})}>
                <option value="Xử lý lỗi">Xử lý lỗi</option>
                <option value="Tư vấn hướng dẫn">Tư vấn hướng dẫn</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Kênh tiếp nhận</label>
              <select className={inputClass} value={formData.channel} onChange={e => setFormData({...formData, channel: e.target.value})}>
                <option>Zulip</option>
                <option>Zalo</option>
                <option>Hotline</option>
                <option>Email</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Tên Khách hàng (MC) (*)</label>
              <input required type="text" className={inputClass + (isAnalyzing ? " bg-indigo-50/50" : "")} placeholder="Tên MC hoặc cửa hàng..." value={formData.merchantName} onChange={e => setFormData({...formData, merchantName: e.target.value})} />
            </div>
            <div>
              <label className={labelClass}>Số điện thoại MC</label>
              <input type="tel" className={inputClass + (isAnalyzing ? " bg-indigo-50/50" : "")} placeholder="09xxx..." value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Loại thiết bị</label>
              <select className={inputClass} value={formData.deviceType} onChange={e => setFormData({...formData, deviceType: e.target.value})}>
                {DEVICE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Phân loại MC</label>
              <select className={inputClass} value={formData.merchantType} onChange={e => setFormData({...formData, merchantType: e.target.value})}>
                <option>MASS</option>
                <option>KEY</option>
              </select>
            </div>
          </div>

          {visibleDynamicFields.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Trường mở rộng (Cấu hình bởi Admin)</p>
              <div className="grid grid-cols-1 gap-4">
                {visibleDynamicFields.map(field => (
                  <div key={field.id}>
                    <label className={labelClass}>{field.label} {field.required && '(*)'}</label>
                    {field.type === 'textarea' ? (
                      <textarea 
                        required={field.required}
                        className={inputClass + " h-24 py-3 resize-none"}
                        value={dynamicValues[field.id] || ''}
                        onChange={e => setDynamicValues({...dynamicValues, [field.id]: e.target.value})}
                      />
                    ) : field.type === 'select' ? (
                      <select 
                        required={field.required}
                        className={inputClass}
                        value={dynamicValues[field.id] || ''}
                        onChange={e => setDynamicValues({...dynamicValues, [field.id]: e.target.value})}
                      >
                        <option value="">-- Chọn {field.label} --</option>
                        {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    ) : (
                      <input 
                        type={field.type}
                        required={field.required}
                        className={inputClass}
                        value={dynamicValues[field.id] || ''}
                        onChange={e => setDynamicValues({...dynamicValues, [field.id]: e.target.value})}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className={labelClass}>Trạng thái xử lý (*)</label>
            <select className={inputClass + " text-indigo-700 font-extrabold"} value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as ReportStatus})}>
              {Object.values(ReportStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-5 rounded-3xl font-black text-sm uppercase tracking-[0.2em] transition-all transform active:scale-95 shadow-xl ${
              loading ? 'bg-slate-300' : 'bg-slate-900 text-white hover:bg-indigo-600 shadow-indigo-100'
            }`}
          >
            {loading ? 'Đang gửi dữ liệu...' : 'Ghi công việc'}
          </button>
        </form>
      </div>
    </div>
  );
};
