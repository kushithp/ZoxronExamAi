import React from "react";
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Layers, 
  Flame, 
  BarChart4, 
  FileCheck,
  CheckCircle
} from "lucide-react";

interface LandingPageProps {
  onStart: () => void;
  onLogin: () => void;
}

export default function LandingPage({ onStart, onLogin }: LandingPageProps) {
  return (
    <div id="landing-page" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Top Navbar */}
      <header id="landing-nav" className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-slate-200/60">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-sm shadow-indigo-600/10">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">
            ExamIQ
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={onLogin}
            className="text-slate-600 hover:text-slate-900 text-xs font-bold transition-all cursor-pointer"
          >
            Sign In
          </button>
          <button
            onClick={onStart}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            Launch Free Analyzer
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section id="landing-hero" className="flex-1 max-w-7xl mx-auto px-6 py-20 flex flex-col items-center justify-center text-center space-y-8">
        <div className="inline-flex items-center space-x-2 bg-indigo-50 border border-indigo-100 px-3.5 py-1 rounded-full text-indigo-700 text-[10px] font-bold uppercase tracking-wider shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Now Powered by Gemini 3.5 AI Engine</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-4xl leading-tight text-slate-900">
          Surgical Exam Analysis.<br />
          Zero Manual Entry.
        </h1>

        <p className="text-slate-600 text-sm md:text-base max-w-2xl leading-relaxed">
          Upload PDF or image question papers. Instantly extract questions, map modules, cluster semantically identical queries, and deduce the high-priority questions to study.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={onStart}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-2xl shadow-sm transition-all group cursor-pointer"
          >
            <span>Analyze Question Papers</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          <a
            href="#how-it-works"
            className="w-full sm:w-auto px-8 py-4 border border-slate-200 hover:bg-slate-100 text-slate-700 bg-white text-sm font-semibold rounded-2xl transition-all text-center shadow-sm"
          >
            See How It Works
          </a>
        </div>

        {/* Live Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-12 max-w-3xl w-full border-t border-slate-200">
          <div>
            <span className="block text-3xl font-extrabold text-indigo-600">99.4%</span>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">OCR Accuracy</span>
          </div>
          <div>
            <span className="block text-3xl font-extrabold text-cyan-600">&lt; 3 Seconds</span>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">AI Classification</span>
          </div>
          <div>
            <span className="block text-3xl font-extrabold text-purple-600">Zero</span>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Manual Formatting</span>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section id="landing-features" className="bg-white border-y border-slate-200 py-24">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          <div className="text-center space-y-3">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Core Intelligent Features</h2>
            <p className="text-slate-500 text-xs max-w-md mx-auto">
              Engineered systematically to turn piles of chaotic papers into organized structural study boards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 space-y-4 shadow-sm hover:border-indigo-200 hover:bg-slate-50/50 transition-all duration-200">
              <div className="p-3 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl w-fit">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">WASM OCR Parser</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Run local OCR text extractions using client-side Tesseract.js combined with robust multimodal server-side Gemini image models.
              </p>
            </div>

            <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 space-y-4 shadow-sm hover:border-cyan-200 hover:bg-slate-50/50 transition-all duration-200">
              <div className="p-3 bg-cyan-50 text-cyan-600 border border-cyan-100 rounded-xl w-fit">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Semantic Clustering</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                AI automatically recognizes that "Discuss Deadlock Prevention" and "What is Deadlock? How to prevent it" belong to the same topic cluster.
              </p>
            </div>

            <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 space-y-4 shadow-sm hover:border-amber-200 hover:bg-slate-50/50 transition-all duration-200">
              <div className="p-3 bg-amber-50 text-amber-600 border border-amber-100 rounded-xl w-fit">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Priority Score Engine</h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Auto-ranks topics using occurrences frequency, weightage marks, and recency coefficients, serving top 10/20/50 study cards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works List */}
      <section id="how-it-works" className="py-24 max-w-7xl mx-auto px-6 space-y-16">
        <div className="text-center space-y-3">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Simple Three Step Workflow</h2>
          <p className="text-slate-500 text-xs max-w-md mx-auto">
            ExamIQ processes chaotic papers into beautifully organized intelligence in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          <div className="space-y-4 text-center md:text-left bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-xs text-white mx-auto md:mx-0 shadow-sm">
              01
            </div>
            <h3 className="text-sm font-bold text-slate-800">Upload Paper</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Create a subject board and folder, then drag and drop any exam PDF or image file.
            </p>
          </div>

          <div className="space-y-4 text-center md:text-left bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-xs text-white mx-auto md:mx-0 shadow-sm">
              02
            </div>
            <h3 className="text-sm font-bold text-slate-800">AI Processing</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Tesseract and Gemini extract raw text, detect marks, modules, and map similarity classifications.
            </p>
          </div>

          <div className="space-y-4 text-center md:text-left bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-xs text-white mx-auto md:mx-0 shadow-sm">
              03
            </div>
            <h3 className="text-sm font-bold text-slate-800">Study Analytics</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Browse structured trends charts, download PDF lists of repeated questions, and master exams.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Tiers */}
      <section id="landing-pricing" className="bg-slate-50 border-t border-slate-200 py-24">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          <div className="text-center space-y-3">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Simple, Transparent Pricing</h2>
            <p className="text-slate-500 text-xs max-w-sm mx-auto">
              Choose the license tier that fits your course study needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free plan */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-6 shadow-sm">
              <div className="space-y-4">
                <div>
                  <span className="block text-xs font-bold text-indigo-600 uppercase tracking-wide">Scholar tier</span>
                  <span className="text-3xl font-extrabold text-slate-900">$0</span>
                  <span className="text-slate-400 text-xs font-semibold ml-1">/ Month</span>
                </div>
                <p className="text-slate-600 text-xs">Full access to previous paper indexing, OCR pipeline, and important queries calculation.</p>
                <ul className="space-y-2 text-xs text-slate-500">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Unlimited Subject Directories</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Gemini-3.5-flash AI Classification</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Export Print Ready Reports</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={onStart}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer border border-slate-200 shadow-sm"
              >
                Access Scholarship Tier
              </button>
            </div>

            {/* Premium plan placeholder */}
            <div className="bg-white p-8 rounded-2xl border border-indigo-200 flex flex-col justify-between space-y-6 relative overflow-hidden shadow-md ring-4 ring-indigo-50">
              <div className="absolute top-0 right-0 bg-indigo-600 text-white font-bold text-[9px] uppercase px-3.5 py-1 rounded-bl-xl tracking-wider">
                Enterprise
              </div>
              <div className="space-y-4">
                <div>
                  <span className="block text-xs font-bold text-indigo-600 uppercase tracking-wide">Academic Department</span>
                  <span className="text-3xl font-extrabold text-slate-900">$9</span>
                  <span className="text-slate-400 text-xs font-semibold ml-1">/ Scholar</span>
                </div>
                <p className="text-slate-600 text-xs">For entire university classes and coaching centers tracking multiple curriculums.</p>
                <ul className="space-y-2 text-xs text-slate-500">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Everything in Scholar Tier</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Priority Processing Speed</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Team / Shared Folder Boards</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={onStart}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer"
              >
                Launch Scholar Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="landing-footer" className="w-full py-12 border-t border-slate-800 bg-slate-900 text-slate-300">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between text-slate-400 text-[11px] font-semibold gap-4">
          <div className="flex items-center space-x-2">
            <span className="text-white font-extrabold text-xs">ExamIQ</span>
            <span>•</span>
            <span>AI Previous Year Exam Papers Indexer</span>
          </div>
          <span>© 2026 ExamIQ. Crafted for student excellence.</span>
        </div>
      </footer>

    </div>
  );
}
