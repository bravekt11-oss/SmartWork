
import React, { useState } from 'react';
import { User, FormField, UserRole } from '../types';

interface AdminSettingsProps {
  users: User[];
  setUsers: (users: User[]) => void;
  fields: FormField[];
  setFields: (fields: FormField[]) => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ users, setUsers, fields, setFields }) => {
  const [activeSubTab, setActiveSubTab] = useState<'users' | 'forms'>('users');
  const [isAddingField, setIsAddingField] = useState(false);
  const [newField, setNewField] = useState<Partial<FormField>>({ type: 'text', required: true, roleScope: 'ALL', options: [] });
  const [optionInput, setOptionInput] = useState('');

  const handleAddField = () => {
    if (!newField.label) return;
    const field: FormField = {
      id: 'field_' + Date.now(),
      label: newField.label,
      type: newField.type as any,
      required: !!newField.required,
      roleScope: newField.roleScope as any,
      options: newField.type === 'select' ? newField.options : undefined
    };
    setFields([...fields, field]);
    setIsAddingField(false);
    setNewField({ type: 'text', required: true, roleScope: 'ALL', options: [] });
  };

  const addOption = () => {
    if (!optionInput.trim()) return;
    setNewField({ ...newField, options: [...(newField.options || []), optionInput.trim()] });
    setOptionInput('');
  };

  const inputClass = "w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl text-sm font-bold outline-none focus:border-indigo-500 text-slate-900";
  const labelClass = "text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 block";

  return (
    <div className="space-y-8">
      <div className="flex space-x-8 border-b border-slate-200 pb-4">
        <button onClick={() => setActiveSubTab('users')} className={`text-xs font-black uppercase tracking-widest transition-all ${activeSubTab === 'users' ? 'text-indigo-600 border-b-2 border-indigo-600 pb-1' : 'text-slate-400 hover:text-slate-600'}`}>Quản lý Nhân sự</button>
        <button onClick={() => setActiveSubTab('forms')} className={`text-xs font-black uppercase tracking-widest transition-all ${activeSubTab === 'forms' ? 'text-indigo-600 border-b-2 border-indigo-600 pb-1' : 'text-slate-400 hover:text-slate-600'}`}>Thiết kế Form báo cáo</button>
      </div>

      {activeSubTab === 'users' && (
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 p-8">
          <h3 className="text-lg font-black text-slate-900 mb-6 uppercase italic">Cơ sở dữ liệu <span className="text-indigo-600">Nhân sự</span></h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-4 px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">Họ và Tên</th>
                  <th className="py-4 px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">Tên đăng nhập</th>
                  <th className="py-4 px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">Vai trò</th>
                  <th className="py-4 px-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">Mã Line</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map(u => (
                  <tr key={u.id}>
                    <td className="py-4 px-2 text-sm font-extrabold text-slate-900">{u.fullName}</td>
                    <td className="py-4 px-2 text-xs font-bold text-slate-500">@{u.username}</td>
                    <td className="py-4 px-2">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded border uppercase ${u.role === 'ADMIN' ? 'border-purple-200 text-purple-600 bg-purple-50' : 'border-slate-200 text-slate-600'}`}>{u.role}</span>
                    </td>
                    <td className="py-4 px-2 text-xs font-bold text-slate-700">{u.lineId || '--'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'forms' && (
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 p-10">
          <div className="mb-10">
            <h3 className="text-2xl font-black text-slate-900 uppercase italic mb-2">Kiến trúc sư <span className="text-indigo-600">Hệ thống Form</span></h3>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Cấu hình các trường dữ liệu động cho nhân viên nhập liệu</p>
          </div>

          <div className="space-y-4 mb-8">
            {fields.map((f, idx) => (
              <div key={f.id} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 group">
                <div className="flex items-center space-x-4">
                   <span className="text-[10px] font-black text-slate-400">0{idx+1}</span>
                   <div>
                     <p className="text-xs font-black text-slate-800">{f.label}</p>
                     <div className="flex items-center space-x-3 mt-1">
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">{f.type}</span>
                        <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 uppercase tracking-tighter">PHẠM VI: {f.roleScope}</span>
                     </div>
                   </div>
                </div>
                <button onClick={() => setFields(fields.filter(field => field.id !== f.id))} className="text-slate-300 hover:text-rose-500 p-2 rounded-xl transition-all">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ))}
          </div>

          {!isAddingField ? (
            <button onClick={() => setIsAddingField(true)} className="w-full py-5 border-2 border-dashed border-slate-200 rounded-3xl text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] hover:border-indigo-500 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all">+ Thêm trường dữ liệu mới</button>
          ) : (
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 space-y-6 animate-in slide-in-from-top-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>Tên nhãn hiển thị</label>
                  <input className={inputClass} placeholder="VD: Mã bưu cục" value={newField.label || ''} onChange={e => setNewField({...newField, label: e.target.value})} />
                </div>
                <div>
                  <label className={labelClass}>Kiểu dữ liệu</label>
                  <select className={inputClass} value={newField.type} onChange={e => setNewField({...newField, type: e.target.value as any})}>
                    <option value="text">VĂN BẢN (TEXT)</option>
                    <option value="number">SỐ (NUMBER)</option>
                    <option value="select">LỰA CHỌN (SELECT)</option>
                    <option value="textarea">VĂN BẢN DÀI (TEXTAREA)</option>
                  </select>
                </div>
              </div>

              {newField.type === 'select' && (
                <div className="bg-white p-4 rounded-2xl border border-slate-100 space-y-4">
                  <label className={labelClass}>Các tùy chọn (Dành cho Select)</label>
                  <div className="flex gap-2">
                    <input 
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold" 
                      placeholder="Nhập một tùy chọn..." 
                      value={optionInput}
                      onChange={(e) => setOptionInput(e.target.value)}
                    />
                    <button onClick={addOption} className="px-4 py-2 bg-indigo-600 text-white text-[10px] font-black rounded-lg uppercase">Thêm</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {newField.options?.map((opt, idx) => (
                      <span key={idx} className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md text-[10px] font-bold border border-slate-200 flex items-center gap-1">
                        {opt}
                        <button onClick={() => setNewField({...newField, options: newField.options?.filter((_, i) => i !== idx)})} className="text-slate-400 hover:text-rose-500">×</button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className={labelClass}>Vai trò hiển thị (Ai được phép nhập?)</label>
                <select className={inputClass} value={newField.roleScope} onChange={e => setNewField({...newField, roleScope: e.target.value as any})}>
                  <option value="ALL">TẤT CẢ VAI TRÒ</option>
                  <option value="ADMIN">CHỈ QUẢN TRỊ VIÊN</option>
                  <option value="MANAGER">CHỈ TRƯỞNG NHÓM</option>
                  <option value="EMPLOYEE">CHỈ NHÂN VIÊN</option>
                </select>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setIsAddingField(false)} className="flex-1 py-4 text-xs font-black text-slate-600 bg-white border border-slate-200 rounded-2xl uppercase tracking-widest">Hủy bỏ</button>
                <button onClick={handleAddField} className="flex-1 py-4 text-xs font-black text-white bg-indigo-600 rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-200 uppercase tracking-widest">Xác nhận tạo</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
