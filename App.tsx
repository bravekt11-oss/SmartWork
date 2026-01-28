
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Architecture } from './components/Architecture';
import { ReportForm } from './components/ReportForm';
import { Dashboard } from './components/Dashboard';
import { ReportList } from './components/ReportList';
import { Overview } from './components/Overview';
import { CSKHReport, ReportStatus } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'app' | 'reports' | 'overview'>('architecture');
  const [reports, setReports] = useState<CSKHReport[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('cskh_reports');
    if (saved) {
      setReports(JSON.parse(saved));
    }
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
      console.log("Synced to Google Sheet:", report.id);
    } catch (e) {
      console.error("Sync failed:", e);
    }
  };

  const handleAddReport = (report: CSKHReport) => {
    const newReports = [report, ...reports];
    setReports(newReports);
    localStorage.setItem('cskh_reports', JSON.stringify(newReports));
    // Sync to sheet is handled inside ReportForm already, but could be unified here
  };

  const handleDeleteReport = (id: string) => {
    const confirm = window.confirm("Bạn có chắc chắn muốn xóa bản ghi này khỏi danh sách tạm?");
    if (!confirm) return;
    const newReports = reports.filter(r => r.id !== id);
    setReports(newReports);
    localStorage.setItem('cskh_reports', JSON.stringify(newReports));
  };

  const handleUpdateStatus = async (id: string, newStatus: ReportStatus, notes?: string) => {
    let updatedReport: CSKHReport | null = null;
    const newReports = reports.map(r => {
      if (r.id === id) {
        updatedReport = { 
          ...r, 
          status: newStatus, 
          notes: notes !== undefined ? notes : r.notes 
        };
        return updatedReport;
      }
      return r;
    });

    setReports(newReports);
    localStorage.setItem('cskh_reports', JSON.stringify(newReports));

    if (updatedReport) {
      await syncToGoogleSheet(updatedReport);
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'architecture' && <Architecture />}
        
        {activeTab === 'app' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <ReportForm onReportAdded={handleAddReport} />
              </div>
              <div className="lg:col-span-2">
                <Dashboard reports={reports} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <ReportList 
            reports={reports} 
            onDelete={handleDeleteReport} 
            onUpdateStatus={handleUpdateStatus}
          />
        )}

        {activeTab === 'overview' && (
          <Overview reports={reports} />
        )}
      </div>
    </Layout>
  );
};

export default App;
