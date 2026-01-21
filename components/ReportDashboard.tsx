
import React, { useMemo } from 'react';
import { Submission } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { TrendingUp, Users, Award, MapPin, ListTree } from 'lucide-react';

interface ReportDashboardProps {
  submissions: Submission[];
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

const ReportDashboard: React.FC<ReportDashboardProps> = ({ submissions }) => {
  if (submissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-slate-400 gap-4">
        <Users className="w-16 h-16 opacity-20" />
        <p className="text-xl">ยังไม่มีข้อมูลการสมัครในขณะนี้</p>
      </div>
    );
  }

  // Analytics Logic
  const stats = useMemo(() => {
    const total = submissions.length;
    const allTotalScores = submissions.map(s => s.calculatedScores.total);
    const maxScore = Math.max(...allTotalScores);
    const minScore = Math.min(...allTotalScores);
    const avgScore = allTotalScores.reduce((a, b) => a + b, 0) / total;

    // College distribution (Rank 1)
    const collegeCounts: Record<string, number> = {};
    submissions.forEach(s => {
      const college = s.ranks.rank1.college;
      collegeCounts[college] = (collegeCounts[college] || 0) + 1;
    });
    const collegeData = Object.entries(collegeCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // Program distribution (Rank 1)
    const programCounts: Record<string, number> = {};
    submissions.forEach(s => {
      const program = s.ranks.rank1.program;
      programCounts[program] = (programCounts[program] || 0) + 1;
    });
    const programData = Object.entries(programCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      total,
      maxScore,
      minScore,
      avgScore,
      collegeData,
      programData,
      top3Colleges: collegeData.slice(0, 3),
      top3Programs: programData.slice(0, 3)
    };
  }, [submissions]);

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-black text-slate-800">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      {/* Header Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="ผู้สมัครทั้งหมด" value={`${stats.total} คน`} icon={Users} color="bg-emerald-600" />
        <StatCard title="คะแนนสูงสุด" value={stats.maxScore.toFixed(3)} icon={Award} color="bg-blue-600" />
        <StatCard title="คะแนนต่ำสุด" value={stats.minScore.toFixed(3)} icon={TrendingUp} color="bg-rose-600" />
        <StatCard title="คะแนนเฉลี่ย" value={stats.avgScore.toFixed(3)} icon={ListTree} color="bg-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top 3 Colleges Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-600" />
            Top 3 วิทยาลัยที่นิยมมากที่สุด (อันดับ 1)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.top3Colleges} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]}>
                  {stats.top3Colleges.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top 3 Programs Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <ListTree className="w-5 h-5 text-blue-600" />
            Top 3 หลักสูตรที่นิยมมากที่สุด (อันดับ 1)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.top3Programs}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {stats.top3Programs.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* All Colleges Data */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="font-bold text-slate-800">จำนวนผู้สมัครรายวิทยาลัย (ทั้งหมด)</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">วิทยาลัย</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">จำนวนผู้สมัคร (อันดับ 1)</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {stats.collegeData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-700">{row.name}</td>
                    <td className="px-6 py-4 text-sm text-right font-bold text-slate-900">{row.value} คน</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* All Programs Data */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="font-bold text-slate-800">จำนวนผู้สมัครรายหลักสูตร (ทั้งหมด)</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">หลักสูตร</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">จำนวนผู้สมัคร (อันดับ 1)</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {stats.programData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-700">{row.name}</td>
                    <td className="px-6 py-4 text-sm text-right font-bold text-slate-900">{row.value} คน</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDashboard;
