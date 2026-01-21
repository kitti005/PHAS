
import React, { useState, useEffect } from 'react';
import { ViewType, Submission } from './types';
import CalculatorForm from './components/CalculatorForm';
import ReportDashboard from './components/ReportDashboard';
import { LayoutDashboard, Calculator } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>('form');
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // Load submissions from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('quota_submissions');
    if (saved) {
      try {
        setSubmissions(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse submissions", e);
      }
    }
  }, []);

  const handleSaveSubmission = (newSubmission: Submission) => {
    const updated = [newSubmission, ...submissions];
    setSubmissions(updated);
    localStorage.setItem('quota_submissions', JSON.stringify(updated));
    alert('บันทึกข้อมูลเรียบร้อยแล้ว');
    setView('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navigation Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-800">
                ระบบคำนวณคะแนน
              </h1>
            </div>
            <nav className="flex space-x-2">
              <button
                onClick={() => setView('form')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  view === 'form'
                    ? 'bg-emerald-100 text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Calculator className="w-5 h-5" />
                <span>คำนวณคะแนน</span>
              </button>
              <button
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  view === 'dashboard'
                    ? 'bg-emerald-100 text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>รายงานข้อมูล</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {view === 'form' ? (
          <CalculatorForm onSave={handleSaveSubmission} />
        ) : (
          <ReportDashboard submissions={submissions} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t py-6 text-center text-slate-500 text-sm">
        <p>© 2026 ระบบคำนวณคะแนน</p>
      </footer>
    </div>
  );
};

export default App;
