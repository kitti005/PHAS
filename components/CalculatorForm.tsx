
import React, { useState, useMemo } from 'react';
import { PROGRAMS, WEIGHTS } from '../constants';
import { Submission, Program } from '../types';
import { User, GraduationCap, School, CheckCircle, XCircle, Calculator, Save } from 'lucide-react';

interface CalculatorFormProps {
  onSave: (submission: Submission) => void;
}

const CalculatorForm: React.FC<CalculatorFormProps> = ({ onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    gpax: '',
    scienceGrade: '',
    mathGrade: '',
    englishGrade: '',
    tgatScore: '',
    rank1Program: '',
    rank1College: '',
    rank2Program: '',
    rank2College: '',
    rank3Program: '',
    rank3College: '',
  });

  // Derived calculations
  const scores = useMemo(() => {
    const gpax = parseFloat(formData.gpax) || 0;
    const sci = parseFloat(formData.scienceGrade) || 0;
    const math = parseFloat(formData.mathGrade) || 0;
    const eng = parseFloat(formData.englishGrade) || 0;
    const tgat = parseFloat(formData.tgatScore) || 0;

    const calcGpax = gpax * WEIGHTS.GPAX;
    const calcSci = sci * WEIGHTS.SCIENCE;
    const calcMath = math * WEIGHTS.MATH;
    const calcEng = eng * WEIGHTS.ENGLISH;
    const calcTgat = tgat * WEIGHTS.TGAT;

    return {
      gpax: calcGpax,
      science: calcSci,
      math: calcMath,
      english: calcEng,
      tgat: calcTgat,
      total: calcGpax + calcSci + calcMath + calcEng + calcTgat
    };
  }, [formData.gpax, formData.scienceGrade, formData.mathGrade, formData.englishGrade, formData.tgatScore]);

  const checkEligibility = (programName: string) => {
    const program = PROGRAMS.find(p => p.name === programName);
    if (!program) return { eligible: false, message: 'กรุณาเลือกหลักสูตร' };

    const gpax = parseFloat(formData.gpax) || 0;
    const sci = parseFloat(formData.scienceGrade) || 0;
    const math = parseFloat(formData.mathGrade) || 0;
    const eng = parseFloat(formData.englishGrade) || 0;

    const criteria = program.criteria;
    const failedFields: string[] = [];

    if (gpax < criteria.minGPAX) failedFields.push(`GPAX (${criteria.minGPAX.toFixed(2)})`);
    if (sci < criteria.minScience) failedFields.push(`วิทย์ (${criteria.minScience.toFixed(2)})`);
    if (math < criteria.minMath) failedFields.push(`คณิต (${criteria.minMath.toFixed(2)})`);
    if (eng < criteria.minEnglish) failedFields.push(`อังกฤษ (${criteria.minEnglish.toFixed(2)})`);

    if (failedFields.length === 0) {
      return { eligible: true, message: 'คุณสมบัติผ่านเกณฑ์' };
    } else {
      return { eligible: false, message: `ไม่ผ่านเกณฑ์: ${failedFields.join(', ')}` };
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Clear college if program changes
      ...(name.includes('Program') ? { [name.replace('Program', 'College')]: '' } : {})
    }));
  };

  const getCollegesByProgram = (programName: string) => {
    return PROGRAMS.find(p => p.name === programName)?.colleges || [];
  };

  const handleSave = () => {
    const { name, gpax, scienceGrade, mathGrade, englishGrade, tgatScore, rank1Program, rank1College, rank2Program, rank2College, rank3Program, rank3College } = formData;

    if (!name || !gpax || !scienceGrade || !mathGrade || !englishGrade || !tgatScore || !rank1Program || !rank1College || !rank2Program || !rank2College || !rank3Program || !rank3College) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วนทุกช่อง');
      return;
    }

    const submission: Submission = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      name,
      gpax: parseFloat(gpax),
      scienceGrade: parseFloat(scienceGrade),
      mathGrade: parseFloat(mathGrade),
      englishGrade: parseFloat(englishGrade),
      tgatScore: parseFloat(tgatScore),
      calculatedScores: scores,
      ranks: {
        rank1: { program: rank1Program, college: rank1College, eligible: checkEligibility(rank1Program).eligible },
        rank2: { program: rank2Program, college: rank2College, eligible: checkEligibility(rank2Program).eligible },
        rank3: { program: rank3Program, college: rank3College, eligible: checkEligibility(rank3Program).eligible },
      }
    };

    onSave(submission);
  };

  const renderRankSelector = (num: 1 | 2 | 3) => {
    const programKey = `rank${num}Program` as keyof typeof formData;
    const collegeKey = `rank${num}College` as keyof typeof formData;
    const selectedProgram = formData[programKey];
    const eligibility = checkEligibility(selectedProgram);

    return (
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <School className="w-5 h-5 text-emerald-600" />
          อันดับที่ {num}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-600">เลือกหลักสูตร</label>
            <select
              name={programKey}
              value={formData[programKey]}
              onChange={handleChange}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="">-- กรุณาเลือก --</option>
              {PROGRAMS.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-600">เลือกวิทยาลัย</label>
            <select
              name={collegeKey}
              value={formData[collegeKey]}
              onChange={handleChange}
              disabled={!selectedProgram}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none disabled:bg-slate-50"
            >
              <option value="">-- กรุณาเลือก --</option>
              {getCollegesByProgram(selectedProgram).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        
        {selectedProgram && (
          <div className={`mt-2 p-3 rounded-lg flex items-center gap-2 border ${
            eligibility.eligible 
              ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
              : 'bg-rose-50 border-rose-100 text-rose-700'
          }`}>
            {eligibility.eligible ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            <span className="text-sm font-semibold">{eligibility.message}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-900">ระบบคำนวณคะแนน รอบ Quota</h2>
        <p className="text-slate-500 text-lg">คณะสาธารณสุขศาสตร์และสหเวชศาสตร์</p>
      </div>

      {/* Personal Info */}
      <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-2">
          <User className="w-5 h-5 text-emerald-600" />
          ข้อมูลส่วนตัว
        </h3>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">ชื่อ-นามสกุล (สุภาพ)</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="ตัวอย่าง: นายสมชาย ใจดี"
            className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
      </section>

      {/* Score Calculation */}
      <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-2">
          <GraduationCap className="w-5 h-5 text-emerald-600" />
          ผลการเรียนและคะแนนสอบ
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">GPAX รวม (7.5x)</label>
            <input
              type="number"
              name="gpax"
              step="0.01"
              max="4.00"
              value={formData.gpax}
              onChange={handleChange}
              placeholder="0.00"
              className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <p className="text-xs text-emerald-600">คะแนนถ่วงน้ำหนัก: {scores.gpax.toFixed(3)}</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">วิทยาศาสตร์และเทคโนโลยี (2.5x)</label>
            <input
              type="number"
              name="scienceGrade"
              step="0.01"
              max="4.00"
              value={formData.scienceGrade}
              onChange={handleChange}
              placeholder="0.00"
              className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <p className="text-xs text-emerald-600">คะแนนถ่วงน้ำหนัก: {scores.science.toFixed(3)}</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">คณิตศาสตร์ (2.5x)</label>
            <input
              type="number"
              name="mathGrade"
              step="0.01"
              max="4.00"
              value={formData.mathGrade}
              onChange={handleChange}
              placeholder="0.00"
              className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <p className="text-xs text-emerald-600">คะแนนถ่วงน้ำหนัก: {scores.math.toFixed(3)}</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">ภาษาต่างประเทศ (2.5x)</label>
            <input
              type="number"
              name="englishGrade"
              step="0.01"
              max="4.00"
              value={formData.englishGrade}
              onChange={handleChange}
              placeholder="0.00"
              className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <p className="text-xs text-emerald-600">คะแนนถ่วงน้ำหนัก: {scores.english.toFixed(3)}</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">คะแนน TGAT (0.4x)</label>
            <input
              type="number"
              name="tgatScore"
              step="0.01"
              max="100"
              value={formData.tgatScore}
              onChange={handleChange}
              placeholder="0.00"
              className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <p className="text-xs text-emerald-600">คะแนนถ่วงน้ำหนัก: {scores.tgat.toFixed(3)}</p>
          </div>
          
          <div className="bg-emerald-600 p-4 rounded-xl flex flex-col justify-center items-center text-white shadow-lg">
            <span className="text-xs uppercase font-bold tracking-wider opacity-80">คะแนนรวมทั้งหมด</span>
            <span className="text-3xl font-black">{scores.total.toFixed(3)}</span>
          </div>
        </div>
      </section>

      {/* Program Selection */}
      <section className="space-y-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-2">
          <Calculator className="w-5 h-5 text-emerald-600" />
          การเลือกหลักสูตรและวิทยาลัย
        </h3>
        
        <div className="grid grid-cols-1 gap-4">
          {renderRankSelector(1)}
          {renderRankSelector(2)}
          {renderRankSelector(3)}
        </div>
      </section>

      {/* Save Button */}
      <div className="pt-4 pb-12">
        <button
          onClick={handleSave}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-8 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-xl shadow-emerald-200"
        >
          <Save className="w-6 h-6" />
          บันทึกข้อมูลและดูรายงาน
        </button>
      </div>
    </div>
  );
};

export default CalculatorForm;
