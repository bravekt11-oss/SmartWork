
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Architecture } from './components/Architecture';
import { ReportForm } from './components/ReportForm';
import { Dashboard } from './components/Dashboard';
import { ReportList } from './components/ReportList';
import { Overview } from './components/Overview';
import { AdminSettings } from './components/AdminSettings';
import { UserGuide } from './components/UserGuide';
import { CSKHReport, ReportStatus, User, FormField } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'app' | 'overview' | 'admin' | 'docs'>('app');
  const [reports, setReports] = useState<CSKHReport[]>([]);
  
  // Simulated Authentication & Settings
  const [currentUser] = useState<User>({
    id: 'admin_1',
    username: 'admin',
    fullName: 'Quản trị viên Hệ thống',
    role: 'ADMIN'
  });

  const [formFields, setFormFields] = useState<FormField[]>([]);

  const [users, setUsers] = useState<User[]>([
    { id: 'admin_1', username: 'admin', fullName: 'Quản trị viên Hệ thống', role: 'ADMIN' },
    { id: 'emp_1', username: 'nhanvien1', fullName: 'Nguyễn Văn A', role: 'EMPLOYEE', lineId: 'LINE_01' }
  ]);

  useEffect(() => {
    const savedReports = localStorage.getItem('cskh_reports');
    if (savedReports) setReports(JSON.parse(savedReports));
    
    const savedFields = localStorage.getItem('cskh_fields');
    if (savedFields) setFormFields(JSON.parse(savedFields));
  }, []);

  const syncToGoogleSheet = async (report: CSKHReport) => {
    const webhookUrl = localStorage.getItem('gas_webhook_url');
    if (!webhookUrl) return;
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(report)
      });
    } catch (e) {
      console.error("Sync failed:", e);
    }
  };

  const handleAddReport = (report: CSKHReport) => {
    const newReports = [report, ...reports];
    setReports(newReports);
    localStorage.setItem('cskh_reports', JSON.stringify(newReports));
  };

  const handleDeleteReport = (id: string) => {
    if (!window.confirm("Xác nhận xóa bản ghi?")) return;
    const newReports = reports.filter(r => r.id !== id);
    setReports(newReports);
    localStorage.setItem('cskh_reports', JSON.stringify(newReports));
  };

  const handleUpdateStatus = async (id: string, newStatus: ReportStatus, notes?: string) => {
    let updatedReport: CSKHReport | null = null;
    const newReports = reports.map(r => {
      if (r.id === id) {
        updatedReport = { ...r, status: newStatus, notes: notes !== undefined ? notes : r.notes };
        return updatedReport;
      }
      return r;
    });
    setReports(newReports);
    localStorage.setItem('cskh_reports', JSON.stringify(newReports));
    if (updatedReport) await syncToGoogleSheet(updatedReport);
  };

  const handleUpdateReport = async (updatedData: CSKHReport) => {
    const newReports = reports.map(r => r.id === updatedData.id ? updatedData : r);
    setReports(newReports);
    localStorage.setItem('cskh_reports', JSON.stringify(newReports));
    await syncToGoogleSheet(updatedData);
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} currentUser={currentUser}>
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'docs' && (
          <div className="space-y-16">
            <UserGuide />
            <div className="border-t-4 border-dashed border-slate-200 pt-16">
               <div className="text-center mb-8">
                 <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">
                   Tài liệu <span className="text-indigo-600">Kỹ thuật & Backend</span>
                 </h2>
                 <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-2">Dành cho Quản trị viên hệ thống</p>
               </div>
               <Architecture />
            </div>
          </div>
        )}
        
        {activeTab === 'app' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            {/* Cột Trái: Report Form (Sticky) */}
            <div className="xl:col-span-4 2xl:col-span-3 xl:sticky xl:top-24">
              <ReportForm 
                onReportAdded={handleAddReport} 
                currentUser={currentUser} 
                fields={formFields} 
              />
            </div>

            {/* Cột Phải: Dashboard & History */}
            <div className="xl:col-span-8 2xl:col-span-9 space-y-10">
              {/* Dashboard Stats & Mini Charts */}
              <Dashboard reports={reports} />
              
              {/* Consolidated History Table */}
              <div className="pt-4 border-t border-slate-200/60">
                <ReportList 
                  reports={reports} 
                  onDelete={handleDeleteReport} 
                  onUpdateStatus={handleUpdateStatus}
                  onUpdateFullReport={handleUpdateReport}
                  canDelete={currentUser.role === 'ADMIN'}
                  compact={true}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'overview' && <Overview reports={reports} />}

        {activeTab === 'admin' && currentUser.role === 'ADMIN' && (
          <AdminSettings 
            users={users} 
            setUsers={setUsers} 
            fields={formFields} 
            setFields={(f) => { setFormFields(f); localStorage.setItem('cskh_fields', JSON.stringify(f)); }}
          />
        )}
      </div>
    </Layout>
  );
};

export default App;
