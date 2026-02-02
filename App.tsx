
import React, { useState, useEffect, useMemo } from 'react';
import { Grade, Subject, ExamType, BookSeries, ExamPackage, DetailedExamMatrix, ExamSpec, ExamData, DetailedSpecificationTable } from './types';
import { generateMatrixAndSpec, generateFinalExam } from './services/geminiService';
import { DEFAULT_EXAM_CONFIG, KNTT_CURRICULUM } from './constants';
import { MatrixTable } from './components/MatrixTable'; // Import MatrixTable component
import { SpecificationTable } from './components/SpecificationTable'; // Import new SpecificationTable component

const App: React.FC = () => {
  // Stepper State
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [grade, setGrade] = useState<Grade>(Grade.G10);
  const [subject, setSubject] = useState<Subject>(Subject.BIOLOGY);
  const [examType, setExamType] = useState<ExamType>(ExamType.REGULAR);
  const [duration, setDuration] = useState(45);
  const [examCount, setExamCount] = useState(1);
  const [book, setBook] = useState<BookSeries>(BookSeries.KNTT);
  const [selectedLessons, setSelectedLessons] = useState<string[]>([]);
  const [customTopic, setCustomTopic] = useState('');
  
  // Data State
  const [isProcessing, setIsProcessing] = useState(false);
  const [matrix, setMatrix] = useState<DetailedExamMatrix | null>(null);
  const [specification, setSpecification] = useState<ExamSpec[]>([]); // Detailed list of specs (original)
  const [detailedSpecificationTable, setDetailedSpecificationTable] = useState<DetailedSpecificationTable | null>(null); // New summary table spec
  const [examVersions, setExamVersions] = useState<ExamData[]>([]);
  const [currentVersionIdx, setCurrentVersionIdx] = useState(0);
  const [examTitle, setExamTitle] = useState('');
  const [history, setHistory] = useState<ExamPackage[]>([]);
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');

  useEffect(() => {
    const saved = localStorage.getItem('exam_history_v3');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const resetAll = () => {
    setStep(1);
    setMatrix(null);
    setSpecification([]);
    setDetailedSpecificationTable(null); // Reset new spec table
    setExamVersions([]);
    setCurrentVersionIdx(0);
    setSelectedLessons([]);
  };

  const shuffleExamData = (baseExam: ExamData, newCode: string): ExamData => {
    const shuffleArray = (array: any[]) => {
      const newArr = [...array];
      for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
      }
      return newArr;
    };

    const shuffledPart1 = shuffleArray(baseExam.part1).map(q => {
      const originalOptions = [...q.options];
      const correctOptionText = originalOptions.find(o => o.key === q.correctAnswer)?.text;
      const shuffledOptionsTexts = shuffleArray(originalOptions.map(o => o.text));
      const newOptions = shuffledOptionsTexts.map((text, idx) => ({
        key: String.fromCharCode(65 + idx),
        text: text
      }));
      const newCorrectAnswer = newOptions.find(o => o.text === correctOptionText)?.key || "A";
      return { ...q, options: newOptions, correctAnswer: newCorrectAnswer };
    });

    return {
      ...baseExam,
      code: newCode,
      part1: shuffledPart1,
      part2: shuffleArray(baseExam.part2),
      part3: shuffleArray(baseExam.part3)
    };
  };

  const handleStep1Submit = async () => {
    const finalTopic = selectedLessons.length > 0 
      ? selectedLessons.join(', ') + (customTopic ? `; Ghi chú thêm: ${customTopic}` : '')
      : customTopic;

    if (!finalTopic) return alert('Vui lòng chọn bài học hoặc nhập nội dung!');
    
    setIsProcessing(true);
    try {
      const result = await generateMatrixAndSpec({
        grade, subject, type: examType, book, topic: finalTopic, 
        config: { ...DEFAULT_EXAM_CONFIG, duration }
      });
      setMatrix(result.matrix);
      setSpecification(result.specification); // Set detailed list
      setDetailedSpecificationTable(result.detailedSpecificationTable); // Set summary table
      setExamTitle(result.title);
      setStep(2);
    } catch (error) {
      console.error("Error generating matrix and spec:", error);
      alert('Lỗi tạo ma trận và đặc tả. Vui lòng thử lại.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStep2Submit = async () => {
    if (!matrix || !detailedSpecificationTable) { // Ensure matrix and new spec table exist
      alert("Ma trận hoặc bản đặc tả chưa được tạo. Vui lòng quay lại Bước 1.");
      return;
    }

    setIsProcessing(true);
    try {
      const baseExam = await generateFinalExam({
        packageInfo: { grade, subject, type: examType, book, title: examTitle },
        matrix,
        specification, // Pass the detailed list of specs
        config: { ...DEFAULT_EXAM_CONFIG, duration }
      });

      // Tạo các phiên bản mã đề dựa trên examCount
      const versions: ExamData[] = [baseExam];
      for (let i = 1; i < examCount; i++) {
        const newCode = (101 + i).toString();
        versions.push(shuffleExamData(baseExam, newCode));
      }

      setExamVersions(versions);
      setCurrentVersionIdx(0);
      
      const newPackage: ExamPackage = {
        id: crypto.randomUUID(),
        title: examTitle,
        grade, subject, type: examType, duration,
        examCount,
        matrix,
        specification, // Save detailed list
        detailedSpecificationTable, // Save summary table
        exams: versions,
        timestamp: Date.now()
      };
      
      const updatedHistory = [newPackage, ...history];
      setHistory(updatedHistory);
      localStorage.setItem('exam_history_v3', JSON.stringify(updatedHistory));
      
      setStep(3);
    } catch (error) {
      console.error("Error generating final exam:", error);
      alert('Lỗi soạn đề thi. Vui lòng thử lại.');
    } finally {
      setIsProcessing(false);
    }
  };

  const exportToWord = (elementId: string, filename: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>AI Smart Exam Export</title>
      <style>
        body { font-family: 'Times New Roman', serif; line-height: 1.5; padding: 1in; }
        table { border-collapse: collapse; width: 100%; margin: 10px 0; }
        th, td { border: 0.5pt solid black; padding: 5px; font-size: 11pt; vertical-align: top; }
        .text-center { text-align: center; }
        .font-bold { font-weight: bold; }
        .uppercase { text-transform: uppercase; }
        .italic { font-style: italic; }
        h1, h2, h3, h4 { font-size: 11pt; font-weight: bold; margin: 10px 0; }
        .page-break { page-break-before: always; }
      </style></head><body>`;
    const footer = "</body></html>";
    const sourceHTML = header + element.innerHTML + footer;
    
    const blob = new Blob(['\ufeff', sourceHTML], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.doc`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const groupedHistory = useMemo(() => {
    const groups: Record<string, ExamPackage[]> = {};
    history.forEach(item => {
      const key = `${item.grade} - ${item.subject}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  }, [history]);

  const currentCurriculum: any[] = KNTT_CURRICULUM[grade]?.[subject] || [];
  const currentExam = examVersions[currentVersionIdx];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="bg-emerald-800 text-white p-4 shadow-lg no-print">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-2 rounded-lg">
              <svg className="w-8 h-8 text-emerald-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-xl leading-tight uppercase tracking-tight">AI Smart Exam - THPT Yên Định 1</h1>
              <p className="text-xs text-emerald-100 font-medium italic tracking-wide">GV Nguyễn Quốc Vương • Hệ thống quản lý mã đề khoa học</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <button onClick={() => { setActiveTab('create'); resetAll(); }} className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'create' ? 'bg-emerald-700 shadow-inner' : 'hover:bg-emerald-700/50'}`}>TẠO ĐỀ MỚI</button>
            <button onClick={() => setActiveTab('history')} className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'history' ? 'bg-emerald-700 shadow-inner' : 'hover:bg-emerald-700/50'}`}>KHO LƯU TRỮ</button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 px-4">
        {activeTab === 'create' ? (
          <div className="space-y-8">
            {/* Stepper Header */}
            <div className="flex justify-center mb-10 no-print">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition ${step >= s ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-200 text-slate-400'}`}>{s}</div>
                  <div className="px-4">
                    <span className={`text-[10px] font-black uppercase tracking-widest ${step >= s ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {s === 1 ? 'Thiết lập' : s === 2 ? 'Ma trận & Đặc tả' : 'Đề & Đáp án'}
                    </span>
                  </div>
                  {s < 3 && <div className={`w-16 h-0.5 ${step > s ? 'bg-emerald-600' : 'bg-slate-200'}`}></div>}
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl border p-8">
                <h2 className="text-xl font-bold text-slate-800 mb-8 border-b pb-4 uppercase tracking-tighter">BƯỚC 1: CẤU HÌNH ĐỀ & SỐ MÃ ĐỀ</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Khối lớp</label>
                        <select value={grade} onChange={(e) => setGrade(e.target.value as Grade)} className="w-full rounded-xl border-slate-200 focus:ring-emerald-500 text-sm">
                          {Object.values(Grade).map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Môn học</label>
                        <select value={subject} onChange={(e) => setSubject(e.target.value as Subject)} className="w-full rounded-xl border-slate-200 focus:ring-emerald-500 text-sm">
                          {Object.values(Subject).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại kiểm tra</label>
                        <select value={examType} onChange={(e) => setExamType(e.target.value as ExamType)} className="w-full rounded-xl border-slate-200 focus:ring-emerald-500 text-sm">
                          {Object.values(ExamType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số lượng mã đề</label>
                        <select value={examCount} onChange={(e) => setExamCount(parseInt(e.target.value))} className="w-full rounded-xl border-slate-200 font-bold text-emerald-700 focus:ring-emerald-500 text-sm">
                          {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} mã đề</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex justify-between">
                        <span>Thời gian làm bài</span>
                        <span className="font-bold text-emerald-700">{duration} phút</span>
                      </label>
                      <input type="range" min="15" max="90" step="5" value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-600" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Yêu cầu thực tiễn</label>
                      <textarea value={customTopic} onChange={(e) => setCustomTopic(e.target.value)} placeholder="Nhập yêu cầu đặc thù về tình huống thực tế..." className="w-full rounded-xl border-slate-200 focus:ring-emerald-500 h-24 text-sm p-3 shadow-inner" />
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-6 border shadow-inner">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Nội dung bài học (KNTT)</label>
                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                      {currentCurriculum.map((chapter, cIdx) => (
                        <div key={cIdx} className="space-y-1">
                          <p className="text-[10px] font-bold text-emerald-800 uppercase border-b border-emerald-100 pb-1">{chapter.chapter}</p>
                          {chapter.lessons.map((lesson: string, lIdx: number) => (
                            <label key={lIdx} className="flex items-start space-x-2 p-1.5 hover:bg-emerald-50 rounded cursor-pointer transition">
                              <input type="checkbox" checked={selectedLessons.includes(lesson)} onChange={() => setSelectedLessons(prev => prev.includes(lesson) ? prev.filter(l => l !== lesson) : [...prev, lesson])} className="mt-1 h-3.5 w-3.5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500" />
                              <span className={`text-xs ${selectedLessons.includes(lesson) ? 'text-emerald-700 font-bold' : 'text-slate-600'}`}>{lesson}</span>
                            </label>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-10">
                  <button onClick={handleStep1Submit} disabled={isProcessing} className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg hover:bg-emerald-700 transition flex items-center justify-center space-x-3 uppercase tracking-tighter">
                    {isProcessing ? <><svg className="animate-spin h-5 w-5 mr-3 border-4 border-t-white border-white/20 rounded-full" viewBox="0 0 24 24"></svg> ĐANG PHÂN TÍCH...</> : 'BƯỚC TIẾP THEO: XÂY DỰNG MA TRẬN & ĐẶC TẢ'}
                  </button>
                </div>
              </div>
            )}

            {step === 2 && matrix && detailedSpecificationTable && ( // Ensure both matrix and new spec table are available
              <div className="max-w-6xl mx-auto space-y-8 no-print">
                <div className="bg-white rounded-3xl shadow-xl border p-8" id="matrix-spec-doc">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h2 className="text-xl font-bold text-slate-800 border-l-4 border-emerald-600 pl-4 uppercase tracking-tighter">BƯỚC 2: DUYỆT MA TRẬN & ĐẶC TẢ</h2>
                      <p className="text-xs text-slate-400 ml-5 mt-1">Cấu hình: <span className="font-bold text-emerald-600">{examCount} mã đề</span> sẽ được tự động tạo ở bước tiếp theo.</p>
                    </div>
                    <div className="flex space-x-2">
                      <button onClick={() => setStep(1)} className="px-4 py-2 border rounded-xl text-xs font-bold hover:bg-slate-50 uppercase tracking-widest">Quay lại</button>
                      <button onClick={() => exportToWord('matrix-spec-doc', `Ma-tran-Dac-ta-${examTitle}`)} className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold hover:bg-blue-100 border border-blue-200 flex items-center uppercase tracking-widest"><svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"/></svg> Word</button>
                    </div>
                  </div>

                  <div className="space-y-12">
                    {/* Render the MatrixTable component */}
                    <MatrixTable matrix={matrix} /> 

                    {/* Render the new SpecificationTable component */}
                    <SpecificationTable specificationTable={detailedSpecificationTable} />

                    {/* Original detailed specification list - can be kept or removed based on preference */}
                    {specification.length > 0 && (
                      <div>
                        <h3 className="text-lg font-bold text-center uppercase mb-4">III. BẢN ĐẶC TẢ CHI TIẾT (Danh sách câu hỏi)</h3>
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse border border-slate-800 text-xs">
                            <thead>
                              <tr className="bg-slate-100 font-bold uppercase text-center">
                                <td className="border border-slate-800 p-2 w-12">Phần</td>
                                <td className="border border-slate-800 p-2 w-12">Câu</td>
                                <td className="border border-slate-800 p-2 w-32">Nội dung</td>
                                <td className="border border-slate-800 p-2">Yêu cầu cần đạt / Tình huống thực tế</td>
                                <td className="border border-slate-800 p-2 w-20">Mức độ</td>
                              </tr>
                            </thead>
                            <tbody>
                              {specification.map((row, i) => (
                                <tr key={i}>
                                  <td className="border border-slate-800 p-2 text-center font-bold">{row.part}</td>
                                  <td className="border border-slate-800 p-2 text-center">{row.questionRange}</td>
                                  <td className="border border-slate-800 p-2">{row.topic}</td>
                                  <td className="border border-slate-800 p-2 italic">{row.learningOutcome}</td>
                                  <td className="border border-slate-800 p-2 text-center font-semibold">{row.level}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <button onClick={handleStep2Submit} disabled={isProcessing} className="w-full py-5 bg-emerald-600 text-white rounded-3xl font-black text-xl shadow-2xl hover:bg-emerald-700 transition flex items-center justify-center space-x-4 border-4 border-emerald-500 uppercase tracking-tighter">
                  {isProcessing ? <><svg className="animate-spin h-6 w-6 mr-3 border-4 border-t-white border-white/20 rounded-full" viewBox="0 0 24 24"></svg> ĐANG SOẠN ĐỀ & TẠO {examCount} MÃ ĐỀ...</> : `XÁC NHẬN: SOẠN ĐỀ THI (${examCount} MÃ ĐỀ)`}
                </button>
              </div>
            )}

            {step === 3 && currentExam && (
              <div className="max-w-6xl mx-auto space-y-12">
                {/* Manager Bar */}
                <div className="flex flex-wrap justify-between items-center gap-4 no-print bg-white p-6 rounded-3xl shadow-xl border border-emerald-100">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Quản lý mã đề khoa học</label>
                    <div className="flex space-x-2">
                      {examVersions.map((v, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentVersionIdx(i)}
                          className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all border-2 ${currentVersionIdx === i ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg scale-105' : 'bg-slate-50 text-slate-400 border-slate-200 hover:border-emerald-300'}`}
                        >
                          MÃ {v.code}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <button onClick={() => exportToWord('final-exam-doc', `De-thi-${examTitle}-Ma-de-${currentExam.code}`)} className="px-6 py-3 bg-emerald-600 text-white rounded-2xl text-sm font-bold shadow-lg hover:bg-emerald-700 uppercase tracking-widest">Tải mã {currentExam.code}</button>
                    <button onClick={() => window.print()} className="px-6 py-3 bg-slate-800 text-white rounded-2xl text-sm font-bold shadow-lg hover:bg-slate-900 uppercase tracking-widest">In đề ngay</button>
                  </div>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border p-12 relative" id="final-exam-doc">
                  {/* Watermark only for Screen */}
                  <div className="absolute top-10 right-10 opacity-5 pointer-events-none no-print">
                    <svg className="w-64 h-64" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.45L18.85 19H5.15L12 5.45zM11 11v4h2v-4h-2zm0 6v2h2v-2h-2z"/></svg>
                  </div>

                  <div className="border-b-4 border-slate-800 pb-6 mb-8">
                    <div className="flex justify-between items-start">
                      <div className="text-[10px] font-bold text-center uppercase leading-tight">
                        SỞ GD&ĐT THANH HÓA<br />TRƯỜNG THPT YÊN ĐỊNH 1<br />---
                      </div>
                      <div className="text-center">
                        <h2 className="font-black text-lg uppercase leading-tight">{examType} NĂM HỌC 2024 - 2025</h2>
                        <p className="font-bold text-sm">Môn: {subject} - {grade}</p>
                        <p className="text-xs italic">Thời gian làm bài: {duration} phút (Không kể thời gian phát đề)</p>
                      </div>
                      <div className="border-2 border-slate-800 p-2 text-center w-24 bg-slate-50">
                        <div className="text-[10px] font-bold uppercase tracking-widest">Mã đề</div>
                        <div className="text-2xl font-black">{currentExam.code}</div>
                      </div>
                    </div>
                    <div className="mt-8 grid grid-cols-2 gap-10 text-sm italic">
                      <div className="border-b border-dotted border-slate-400 pb-1">Họ và tên thí sinh: ................................................................</div>
                      <div className="border-b border-dotted border-slate-400 pb-1 text-right">Số báo danh: .............................</div>
                    </div>
                  </div>

                  <div className="space-y-10">
                    <section>
                      <h4 className="font-bold text-sm mb-4 uppercase flex items-center border-b border-slate-100 pb-2">PHẦN I. Câu hỏi trắc nghiệm nhiều phương án lựa chọn (3,0 điểm)</h4>
                      <div className="space-y-6">
                        {(currentExam.part1 as any[]).map((q, i) => (
                          <div key={i} className="text-sm">
                            <p className="leading-relaxed"><span className="font-bold">Câu {i+1}:</span> {q.content}</p>
                            <div className="grid grid-cols-2 gap-x-10 gap-y-2 mt-2 ml-4">
                              {q.options.map((opt: any) => <div key={opt.key}><span className="font-bold">{opt.key}.</span> {opt.text}</div>)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section>
                      <h4 className="font-bold text-sm mb-4 uppercase flex items-center border-b border-slate-100 pb-2">PHẦN II. Câu hỏi trắc nghiệm đúng sai (2,0 điểm)</h4>
                      <div className="space-y-8">
                        {(currentExam.part2 as any[]).map((q, i) => (
                          <div key={i} className="text-sm">
                            <p className="leading-relaxed"><span className="font-bold">Câu {i+1}:</span> {q.content}</p>
                            <div className="mt-2 ml-4 space-y-2">
                              {['a', 'b', 'c', 'd'].map((label, idx) => (
                                <div key={idx} className="flex justify-between border-b border-dotted border-slate-100 pb-1 hover:bg-slate-50 transition-colors">
                                  <span className="max-w-[90%]">{label}) {q.subQuestions[idx]?.text}</span>
                                  <span className="text-[10px] text-slate-400 font-black tracking-widest whitespace-nowrap ml-4">[Đ - S]</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section>
                      <h4 className="font-bold text-sm mb-4 uppercase flex items-center border-b border-slate-100 pb-2">PHẦN III. Câu hỏi trắc nghiệm trả lời ngắn (2,0 điểm)</h4>
                      <div className="space-y-8">
                        {(currentExam.part3 as any[]).map((q, i) => (
                          <div key={i} className="text-sm">
                            <p className="leading-relaxed"><span className="font-bold">Câu {i+1}:</span> {q.content}</p>
                            <div className="mt-2 h-8 border-b border-dashed border-slate-300 italic text-slate-300 flex items-end">Trả lời: .................................................</div>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section>
                      <h4 className="font-bold text-sm mb-4 uppercase flex items-center border-b border-slate-100 pb-2">PHẦN IV. Câu hỏi tự luận (3,0 điểm)</h4>
                      {(currentExam.part4 as any[]).map((q, i) => (
                        <div key={i} className="text-sm mb-8">
                          <p className="leading-relaxed"><span className="font-bold">Câu {i+1}:</span> {q.content}</p>
                          <div className="mt-4 h-72 bg-slate-50 border border-dotted border-slate-300 rounded-3xl shadow-inner"></div>
                        </div>
                      ))}
                    </section>
                  </div>

                  <div className="text-center font-black italic mt-20 tracking-[1em] uppercase text-slate-800 border-t border-slate-100 pt-8">--- HẾT ---</div>

                  {/* Answer Key Page */}
                  <div className="mt-20 border-t-8 border-slate-100 pt-20 page-break-before" id="answer-key">
                    <h2 className="text-xl font-black text-center uppercase underline underline-offset-8 mb-12">ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM (MÃ ĐỀ: {currentExam.code})</h2>
                    <div className="grid grid-cols-2 gap-12">
                      <div>
                        <h4 className="font-bold border-b mb-4 uppercase text-emerald-800 flex items-center"><svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/></svg> PHẦN I & III</h4>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-xs">
                          {(currentExam.part1 as any[]).map((q, i) => <div key={i} className="flex justify-between border-b border-slate-50 pb-1"><span>Câu {i+1}:</span> <span className="font-bold">{q.correctAnswer}</span></div>)}
                          {(currentExam.part3 as any[]).map((q, i) => <div key={i} className="flex justify-between border-b border-emerald-50 pb-1"><span>Câu {i+1}:</span> <span className="font-bold text-emerald-700">{q.answer}</span></div>)}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-bold border-b mb-4 uppercase text-blue-800 flex items-center"><svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg> PHẦN II (Đúng - Sai)</h4>
                        <div className="space-y-2 text-[10px]">
                          {(currentExam.part2 as any[]).map((q, i) => (
                            <div key={i} className="border-b border-slate-100 pb-1 flex">
                              <span className="font-bold w-12 shrink-0">Câu {i+1}:</span> 
                              <div className="flex flex-wrap gap-x-4">
                                {q.subQuestions.map((sq: any, idx: number) => <span key={idx} className="whitespace-nowrap">{String.fromCharCode(97+idx)}) <span className={`font-black ${sq.isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>{sq.isCorrect ? 'Đ' : 'S'}</span></span>)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="mt-12">
                      <h4 className="font-bold border-b mb-4 uppercase tracking-tighter text-slate-800 flex items-center"><svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z"/><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd"/></svg> PHẦN IV (Gợi ý tự luận)</h4>
                      {(currentExam.part4 as any[]).map((q, i) => (
                        <div key={i} className="text-xs mb-4 bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm">
                          <p className="font-bold mb-3 uppercase underline text-slate-700">Câu {i+1}:</p>
                          <p className="italic leading-relaxed whitespace-pre-line text-slate-600">{q.suggestedAnswer}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            <h2 className="text-3xl font-black text-slate-800 flex items-center uppercase tracking-tighter">
              <svg className="w-10 h-10 mr-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              KHO LƯU TRỮ CHUYÊN GIA
            </h2>
            {Object.keys(groupedHistory).length > 0 ? (
              <div className="space-y-10">
                {Object.entries(groupedHistory).map(([key, exams]) => (
                  <div key={key}>
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 border-l-4 border-emerald-300 pl-3">{key}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {(exams as ExamPackage[]).map((pkg) => (
                        <div key={pkg.id} className="group bg-white p-6 rounded-3xl shadow-sm border hover:shadow-2xl hover:border-emerald-200 transition-all cursor-pointer" onClick={() => {
                          setMatrix(pkg.matrix);
                          setSpecification(pkg.specification);
                          setDetailedSpecificationTable(pkg.detailedSpecificationTable); // Load new spec table
                          setExamVersions(pkg.exams);
                          setCurrentVersionIdx(0);
                          setExamTitle(pkg.title);
                          setStep(3);
                          setActiveTab('create');
                        }}>
                          <div className="flex justify-between items-start mb-4">
                            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-full uppercase">{pkg.type}</span>
                            <span className="text-[10px] font-bold text-slate-300">{new Date(pkg.timestamp).toLocaleDateString()}</span>
                          </div>
                          <h4 className="font-bold text-slate-800 mb-4 line-clamp-2 group-hover:text-emerald-700 transition leading-snug">{pkg.title}</h4>
                          <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{pkg.duration} phút • {pkg.examCount} mã đề</span>
                            <div className="flex items-center text-emerald-600 text-[10px] font-black group-hover:translate-x-1 transition-transform uppercase tracking-widest">XEM LẠI <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-20 text-center text-slate-400">
                <p className="font-bold uppercase tracking-widest text-[10px]">Kho lưu trữ đang trống</p>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-slate-900 text-slate-500 py-12 px-4 mt-20 no-print">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-center md:text-left">
          <div>
            <h3 className="text-white font-black uppercase tracking-tighter">AI Smart Exam - THPT Yên Định 1</h3>
            <p className="text-[10px] font-bold tracking-widest uppercase">Hệ thống quản lý khảo thí nâng cao • GV Nguyễn Quốc Vương</p>
          </div>
          <div className="mt-4 md:mt-0 text-right">
            <p className="text-[10px] uppercase font-bold tracking-widest">Version 3.0 Stable</p>
            <p className="text-emerald-500 font-black tracking-tight uppercase">Phòng khảo thí chuyên sâu</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
