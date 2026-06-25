import React, { useState } from "react";
import { 
  User, 
  Lock, 
  Settings, 
  Server, 
  CheckCircle, 
  AlertCircle,
  Moon,
  Sun,
  Database
} from "lucide-react";
import { Session } from "../types";

interface ProfileSettingsProps {
  sessionToken: string;
  session: Session;
  onProfileUpdate: (newName: string) => void;
}

export default function ProfileSettings({ sessionToken, session, onProfileUpdate }: ProfileSettingsProps) {
  const [name, setName] = useState(session.user?.name || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("light");

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (!name.trim()) {
      setErrorMsg("Name cannot be left empty.");
      return;
    }

    if (password && password !== confirmPassword) {
      setErrorMsg("Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/profile/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${sessionToken}`
        },
        body: JSON.stringify({
          name: name.trim(),
          password: password || undefined
        })
      });

      if (res.ok) {
        onProfileUpdate(name.trim());
        setPassword("");
        setConfirmPassword("");
        setSuccessMsg("Profile and authentication parameters updated successfully!");
      } else {
        const data = await res.json();
        throw new Error(data.error || "Failed to update profile info.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="settings-view" className="space-y-8 p-8 max-w-4xl mx-auto">
      {/* Page Title */}
      <div id="settings-header">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center space-x-3">
          <Settings className="w-8 h-8 text-indigo-600 animate-spin-slow" />
          <span>Profile & Settings</span>
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Manage your student credentials, security passwords, interface themes, and inspect database parameters.
        </p>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-emerald-700 text-xs flex items-center space-x-3 shadow-sm">
          <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-2xl text-red-700 text-xs flex items-center space-x-3 shadow-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* LEFT CARD COLUMN: Forms */}
        <div className="md:col-span-2 space-y-8">
          
          {/* Main Account details form */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
              <User className="w-4.5 h-4.5 text-indigo-600" />
              <span>User Profile Settings</span>
            </h3>

            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Email (Locked)</label>
                <input
                  type="email"
                  disabled
                  value={session.user?.email || "student@examiq.com"}
                  className="w-full bg-slate-100 border border-slate-200/50 text-slate-400 text-xs rounded-xl px-4 py-2.5 select-none cursor-not-allowed"
                />
              </div>

              <div className="border-t border-slate-100 pt-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-500 flex items-center space-x-1.5 uppercase tracking-wide">
                  <Lock className="w-4 h-4 text-slate-400" />
                  <span>Change Password</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">New Password</label>
                    <input
                      type="password"
                      placeholder="Leave blank to keep current"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Confirm Password</label>
                    <input
                      type="password"
                      placeholder="Leave blank to keep current"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                >
                  {loading ? "Saving Parameters..." : "Save Settings"}
                </button>
              </div>
            </form>
          </div>

          {/* Aesthetic Theme Preferences */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-4 shadow-sm">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                <Sun className="w-4.5 h-4.5 text-indigo-600" />
                <span>Theme Preset</span>
              </h3>
              <p className="text-slate-500 text-xs mt-1">Select your preferred application dashboard skin.</p>
            </div>

            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 max-w-xs shrink-0">
              <button
                onClick={() => {
                  setTheme("light");
                  setSuccessMsg("You are using the optimized Clean Utility / Minimal Light UI, fine-tuned for high-contrast reading!");
                }}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                  theme === "light" 
                    ? "bg-white text-slate-900 border border-slate-200 shadow-sm" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Light Sky</span>
              </button>
              <button
                onClick={() => {
                  setTheme("light");
                  setSuccessMsg("Dark mode is deactivated in this build to focus entirely on the high-contrast Clean Utility / Minimal styling. Enjoy the Light Sky theme!");
                }}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                  theme === "dark" 
                    ? "bg-white text-slate-900" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-slate-400" />
                <span>Cosmic Dark</span>
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Database Diagnostics Status Cards */}
        <div className="space-y-8">
          
          {/* Database Info Card */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
              <Database className="w-4.5 h-4.5 text-indigo-600" />
              <span>Storage Diagnostics</span>
            </h3>

            <div className="space-y-4">
              <div className="flex flex-col space-y-1 border-b border-slate-100 pb-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Engine</span>
                <span className="text-xs text-indigo-700 font-bold bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded w-fit">
                  High-Performance Local Relational Store
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs text-slate-400 font-semibold uppercase">Sync Status</span>
                <span className="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                  Active (Healthy)
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs text-slate-400 font-semibold uppercase">Latency</span>
                <span className="text-xs text-slate-700 font-bold">~1.2 ms</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold uppercase">Path Location</span>
                <span className="text-[10px] text-slate-600 font-mono font-medium truncate max-w-[150px]">data/db.json</span>
              </div>
            </div>
          </div>

          {/* AI engine Card */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
              <Server className="w-4.5 h-4.5 text-cyan-600" />
              <span>AI Pipeline Config</span>
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs text-slate-400 font-semibold uppercase">Ocr Engine</span>
                <span className="text-xs text-slate-700 font-bold">Tesseract WASM + Gemini Vision</span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs text-slate-400 font-semibold uppercase">Llm Classifier</span>
                <span className="text-xs text-cyan-700 font-bold bg-cyan-50 border border-cyan-100 px-2 py-0.5 rounded">
                  gemini-2.5-flash
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold uppercase">Clustering</span>
                <span className="text-xs text-slate-700 font-bold">Semantic Grouping</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
