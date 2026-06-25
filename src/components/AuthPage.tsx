import React, { useState } from "react";
import { 
  Sparkles, 
  User, 
  Mail, 
  Lock, 
  ArrowRight, 
  AlertCircle,
  HelpCircle,
  ArrowLeft
} from "lucide-react";

interface AuthPageProps {
  onSuccess: (sessionToken: string, user: { id: string; name: string; email: string }) => void;
  onBack: () => void;
  initialMode?: "login" | "register";
}

export default function AuthPage({ onSuccess, onBack, initialMode = "login" }: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  
  // Input fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (mode === "register") {
      if (!name.trim() || !email.trim() || !password.trim()) {
        setErrorMsg("All registration fields are required.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match!");
        return;
      }
    } else {
      if (!email.trim() || !password.trim()) {
        setErrorMsg("Email and password are required.");
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload = mode === "register" 
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        // Success! Authenticate
        onSuccess(data.user.id, data.user);
      } else {
        throw new Error(data.error || "Authentication failed.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-page" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center px-6 py-12 selection:bg-indigo-100 selection:text-indigo-900 relative overflow-hidden">
      
      {/* Decorative backdrop glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-100 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Back to Home Button */}
      <button
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center space-x-1.5 px-4 py-2 text-slate-600 hover:text-slate-800 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      {/* Brand Header */}
      <div id="auth-brand" className="mb-8 text-center flex flex-col items-center space-y-4">
        <div className="bg-indigo-600 p-2.5 rounded-2xl text-white w-fit shadow-lg shadow-indigo-600/10">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h2 className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">
            ExamIQ Analytics
          </h2>
          <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
            Access previous paper insights board
          </span>
        </div>
      </div>

      {/* Form Card Container */}
      <div id="auth-card" className="w-full max-w-md bg-white border border-slate-200 p-8 rounded-3xl space-y-6 relative z-10 shadow-lg">
        
        <div className="text-center">
          <h3 className="text-lg font-bold text-slate-850">
            {mode === "login" ? "Sign In to Workspace" : "Register Scholar Account"}
          </h3>
          <p className="text-slate-500 text-xs mt-1">
            {mode === "login" 
              ? "Access preloaded Operating Systems study data" 
              : "Get instant access to OCR analysis engines"
            }
          </p>
        </div>

        {errorMsg && (
          <div id="auth-error" className="bg-red-50 border border-red-200 p-4 rounded-2xl text-red-700 text-xs flex items-start space-x-3 leading-relaxed">
            <AlertCircle className="w-4.5 h-4.5 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Demo info note */}
        {mode === "login" && (
          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl text-indigo-700 text-[10px] leading-relaxed space-y-1 shadow-sm">
            <p className="font-bold text-indigo-800">✨ Live Demo Access Credentials:</p>
            <p>Email: <strong className="text-slate-900 font-bold select-all">kushithx@gmail.com</strong></p>
            <p>Password: <strong className="text-slate-900 font-bold select-all">admin123</strong> (or register a custom email!)</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Name Field (Only for register) */}
          {mode === "register" && (
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Alex Johnson"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 text-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                placeholder="kushithx@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 text-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 text-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
              />
            </div>
          </div>

          {/* Confirm Password Field (Only for register) */}
          {mode === "register" && (
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-slate-50 text-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 text-white text-xs font-bold rounded-xl shadow-md transition-all group pt-3 cursor-pointer"
          >
            <span>{loading ? "Authenticating Parameters..." : mode === "login" ? "Login to Dashboard" : "Initiate Scholar License"}</span>
            {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        {/* Form View Switcher */}
        <div className="text-center text-xs font-semibold pt-4 border-t border-slate-100">
          {mode === "login" ? (
            <span className="text-slate-500">
              New to ExamIQ?{" "}
              <button
                type="button"
                onClick={() => { setMode("register"); setErrorMsg(""); }}
                className="text-indigo-600 hover:underline font-bold"
              >
                Create an account
              </button>
            </span>
          ) : (
            <span className="text-slate-500">
              Already registered?{" "}
              <button
                type="button"
                onClick={() => { setMode("login"); setErrorMsg(""); }}
                className="text-indigo-600 hover:underline font-bold"
              >
                Sign in to workspace
              </button>
            </span>
          )}
        </div>

      </div>

    </div>
  );
}
