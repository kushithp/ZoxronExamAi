import React from "react";
import { 
  BookOpen, 
  LayoutDashboard, 
  FileSpreadsheet, 
  Award, 
  Settings, 
  LogOut, 
  User, 
  Sparkles 
} from "lucide-react";
import { Session } from "../types";

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  session: Session;
  onLogout: () => void;
}

export default function Sidebar({ currentView, setView, session, onLogout }: SidebarProps) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "subjects", label: "Subjects & Papers", icon: BookOpen },
    { id: "important", label: "Important Questions", icon: Award },
    { id: "profile", label: "Profile & Settings", icon: Settings },
  ];

  return (
    <div id="sidebar-container" className="w-64 bg-white border-r border-slate-200 text-slate-800 flex flex-col h-screen sticky top-0">
      {/* Brand Header */}
      <div id="sidebar-brand" className="p-6 border-b border-slate-100 flex items-center space-x-3">
        <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-sm shadow-indigo-600/10">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">
            ExamIQ
          </span>
          <span className="block text-[10px] text-slate-400 font-medium tracking-wider uppercase">
            AI Analyzer MVP
          </span>
        </div>
      </div>

      {/* Nav List */}
      <nav id="sidebar-nav" className="flex-1 px-4 py-6 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/10"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Session Footer */}
      <div id="sidebar-footer" className="p-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
            {session.user?.name ? session.user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-800 truncate">
              {session.user?.name || "Student User"}
            </p>
            <p className="text-[10px] text-slate-400 truncate">
              {session.user?.email || "student@examiq.com"}
            </p>
          </div>
        </div>

        <button
          id="btn-logout"
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 text-slate-600 text-xs font-semibold transition-all duration-150 cursor-pointer shadow-sm bg-white"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
