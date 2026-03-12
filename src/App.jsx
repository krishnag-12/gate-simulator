import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  Clock, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Play, 
  BookOpen, 
  ChevronRight, 
  ChevronLeft,
  Bookmark,
  RefreshCcw,
  CheckSquare,
  Download,
  Calculator as CalcIcon,
  X
} from 'lucide-react';

// Main Application Component
export default function App() {
  // Application State: 'setup' | 'running' | 'submitted'
  const [appState, setAppState] = useState('setup');
  
  // Configuration State
  const [file, setFile] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [duration, setDuration] = useState(180); // in minutes
  const [totalQuestions, setTotalQuestions] = useState(65); // standard GATE
  
  // Exam State
  const [timeLeft, setTimeLeft] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [answers, setAnswers] = useState({}); // { qNumber: { type: 'mcq'|'nat', value: 'A' | '12.5' } }
  const [questionStatus, setQuestionStatus] = useState({}); // { qNumber: 'not_visited' | 'not_answered' | 'answered' | 'marked' | 'answered_marked' }
  
  // New States for Features
  const [activeTab, setActiveTab] = useState('mcq');
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [calcInput, setCalcInput] = useState('');

  // Update active tab based on selected question's answer type
  useEffect(() => {
    if(answers[currentQuestion]) {
       setActiveTab(answers[currentQuestion].type);
    } else {
       setActiveTab('mcq'); // default
    }
  }, [currentQuestion, answers]);

  // --- Timer Logic ---
  useEffect(() => {
    let timer;
    if (appState === 'running' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [appState, timeLeft]);

  // --- Handlers ---
  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    if (!uploadedFile) return;
    
    setFile(uploadedFile);
    setFileType(uploadedFile.type);
    
    // Create local URL for preview
    const objectUrl = URL.createObjectURL(uploadedFile);
    setFileUrl(objectUrl);
  };

  const startExam = () => {
    if (!file) {
      alert("Please upload a question paper first.");
      return;
    }
    
    // Initialize question statuses
    const initialStatus = {};
    for (let i = 1; i <= totalQuestions; i++) {
      initialStatus[i] = 'not_visited';
    }
    initialStatus[1] = 'not_answered'; // first question is visited
    
    setQuestionStatus(initialStatus);
    setTimeLeft(duration * 60);
    setAppState('running');
  };

  const handleAutoSubmit = () => {
    setAppState('submitted');
  };

  const submitExam = () => {
    if (window.confirm("Are you sure you want to submit the exam? This action cannot be undone.")) {
      setAppState('submitted');
    }
  };

  const navigateToQuestion = (qNum) => {
    // Update previous question status if it was just visited and not answered
    if (questionStatus[currentQuestion] === 'not_visited') {
      updateStatus(currentQuestion, 'not_answered');
    } else if (questionStatus[currentQuestion] === 'not_answered' && answers[currentQuestion]) {
       updateStatus(currentQuestion, 'answered');
    }

    setCurrentQuestion(qNum);
    
    // Update new question status if not visited
    if (questionStatus[qNum] === 'not_visited') {
      updateStatus(qNum, 'not_answered');
    }
  };

  const updateStatus = (qNum, status) => {
    setQuestionStatus(prev => ({ ...prev, [qNum]: status }));
  };

  const handleAnswerChange = (val, type) => {
    if (type === 'mcq') {
      if (answers[currentQuestion]?.type === 'mcq' && answers[currentQuestion]?.value === val) {
        // Deselect
        const newAnswers = { ...answers };
        delete newAnswers[currentQuestion];
        setAnswers(newAnswers);
      } else {
        setAnswers(prev => ({ ...prev, [currentQuestion]: { type, value: val } }));
      }
    } else if (type === 'msq') {
      const currentVals = (answers[currentQuestion]?.type === 'msq') ? [...answers[currentQuestion].value] : [];
      let newVals;
      if (currentVals.includes(val)) {
        newVals = currentVals.filter(v => v !== val);
      } else {
        newVals = [...currentVals, val].sort();
      }
      
      if (newVals.length === 0) {
        const newAnswers = { ...answers };
        delete newAnswers[currentQuestion];
        setAnswers(newAnswers);
      } else {
        setAnswers(prev => ({ ...prev, [currentQuestion]: { type, value: newVals } }));
      }
    } else if (type === 'nat') {
      if (val === '') {
        const newAnswers = { ...answers };
        delete newAnswers[currentQuestion];
        setAnswers(newAnswers);
      } else {
        setAnswers(prev => ({ ...prev, [currentQuestion]: { type, value: val } }));
      }
    }
  };

  const clearResponse = () => {
    const newAnswers = { ...answers };
    delete newAnswers[currentQuestion];
    setAnswers(newAnswers);
    updateStatus(currentQuestion, 'not_answered');
  };

  const saveAndNext = () => {
    if (answers[currentQuestion]) {
      updateStatus(currentQuestion, 'answered');
    } else {
      updateStatus(currentQuestion, 'not_answered');
    }
    if (currentQuestion < totalQuestions) {
      navigateToQuestion(currentQuestion + 1);
    }
  };

  const markForReviewAndNext = () => {
    if (answers[currentQuestion]) {
      updateStatus(currentQuestion, 'answered_marked');
    } else {
      updateStatus(currentQuestion, 'marked');
    }
    if (currentQuestion < totalQuestions) {
      navigateToQuestion(currentQuestion + 1);
    }
  };

  // --- Formatting Helpers ---
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(3, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status, isActive) => {
    let baseColor = 'bg-gray-200 text-gray-700 border-gray-300'; // not_visited
    
    switch(status) {
      case 'answered': baseColor = 'bg-green-500 text-white border-green-600'; break;
      case 'not_answered': baseColor = 'bg-red-500 text-white border-red-600'; break;
      case 'marked': baseColor = 'bg-purple-500 text-white border-purple-600'; break;
      case 'answered_marked': baseColor = 'bg-purple-500 text-white border-purple-600'; break;
    }

    return `${baseColor} ${isActive ? 'ring-4 ring-blue-300 transform scale-110' : ''}`;
  };

  // --- Sub-components (Changed to render functions to prevent re-mounting) ---
  
  const renderSetupView = () => (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="bg-blue-600 p-6 text-white text-center">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-90" />
          <h1 className="text-3xl font-bold">GATE Mock Simulator</h1>
          <p className="text-blue-100 mt-2">Practice with real previous year papers in a CBT environment</p>
        </div>
        
        <div className="p-8 space-y-6">
          {/* File Upload Area */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">1. Upload Question Paper (PDF or Image)</label>
            <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-8 hover:bg-gray-50 transition-colors text-center cursor-pointer">
              <input 
                type="file" 
                accept="application/pdf,image/*" 
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {file ? (
                <div className="flex flex-col items-center text-green-600">
                  <CheckCircle2 className="w-10 h-10 mb-2" />
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-gray-500 mt-1">Click to change file</p>
                </div>
              ) : (
                <div className="flex flex-col items-center text-gray-500">
                  <Upload className="w-10 h-10 mb-2 text-blue-500" />
                  <p className="font-medium">Drag & drop or click to browse</p>
                  <p className="text-sm mt-1">Supports .PDF, .JPG, .PNG</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Duration (Minutes)</label>
              <input 
                type="number" 
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Total Questions</label>
              <input 
                type="number" 
                value={totalQuestions}
                onChange={(e) => setTotalQuestions(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4">
            <button 
              onClick={startExam}
              disabled={!file}
              className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg
                ${file ? 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-blue-500/30' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
            >
              <Play className="w-5 h-5" />
              Start Mock Test
            </button>
            <p className="text-xs text-center text-gray-400 mt-3">
              Ensure you are ready. The timer will begin immediately upon starting.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderExamView = () => {
    // Calculate stats
    const stats = { answered: 0, not_answered: 0, marked: 0, answered_marked: 0, not_visited: 0 };
    Object.values(questionStatus).forEach(s => {
      if(stats[s] !== undefined) stats[s]++;
    });

    // Virtual Calculator Logic
    const handleCalcClick = (val) => {
      if(val === '=') {
         try {
           let expr = calcInput.replace(/sin/g, 'Math.sin')
                               .replace(/cos/g, 'Math.cos')
                               .replace(/tan/g, 'Math.tan')
                               .replace(/log/g, 'Math.log10')
                               .replace(/ln/g, 'Math.log')
                               .replace(/sqrt/g, 'Math.sqrt')
                               .replace(/\^/g, '**');
           const res = new Function('"use strict";return (' + expr + ')')();
           setCalcInput(Number.isInteger(res) ? String(res) : String(Number(res).toFixed(4)));
         } catch(e) {
           setCalcInput('Error');
         }
      } else if (val === 'C') {
         setCalcInput('');
      } else if (val === 'Del') {
         if(calcInput !== 'Error') setCalcInput(calcInput.slice(0, -1));
      } else {
         if (calcInput === 'Error') setCalcInput(val);
         else setCalcInput(prev => prev + val);
      }
    };

    const calcButtons = [
      '7','8','9','/','C',
      '4','5','6','*','Del',
      '1','2','3','-','^',
      '0','.','=','+','sqrt',
      'sin','cos','tan','log','ln',
      '(',')'
    ];

    return (
      <div className="h-screen flex flex-col bg-gray-100 overflow-hidden font-sans relative">
        
        {/* Virtual Calculator Modal */}
        {isCalcOpen && (
          <div className="absolute top-16 right-[25rem] mr-4 bg-slate-800 text-white p-4 rounded-xl shadow-2xl z-50 w-72 border border-slate-600">
            <div className="flex justify-between items-center mb-3">
              <span className="font-bold flex items-center gap-2 text-sm"><CalcIcon className="w-4 h-4"/> GATE Calculator</span>
              <button onClick={() => setIsCalcOpen(false)} className="hover:text-red-400"><X className="w-5 h-5"/></button>
            </div>
            <div className="bg-slate-100 text-slate-900 text-right p-3 rounded-lg text-xl font-mono mb-4 h-14 flex items-center justify-end overflow-hidden break-all shadow-inner">
              {calcInput || '0'}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {calcButtons.map(btn => (
                <button 
                  key={btn} 
                  onClick={() => handleCalcClick(btn)}
                  className={`py-2 rounded font-semibold transition-colors 
                    ${['=','C','Del'].includes(btn) ? 'bg-orange-500 hover:bg-orange-600 shadow-md' : 
                      ['/','*','-','+','^','sqrt','sin','cos','tan','log','ln','(',')'].includes(btn) ? 'bg-slate-600 hover:bg-slate-500 shadow-md' : 
                      'bg-slate-700 hover:bg-slate-600 shadow-md'}`}
                >
                  {btn}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-gray-800 leading-tight">GATE Mock Examination</h2>
              <p className="text-xs text-gray-500 font-medium">Candidate Session</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsCalcOpen(!isCalcOpen)}
              className={`p-2 rounded-lg font-semibold flex items-center gap-2 transition-colors border shadow-sm ${isCalcOpen ? 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
            >
              <CalcIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Calculator</span>
            </button>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xl font-bold ${timeLeft < 300 ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-700'}`}>
              <Clock className="w-5 h-5" />
              {formatTime(timeLeft)}
            </div>
            <button 
              onClick={submitExam}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-bold shadow-sm transition-colors"
            >
              Submit Exam
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Left Panel: PDF/Image Viewer */}
          <div className="flex-1 bg-gray-50 border-r border-gray-200 relative flex flex-col">
            <div className="bg-slate-200 px-4 py-2 border-b border-slate-300 flex justify-between items-center text-sm font-semibold text-slate-700 shadow-inner z-10">
              <span>Question Paper Viewer</span>
              <span className="text-xs font-normal">Scroll to read full paper</span>
            </div>
            <div className="flex-1 overflow-auto relative">
              {fileType?.includes('image') ? (
                <img src={fileUrl} alt="Question Paper" className="w-full h-auto object-contain" />
              ) : (
                <iframe 
                  src={`${fileUrl}#toolbar=0&navpanes=0`} 
                  className="w-full h-full absolute inset-0 border-0"
                  title="PDF Viewer"
                />
              )}
            </div>
          </div>

          {/* Right Panel: OMR / Controls */}
          <div className="w-96 bg-white flex flex-col shrink-0 z-10 shadow-xl">
            
            {/* Active Question Input Area */}
            <div className="p-5 border-b border-gray-200 bg-blue-50/30 flex-1 overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-blue-900 border-b-2 border-blue-200 pb-1">Question {currentQuestion}</h3>
              </div>

              <div className="bg-white p-5 rounded-xl border border-blue-100 shadow-sm mb-6">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm font-semibold text-gray-700">Question Type:</p>
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    {['mcq', 'msq', 'nat'].map(type => (
                      <button
                        key={type}
                        onClick={() => {
                          setActiveTab(type);
                          // Clear previous answer if type is manually switched to prevent inconsistent state
                          if (answers[currentQuestion] && answers[currentQuestion].type !== type) {
                             clearResponse();
                          }
                        }}
                        className={`px-3 py-1 text-xs font-bold uppercase rounded-md transition-all ${activeTab === type ? 'bg-white shadow-sm text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* MCQ / MSQ Options */}
                {(activeTab === 'mcq' || activeTab === 'msq') && (
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {['A', 'B', 'C', 'D'].map(opt => {
                      const isSelected = activeTab === 'mcq' 
                        ? (answers[currentQuestion]?.value === opt && answers[currentQuestion]?.type === 'mcq')
                        : (answers[currentQuestion]?.type === 'msq' && answers[currentQuestion]?.value?.includes(opt));
                        
                      return (
                        <button
                          key={opt}
                          onClick={() => handleAnswerChange(opt, activeTab)}
                          className={`py-3 px-4 rounded-lg font-bold border-2 transition-all flex items-center justify-center gap-2
                            ${isSelected
                              ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
                              : 'bg-white border-gray-200 text-gray-700 hover:border-blue-300 hover:bg-blue-50'
                            }`}
                        >
                          {isSelected && <CheckCircle2 className="w-4 h-4" />}
                          Option {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* NAT Input */}
                {activeTab === 'nat' && (
                  <div className="mt-2 mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Numerical Answer</label>
                    <input 
                      type="text" 
                      placeholder="Enter value (e.g. 12.5)"
                      value={answers[currentQuestion]?.type === 'nat' ? answers[currentQuestion].value : ''}
                      onChange={(e) => handleAnswerChange(e.target.value, 'nat')}
                      className="w-full border-2 border-gray-200 rounded-lg p-3 text-lg font-mono focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors"
                    />
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 mt-auto">
                <button 
                  onClick={markForReviewAndNext}
                  className="py-2.5 px-2 bg-purple-100 text-purple-700 hover:bg-purple-200 border border-purple-200 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-1"
                >
                  <Bookmark className="w-4 h-4" /> Review & Next
                </button>
                <button 
                  onClick={clearResponse}
                  className="py-2.5 px-2 bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-1"
                >
                  <RefreshCcw className="w-4 h-4" /> Clear
                </button>
                <button 
                  onClick={saveAndNext}
                  className="col-span-2 py-3 bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-bold shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  Save & Next <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Question Palette Section */}
            <div className="h-2/5 border-t border-gray-200 bg-white flex flex-col">
              <div className="p-3 bg-gray-50 border-b border-gray-200 text-xs flex flex-wrap gap-2 justify-center font-medium">
                 <div className="flex items-center gap-1"><div className="w-3 h-3 bg-green-500 rounded-sm"></div> Answered ({stats.answered})</div>
                 <div className="flex items-center gap-1"><div className="w-3 h-3 bg-red-500 rounded-sm"></div> Not Answered ({stats.not_answered})</div>
                 <div className="flex items-center gap-1"><div className="w-3 h-3 bg-purple-500 rounded-sm"></div> Marked ({stats.marked + stats.answered_marked})</div>
                 <div className="flex items-center gap-1"><div className="w-3 h-3 bg-gray-200 border border-gray-300 rounded-sm"></div> Not Visited ({stats.not_visited})</div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                <div className="grid grid-cols-5 gap-2">
                  {Array.from({ length: totalQuestions }, (_, i) => i + 1).map(qNum => {
                    const status = questionStatus[qNum];
                    const isActive = currentQuestion === qNum;
                    return (
                      <button
                        key={qNum}
                        onClick={() => navigateToQuestion(qNum)}
                        className={`
                          h-10 rounded-md font-semibold text-sm border flex items-center justify-center transition-all relative
                          ${getStatusColor(status, isActive)}
                        `}
                      >
                        {qNum}
                        {status === 'answered_marked' && (
                          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-white"></div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Custom scrollbar styles can go into a style tag for simplicity without external css */}
        <style dangerouslySetInnerHTML={{__html: `
          .custom-scrollbar::-webkit-scrollbar { width: 6px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        `}} />
      </div>
    );
  };

  const renderResultView = () => {
    const downloadResponseSheet = () => {
      let csv = "Q.No.,Status,Your Answer,Question Type\n";
      for(let i=1; i<=totalQuestions; i++) {
         const ans = answers[i];
         const status = questionStatus[i];
         const val = ans ? (Array.isArray(ans.value) ? `"${ans.value.join(', ')}"` : `"${ans.value}"`) : '-';
         const type = ans ? ans.type.toUpperCase() : '-';
         csv += `${i},${status},${val},${type}\n`;
      }
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'GATE_Mock_Response_Sheet.csv';
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="min-h-screen bg-slate-50 p-6 font-sans">
        <div className="max-w-4xl mx-auto space-y-6">
          
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
              <CheckSquare className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Exam Submitted Successfully</h1>
            <p className="text-slate-500">Your recorded responses are shown below. Use the official answer key to evaluate your score.</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-blue-600 px-6 py-4 text-white flex justify-between items-center">
              <h2 className="text-lg font-semibold flex items-center gap-2"><FileText className="w-5 h-5"/> Recorded Responses</h2>
              <button 
                onClick={downloadResponseSheet}
                className="flex items-center gap-2 bg-white text-blue-700 px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-blue-50 transition-colors"
              >
                <Download className="w-4 h-4"/> Download CSV
              </button>
            </div>
            
            <div className="p-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="p-4 font-semibold text-slate-600">Q. No.</th>
                    <th className="p-4 font-semibold text-slate-600">Status</th>
                    <th className="p-4 font-semibold text-slate-600">Your Answer</th>
                    <th className="p-4 font-semibold text-slate-600">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Array.from({ length: totalQuestions }, (_, i) => i + 1).map(qNum => {
                    const ans = answers[qNum];
                    const isAttempted = !!ans;
                    return (
                      <tr key={qNum} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-medium text-slate-800">Question {qNum}</td>
                        <td className="p-4">
                          {isAttempted ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Attempted
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              Unattempted
                            </span>
                          )}
                        </td>
                        <td className="p-4 font-bold text-blue-700">
                          {isAttempted ? (Array.isArray(ans.value) ? ans.value.join(', ') : ans.value) : '-'}
                        </td>
                        <td className="p-4 text-sm text-slate-500 uppercase">
                          {isAttempted ? ans.type : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="flex justify-center pt-4 pb-12">
            <button 
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-slate-800 text-white rounded-xl font-semibold shadow-lg hover:bg-slate-700 transition-colors"
            >
              Start New Test
            </button>
          </div>

        </div>
      </div>
    );
  };

  // Main Render Logic
  return (
    <>
      {appState === 'setup' && renderSetupView()}
      {appState === 'running' && renderExamView()}
      {appState === 'submitted' && renderResultView()}
    </>
  );
}