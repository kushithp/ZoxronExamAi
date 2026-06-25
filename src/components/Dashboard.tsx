import React, { useState, useEffect } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import { 
  BookOpen, 
  FileText, 
  HelpCircle, 
  RefreshCw, 
  AlertTriangle,
  Flame,
  TrendingUp,
  Download
} from "lucide-react";

interface DashboardProps {
  sessionToken: string;
}

interface Totals {
  subjects: number;
  papers: number;
  questions: number;
  repeatedTopics: number;
  importantQuestions: number;
}

interface ChartsData {
  marksDistribution: { name: string; value: number }[];
  moduleDistribution: { name: string; count: number }[];
  uploadActivity: { name: string; papers: number }[];
  mostRepeatedTopics: { name: string; frequency: number }[];
}

export default function Dashboard({ sessionToken }: DashboardProps) {
  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState<Totals>({
    subjects: 0,
    papers: 0,
    questions: 0,
    repeatedTopics: 0,
    importantQuestions: 0
  });
  const [charts, setCharts] = useState<ChartsData>({
    marksDistribution: [],
    moduleDistribution: [],
    uploadActivity: [],
    mostRepeatedTopics: []
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/analytics/dashboard", {
        headers: {
          "Authorization": `Bearer ${sessionToken}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setTotals(data.totals);
        setCharts(data.charts);
      }
    } catch (err) {
      console.error("Failed to load dashboard statistics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [sessionToken]);

  // Color theme variables for recharts
  const COLORS = ["#6366f1", "#06b6d4", "#a855f7", "#ec4899", "#f59e0b"];

  if (loading) {
    return (
      <div id="dashboard-loading" className="flex-1 flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
        <p className="text-sm">Calculating intelligence stats and analytics...</p>
      </div>
    );
  }

  return (
    <div id="dashboard-view" className="space-y-8 p-8 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <div id="dashboard-header" className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Analytical Overview</h1>
          <p className="text-slate-500 text-sm mt-1">
            Real-time trends, frequency mapping, and weight indicators across compiled papers.
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="flex items-center space-x-2 px-4 py-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 text-slate-700 text-sm font-medium transition-all shadow-sm"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh Analysis</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div id="dashboard-kpis" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Subjects</span>
            <span className="text-2xl font-bold text-slate-900">{totals.subjects}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-cyan-50 text-cyan-600 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Papers Uploaded</span>
            <span className="text-2xl font-bold text-slate-900">{totals.papers}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Questions</span>
            <span className="text-2xl font-bold text-slate-900">{totals.questions}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Repeated Topics</span>
            <span className="text-2xl font-bold text-slate-900">{totals.repeatedTopics}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">High Priority</span>
            <span className="text-2xl font-bold text-slate-900">{totals.importantQuestions}</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div id="dashboard-charts" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Module-Wise Trend Analysis */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Module-Wise Question Distribution</h3>
            <p className="text-slate-500 text-xs">Analysis of questions mapping directly to college syllabus modules.</p>
          </div>
          <div className="h-64">
            {charts.moduleDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.moduleDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", borderRadius: "12px", boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)" }}
                    labelStyle={{ color: "#0f172a", fontWeight: "bold" }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">No analysis data available.</div>
            )}
          </div>
        </div>

        {/* Marks Weightage Allocation */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Marks Distribution Percentage</h3>
            <p className="text-slate-500 text-xs">Proportion of high-weight (10M) vs short-answer questions.</p>
          </div>
          <div className="h-64 flex items-center justify-center">
            {charts.marksDistribution.length > 0 ? (
              <div className="w-full h-full flex flex-col md:flex-row items-center justify-between">
                <div className="w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.marksDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {charts.marksDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", borderRadius: "12px", boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-1/2 space-y-2 px-6">
                  {charts.marksDistribution.map((entry, index) => (
                    <div key={entry.name} className="flex items-center justify-between text-xs font-semibold text-slate-500">
                      <div className="flex items-center space-x-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        <span>{entry.name}</span>
                      </div>
                      <span className="text-slate-900">{entry.value} Qs</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">No analysis data available.</div>
            )}
          </div>
        </div>

        {/* Upload Activity History */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Upload Density & Year Mapping</h3>
            <p className="text-slate-500 text-xs">Number of archived question papers per calendar exam year.</p>
          </div>
          <div className="h-64">
            {charts.uploadActivity.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.uploadActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", borderRadius: "12px", boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)" }} />
                  <Line type="monotone" dataKey="papers" stroke="#06b6d4" strokeWidth={3} dot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">No analysis data available.</div>
            )}
          </div>
        </div>

        {/* Most Repeated Conceptual Topics */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Most Frequently Repeated Topics</h3>
            <p className="text-slate-500 text-xs">Recurring conceptual categories grouped semantically by AI.</p>
          </div>
          <div className="h-64 flex flex-col justify-center space-y-4">
            {charts.mostRepeatedTopics.length > 0 ? (
              <div className="space-y-4">
                {charts.mostRepeatedTopics.map((topic, index) => (
                  <div key={topic.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700 truncate max-w-[80%]">{topic.name}</span>
                      <span className="text-indigo-600">{topic.frequency} Appearances</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${Math.min((topic.frequency / 5) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No repeated questions detected yet. Upload more papers to see frequencies.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
