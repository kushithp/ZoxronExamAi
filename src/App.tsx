import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar.js";
import Dashboard from "./components/Dashboard.js";
import SubjectsExplorer from "./components/SubjectsExplorer.js";
import PaperUpload from "./components/PaperUpload.js";
import ImportantQuestions from "./components/ImportantQuestions.js";
import ProfileSettings from "./components/ProfileSettings.js";
import LandingPage from "./components/LandingPage.js";
import AuthPage from "./components/AuthPage.js";
import { Session } from "./types.js";

export default function App() {
  const [currentView, setCurrentView] = useState<string>("landing");
  const [sessionToken, setSessionToken] = useState<string>("");
  const [session, setSession] = useState<Session>({ user: null });
  
  // Transition context state for file upload
  const [uploadSubjectId, setUploadSubjectId] = useState("");
  const [uploadFolderId, setUploadFolderId] = useState("");

  // Check for existing session in LocalStorage on startup
  useEffect(() => {
    const cached = localStorage.getItem("examiq_session");
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed.token && parsed.user) {
          setSessionToken(parsed.token);
          setSession({ user: parsed.user });
          setCurrentView("dashboard");
        }
      } catch (err) {
        console.error("Failed to parse cached session parameters:", err);
      }
    }
  }, []);

  const handleAuthSuccess = (token: string, user: { id: string; name: string; email: string }) => {
    setSessionToken(token);
    setSession({ user });
    localStorage.setItem("examiq_session", JSON.stringify({ token, user }));
    setCurrentView("dashboard");
  };

  const handleLogout = () => {
    setSessionToken("");
    setSession({ user: null });
    localStorage.removeItem("examiq_session");
    setCurrentView("landing");
  };

  const handleProfileUpdate = (newName: string) => {
    if (session.user) {
      const updatedUser = { ...session.user, name: newName };
      setSession({ user: updatedUser });
      localStorage.setItem(
        "examiq_session",
        JSON.stringify({ token: sessionToken, user: updatedUser })
      );
    }
  };

  // Navigates to OCR Upload panel for specific folder
  const handleOpenUpload = (subId: string, foldId: string) => {
    setUploadSubjectId(subId);
    setUploadFolderId(foldId);
    setCurrentView("upload");
  };

  // Render content according to currentView state
  const renderViewContent = () => {
    switch (currentView) {
      case "dashboard":
        return <Dashboard sessionToken={sessionToken} />;
      case "subjects":
        return (
          <SubjectsExplorer
            sessionToken={sessionToken}
            onOpenUpload={handleOpenUpload}
          />
        );
      case "important":
        return <ImportantQuestions sessionToken={sessionToken} />;
      case "profile":
        return (
          <ProfileSettings
            sessionToken={sessionToken}
            session={session}
            onProfileUpdate={handleProfileUpdate}
          />
        );
      case "upload":
        return (
          <div className="p-8">
            <PaperUpload
              sessionToken={sessionToken}
              initialSubjectId={uploadSubjectId}
              initialFolderId={uploadFolderId}
              onSuccess={() => setCurrentView("subjects")}
              onCancel={() => setCurrentView("subjects")}
            />
          </div>
        );
      default:
        return <Dashboard sessionToken={sessionToken} />;
    }
  };

  // Outer Router Layout
  if (currentView === "landing") {
    return (
      <LandingPage
        onStart={() => setCurrentView("register")}
        onLogin={() => setCurrentView("login")}
      />
    );
  }

  if (currentView === "login" || currentView === "register") {
    return (
      <AuthPage
        initialMode={currentView === "login" ? "login" : "register"}
        onBack={() => setCurrentView("landing")}
        onSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div id="workspace-layout" className="min-h-screen bg-slate-50 text-slate-900 flex flex-row selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sidebar navigation */}
      <Sidebar
        currentView={currentView === "upload" ? "subjects" : currentView}
        setView={setCurrentView}
        session={session}
        onLogout={handleLogout}
      />

      {/* Main Workspace Frame */}
      <main id="workspace-content" className="flex-1 overflow-y-auto bg-slate-100/40">
        {renderViewContent()}
      </main>
    </div>
  );
}
