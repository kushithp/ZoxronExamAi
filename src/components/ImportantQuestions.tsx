import React, { useState, useEffect } from "react";
import { 
  Award, 
  Search, 
  BookOpen, 
  Filter, 
  FileDown, 
  RefreshCw, 
  CheckCircle, 
  Calendar, 
  HelpCircle,
  TrendingUp,
  Sparkles
} from "lucide-react";
import { Subject, ImportantQuestion } from "../types";

interface ImportantQuestionsProps {
  sessionToken: string;
}

export default function ImportantQuestions({ sessionToken }: ImportantQuestionsProps) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Tab selector (top10, top20, top50)
  const [activeTab, setActiveTab] = useState<"top10" | "top20" | "top50">("top10");

  // Filter States
  const [selectedModule, setSelectedModule] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [keywordSearch, setKeywordSearch] = useState("");

  // Fetched Questions lists
  const [top10, setTop10] = useState<ImportantQuestion[]>([]);
  const [top20, setTop20] = useState<ImportantQuestion[]>([]);
  const [top50, setTop50] = useState<ImportantQuestion[]>([]);
  const [allQuestions, setAllQuestions] = useState<ImportantQuestion[]>([]);

  // Fetch subjects initially
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await fetch("/api/subjects", {
          headers: { "Authorization": `Bearer ${sessionToken}` }
        });
        if (res.ok) {
          const data = await res.json();
          setSubjects(data);
          if (data.length > 0) {
            setSelectedSubjectId(data[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to fetch subjects", err);
      }
    };
    fetchSubjects();
  }, [sessionToken]);

  // Fetch analysis questions when subject or filter changes
  const fetchAnalysis = async () => {
    if (!selectedSubjectId) return;
    setLoading(true);
    try {
      let url = `/api/analytics/important?subjectId=${selectedSubjectId}`;
      if (selectedModule) url += `&module=${selectedModule}`;
      if (selectedSemester) url += `&semester=${encodeURIComponent(selectedSemester)}`;

      const res = await fetch(url, {
        headers: { "Authorization": `Bearer ${sessionToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTop10(data.top10 || []);
        setTop20(data.top20 || []);
        setTop50(data.top50 || []);
        setAllQuestions(data.all || []);
      }
    } catch (err) {
      console.error("Error loading analysis list", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, [selectedSubjectId, selectedModule, selectedSemester, sessionToken]);

  // Global search keyword filter
  const getActiveList = () => {
    let baseList = [];
    if (activeTab === "top10") baseList = top10;
    else if (activeTab === "top20") baseList = top20;
    else baseList = top50;

    if (keywordSearch.trim()) {
      const clean = keywordSearch.toLowerCase();
      return baseList.filter((q) => 
        q.questionText.toLowerCase().includes(clean) || 
        q.topicName.toLowerCase().includes(clean)
      );
    }
    return baseList;
  };

  const handleExportPDF = () => {
    const subjectName = subjects.find(s => s.id === selectedSubjectId)?.name || "Subject Analysis";
    
    // Create highly printable document popup
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const listToPrint = getActiveList();
    
    let rowsHtml = listToPrint.map((q, i) => `
      <div style="padding: 18px; border-bottom: 1px solid #e2e8f0; page-break-inside: avoid;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span style="font-weight: bold; font-size: 14px; color: #4f46e5;">#${i + 1} Ranking</span>
          <div style="font-size: 11px; font-weight: bold; color: #475569;">
            <span style="background: #f1f5f9; padding: 3px 8px; border-radius: 4px; margin-right: 6px;">Module ${q.module}</span>
            <span style="background: #e0f2fe; padding: 3px 8px; border-radius: 4px; color: #0369a1;">${q.averageMarks} Marks</span>
          </div>
        </div>
        <p style="font-size: 13px; color: #1e293b; margin: 8px 0; line-height: 1.5; font-weight: 500;">
          "${q.questionText}"
        </p>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #64748b; margin-top: 10px;">
          <span>Topic: <strong>${q.topicName}</strong></span>
          <span>Appearances: <strong>${q.frequency} Papers</strong> (${q.yearsAppeared.join(", ")})</span>
        </div>
      </div>
    `).join("");

    printWindow.document.write(`
      <html>
        <head>
          <title>ExamIQ Analysis - ${subjectName}</title>
          <style>
            body { font-family: 'Inter', system-ui, sans-serif; padding: 40px; color: #1e293b; }
            h1 { font-size: 24px; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
            p { font-size: 13px; color: #475569; margin-top: 0; }
            .header-bar { border-bottom: 3px solid #6366f1; padding-bottom: 20px; margin-bottom: 30px; }
            .meta-box { background: #f8fafc; border: 1px solid #f1f5f9; padding: 12px; border-radius: 8px; font-size: 12px; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="header-bar">
            <h1>ExamIQ AI Analysis Report</h1>
            <p>Subject: <strong>${subjectName}</strong> • Generated dynamically on ${new Date().toLocaleDateString()}</p>
          </div>
          <div class="meta-box">
            This report lists the high-importance examination questions generated automatically by ExamIQ's importance algorithm. 
            The algorithm ranks questions using occurrences (frequency), marks allocation, and paper recency weightage.
          </div>
          <div style="border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
            ${rowsHtml}
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const activeQuestionsList = getActiveList();

  return (
    <div id="important-questions-view" className="space-y-8 p-8 max-w-7xl mx-auto">
      
      {/* Title Header */}
      <div id="important-header" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center space-x-3">
            <Award className="w-8 h-8 text-indigo-600 animate-pulse" />
            <span>High-Priority Question Index</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Browse examination questions ranked by recurring occurrences, marks weight, and calendar recency.
          </p>
        </div>

        {/* Subject Dropdown Select */}
        <div className="flex items-center space-x-3 self-start md:self-center">
          <BookOpen className="w-5 h-5 text-slate-400 shrink-0" />
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="bg-white border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 font-semibold shadow-sm"
          >
            <option value="">-- Choose Subject --</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>{sub.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div id="filter-bar" className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-sm">
        {/* Search Input */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search questions or specific topics..."
            value={keywordSearch}
            onChange={(e) => setKeywordSearch(e.target.value)}
            className="w-full bg-slate-50 text-slate-800 pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
          />
        </div>

        {/* Module Filter */}
        <div className="flex items-center space-x-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-4 py-2.5 focus:outline-none w-full md:w-40 font-semibold hover:bg-slate-100 transition-all"
          >
            <option value="">All Modules</option>
            <option value="1">Module 1</option>
            <option value="2">Module 2</option>
            <option value="3">Module 3</option>
            <option value="4">Module 4</option>
            <option value="5">Module 5</option>
          </select>
        </div>

        {/* Semester Filter */}
        <div className="w-full md:w-auto">
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-4 py-2.5 focus:outline-none w-full md:w-44 font-semibold hover:bg-slate-100 transition-all"
          >
            <option value="">All Semesters</option>
            <option value="Semester 1">Semester 1</option>
            <option value="Semester 2">Semester 2</option>
            <option value="Semester 3">Semester 3</option>
            <option value="Semester 4">Semester 4</option>
            <option value="Semester 5">Semester 5</option>
            <option value="Semester 6">Semester 6</option>
            <option value="Semester 7">Semester 7</option>
            <option value="Semester 8">Semester 8</option>
          </select>
        </div>

        {/* Clear Filters Button */}
        {(selectedModule || selectedSemester || keywordSearch) && (
          <button
            onClick={() => {
              setSelectedModule("");
              setSelectedSemester("");
              setKeywordSearch("");
            }}
            className="text-xs text-slate-500 hover:text-slate-800 shrink-0 font-bold hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Main List Area */}
      {!selectedSubjectId ? (
        <div className="text-center p-16 border border-slate-200 rounded-3xl bg-white text-slate-400 text-xs shadow-sm">
          Select an archived subject from the header dropdown to process important analytics.
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center p-16 text-slate-400">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mb-2" />
          <p className="text-xs font-semibold">Running ranking model and computing importance indicators...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* List Size Tabs & Print Action bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
              <button
                onClick={() => setActiveTab("top10")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "top10" 
                    ? "bg-indigo-600 text-white shadow-sm" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Top 10 Questions
              </button>
              <button
                onClick={() => setActiveTab("top20")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "top20" 
                    ? "bg-indigo-600 text-white shadow-sm" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Top 20 Questions
              </button>
              <button
                onClick={() => setActiveTab("top50")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "top50" 
                    ? "bg-indigo-600 text-white shadow-sm" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Top 50 Questions
              </button>
            </div>

            <button
              onClick={handleExportPDF}
              className="flex items-center space-x-2 px-4 py-2.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-100 rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              <FileDown className="w-4 h-4" />
              <span>Export Selected PDF</span>
            </button>
          </div>

          {/* Render Questions List */}
          {activeQuestionsList.length > 0 ? (
            <div className="space-y-4">
              {activeQuestionsList.map((q, idx) => (
                <div 
                  key={q.id}
                  className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4 hover:border-indigo-300 transition-all duration-250 flex flex-col md:flex-row md:items-start justify-between gap-6"
                >
                  <div className="space-y-3 flex-1">
                    {/* Tags */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-indigo-50 text-indigo-600 border border-indigo-100 text-[10px] font-bold px-2.5 py-0.5 rounded-lg">
                        Ranking #{idx + 1}
                      </span>
                      <span className="bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-semibold px-2 py-0.5 rounded">
                        Module {q.module}
                      </span>
                      <span className="bg-cyan-50 text-cyan-600 border border-cyan-100 text-[10px] font-semibold px-2 py-0.5 rounded">
                        {q.averageMarks} Marks (Avg)
                      </span>
                    </div>

                    {/* Question text */}
                    <p className="text-slate-800 font-bold text-sm leading-relaxed">
                      "{q.questionText}"
                    </p>

                    {/* Meta info footer */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 text-[11px] font-medium uppercase tracking-wide">
                      <span>Concept Topic: <strong className="text-slate-700 font-bold">{q.topicName}</strong></span>
                      <span>•</span>
                      <span>Appeared in: <strong className="text-indigo-600 font-bold">{q.frequency} Exam Papers</strong></span>
                      <span>•</span>
                      <span>Years: <strong className="text-slate-700 font-bold">{q.yearsAppeared.join(", ")}</strong></span>
                    </div>
                  </div>

                  {/* Importance score badge */}
                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex flex-col items-center justify-center min-w-[100px] text-center shrink-0 shadow-inner">
                    <TrendingUp className="w-5 h-5 text-indigo-600 mb-1" />
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Importance</span>
                    <span className="text-lg font-extrabold text-indigo-600">{q.importanceScore}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-16 text-center border border-dashed border-slate-200 rounded-3xl text-slate-400 bg-white text-xs shadow-sm">
              No important question classifications match your current search queries or unit filters.
            </div>
          )}
        </div>
      )}

    </div>
  );
}
