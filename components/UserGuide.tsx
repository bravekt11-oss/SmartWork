
import React from 'react';

export const UserGuide: React.FC = () => {
  const steps = [
    {
      title: "1. Nhập liệu (Input)",
      desc: "Truy cập tab Bàn làm việc, điền thông tin vào Form. Các trường có dấu (*) là bắt buộc.",
      icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
    },
    {
      title: "2. Đồng bộ (Sync)",
      desc: "Nhấn 'Gửi báo cáo'. Dữ liệu sẽ tự động đẩy lên Google Sheets và lưu vào lịch sử tại chỗ.",
      icon: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
    },
    {
      title: "3. Cập nhật (Update)",
      desc: "Theo dõi bảng lịch sử bên phải để cập nhật trạng thái hoặc thêm ghi chú nội bộ khi cần.",
      icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
    }
  ];

  const statusGuides = [
    { label: "Chờ xử lý", color: "bg-slate-100 text-slate-700", desc: "Yêu cầu mới tiếp nhận từ khách hàng, chưa có nhân sự nhận ca." },
    { label: "Đang xử lý", color: "bg-indigo-100 text-indigo-700", desc: "Nhân viên đang trong quá trình kiểm tra hoặc trao đổi với bộ phận kỹ thuật." },
    { label: "Hoàn thành", color: "bg-emerald-100 text-emerald-700", desc: "Vấn đề đã được xử lý xong, khách hàng đã xác nhận hoạt động bình thường." },
    { label: "Chuyển AS OFF", color: "bg-amber-100 text-amber-700", desc: "Chuyển yêu cầu tạm dừng dịch vụ sang bộ phận vận hành (Account Specialist)." },
    { label: "Chuyển AS ON", color: "bg-sky-100 text-sky-700", desc: "Yêu cầu tái kích hoạt dịch vụ cho khách hàng sang bộ phận AS." },
    { label: "Chuyển KT-VH", color: "bg-rose-100 text-rose-700", desc: "Yêu cầu phối hợp kỹ thuật hoặc xử lý vận hành hệ thống tầng sâu." }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">
          Cẩm nang <span className="text-indigo-600">Vận hành</span>
        </h2>
        <p className="text-slate-600 font-bold uppercase tracking-[0.2em] text-xs">Hướng dẫn sử dụng hệ thống SmartCSKH Pro</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {steps.map((step, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-transform duration-300">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-indigo-200">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={step.icon} />
              </svg>
            </div>
            <h4 className="text-lg font-black text-slate-900 mb-2 uppercase tracking-tight">{step.title}</h4>
            <p className="text-sm text-slate-600 font-medium leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-[3rem] p-10 md:p-16 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="relative z-10">
          <h3 className="text-2xl font-black mb-10 uppercase italic tracking-tight">Từ điển <span className="text-indigo-400">Trạng thái xử lý</span></h3>
          <div className="space-y-6">
            {statusGuides.map((status, i) => (
              <div key={i} className="flex items-start gap-6 group">
                <div className={`shrink-0 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 ${status.color}`}>
                  {status.label}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">{status.label}</p>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">{status.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-emerald-50 border-2 border-emerald-100 rounded-[2.5rem] p-8">
          <h4 className="text-emerald-800 font-black uppercase text-xs tracking-widest mb-4 flex items-center">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
            Mẹo xử lý nhanh
          </h4>
          <ul className="space-y-3 text-sm text-emerald-900 font-semibold leading-snug">
            <li>• Sử dụng phím <b>Tab</b> để di chuyển nhanh giữa các ô nhập liệu trong Form.</li>
            <li>• Nhấn vào ô <b>Ghi chú</b> trong bảng lịch sử để mở nhanh cửa sổ cập nhật thông tin.</li>
            <li>• Tìm kiếm Khách hàng bằng <b>Số điện thoại</b> hoặc <b>ID Giao dịch</b> để có kết quả chính xác nhất.</li>
          </ul>
        </div>
        <div className="bg-amber-50 border-2 border-amber-100 rounded-[2.5rem] p-8">
          <h4 className="text-amber-800 font-black uppercase text-xs tracking-widest mb-4 flex items-center">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
            Lưu ý quan trọng
          </h4>
          <ul className="space-y-3 text-sm text-amber-900 font-semibold leading-snug">
            <li>• Tránh làm mới trang (F5) khi đang nhập dở Form để không bị mất dữ liệu.</li>
            <li>• Kiểm tra kỹ <b>Webhook URL</b> trong phần cấu hình nếu dữ liệu không đẩy về Sheet.</li>
            <li>• Mọi thay đổi trạng thái trong lịch sử đều được <b>ghi đè</b> trực tiếp lên dòng cũ trên Google Sheet.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
