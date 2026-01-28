
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: 'app' | 'overview' | 'admin' | 'docs') => void;
  currentUser?: { role: string; fullName: string };
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, currentUser }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-100">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">SmartCSKH <span className="text-indigo-600 font-bold text-xs ml-0.5 uppercase tracking-tighter bg-indigo-50 px-1.5 py-0.5 rounded">Pro</span></h1>
            </div>
            <nav className="flex space-x-1 bg-slate-100 p-1 rounded-xl">
              {[
                { id: 'app', label: 'Bàn làm việc' },
                { id: 'overview', label: 'Báo cáo tổng quan' },
                { id: 'docs', label: 'Tài liệu & Hướng dẫn' },
                { id: 'admin', label: 'Quản trị', restricted: true }
              ].map((item) => {
                if (item.restricted && currentUser?.role !== 'ADMIN') return null;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
                      activeTab === item.id 
                        ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200/50' 
                        : 'text-slate-600 hover:text-indigo-600 hover:bg-white/50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="hidden md:flex items-center space-x-4">
               <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase leading-none">Đang đăng nhập</p>
                  <p className="text-xs font-bold text-slate-900">{currentUser?.fullName}</p>
               </div>
               <div className="w-10 h-10 rounded-full bg-indigo-100 border-2 border-white shadow-sm flex items-center justify-center text-indigo-600 font-black text-sm">
                  {currentUser?.fullName.charAt(0)}
               </div>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
      <footer className="bg-white border-t border-slate-200 py-4">
        <div className="max-w-[1600px] mx-auto px-4 flex justify-between items-center text-slate-500 text-[9px] font-black uppercase tracking-widest">
          <div>Hệ thống SmartCSKH v7.5 • Không gian làm việc hợp nhất</div>
          <div className="flex items-center space-x-2 text-emerald-600">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            <span>Máy chủ đám mây đã kết nối</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
