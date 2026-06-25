import React, { useState, useEffect } from "react";
import { 
  Folder, 
  BookOpen, 
  Plus, 
  Trash2, 
  Edit3, 
  FolderPlus, 
  FileText, 
  ChevronRight, 
  Search, 
  ArrowLeft, 
  Calendar, 
  Sparkles,
  HelpCircle,
  Eye,
  FileDown
} from "lucide-react";
import { Subject, Folder as FolderType, QuestionPaper, Question } from "../types";

interface SubjectsExplorerProps {
  sessionToken: string;
  onOpenUpload: (subjectId: string, folderId: string) => void;
}

export default function SubjectsExplorer({ sessionToken, onOpenUpload }: SubjectsExplorerProps) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [folders, setFolders] = useState<FolderType[]>([]);
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<FolderType | null>(null);
  const [selectedPaper, setSelectedPaper] = useState<QuestionPaper | null>(null);
  const [paperQuestions, setPaperQuestions] = useState<Question[]>([]);

  // Search/Filters
  const [subjectSearch, setSubjectSearch] = useState("");
  const [paperDetailLoading, setPaperDetailLoading] = useState(false);

  // Form states
  const [newSubjectName, setNewSubjectName] = useState("");
  const [isCreatingSubject, setIsCreatingSubject] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editSubjectName, setEditSubjectName] = useState("");

  const [newFolderName, setNewFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [renamingFolder, setRenamingFolder] = useState<FolderType | null>(null);
  const [renameFolderName, setRenameFolderName] = useState("");

  // Fetch initial subjects
  const fetchSubjects = async () => {
    try {
      const res = await fetch("/api/subjects", {
        headers: { "Authorization": `Bearer ${sessionToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSubjects(data);
      }
    } catch (err) {
      console.error("Failed to fetch subjects", err);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, [sessionToken]);

  // Fetch folders when subject is selected
  const fetchFolders = async (subId: string) => {
    try {
      const res = await fetch(`/api/folders?subjectId=${subId}`, {
        headers: { "Authorization": `Bearer ${sessionToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setFolders(data);
      }
    } catch (err) {
      console.error("Failed to fetch folders", err);
    }
  };

  // Fetch papers when folder is selected
  const fetchPapers = async (foldId: string) => {
    try {
      const res = await fetch(`/api/papers?folderId=${foldId}`, {
        headers: { "Authorization": `Bearer ${sessionToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPapers(data);
      }
    } catch (err) {
      console.error("Failed to fetch papers", err);
    }
  };

  // Selectors
  const handleSelectSubject = (sub: Subject) => {
    setSelectedSubject(sub);
    setSelectedFolder(null);
    setSelectedPaper(null);
    fetchFolders(sub.id);
  };

  const handleSelectFolder = (fold: FolderType) => {
    setSelectedFolder(fold);
    setSelectedPaper(null);
    fetchPapers(fold.id);
  };

  const handleViewPaperDetails = async (paper: QuestionPaper) => {
    setSelectedPaper(paper);
    setPaperQuestions([]);
    setPaperDetailLoading(true);
    try {
      // Fetch paper questions dynamically
      const res = await fetch(`/api/analytics/important?subjectId=${paper.subjectId}`, {
        headers: { "Authorization": `Bearer ${sessionToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Filter questions belonging to this paper
        const paperQs = (data.all || []).filter((q: any) => q.yearsAppeared.includes(paper.year));
        setPaperQuestions(paperQs);
      }
    } catch (err) {
      console.error("Failed to load paper details", err);
    } finally {
      setPaperDetailLoading(false);
    }
  };

  // CRUD handlers - Subjects
  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;

    try {
      const res = await fetch("/api/subjects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${sessionToken}`
        },
        body: JSON.stringify({ name: newSubjectName.trim() })
      });
      if (res.ok) {
        setNewSubjectName("");
        setIsCreatingSubject(false);
        fetchSubjects();
      }
    } catch (err) {
      console.error("Error creating subject", err);
    }
  };

  const handleUpdateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject || !editSubjectName.trim()) return;

    try {
      const res = await fetch(`/api/subjects/${editingSubject.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${sessionToken}`
        },
        body: JSON.stringify({ name: editSubjectName.trim() })
      });
      if (res.ok) {
        setEditingSubject(null);
        fetchSubjects();
        if (selectedSubject?.id === editingSubject.id) {
          setSelectedSubject({ ...selectedSubject, name: editSubjectName.trim() });
        }
      }
    } catch (err) {
      console.error("Error updating subject", err);
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (!confirm("Are you sure you want to delete this subject? This will delete all folders, question papers, and extracted questions inside it!")) return;

    try {
      const res = await fetch(`/api/subjects/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${sessionToken}` }
      });
      if (res.ok) {
        fetchSubjects();
        if (selectedSubject?.id === id) {
          setSelectedSubject(null);
          setSelectedFolder(null);
          setSelectedPaper(null);
        }
      }
    } catch (err) {
      console.error("Error deleting subject", err);
    }
  };

  // CRUD handlers - Folders
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !newFolderName.trim()) return;

    try {
      const res = await fetch("/api/folders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${sessionToken}`
        },
        body: JSON.stringify({ name: newFolderName.trim(), subjectId: selectedSubject.id })
      });
      if (res.ok) {
        setNewFolderName("");
        setIsCreatingFolder(false);
        fetchFolders(selectedSubject.id);
      }
    } catch (err) {
      console.error("Error creating folder", err);
    }
  };

  const handleRenameFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingFolder || !renameFolderName.trim()) return;

    try {
      const res = await fetch(`/api/folders/${renamingFolder.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${sessionToken}`
        },
        body: JSON.stringify({ name: renameFolderName.trim() })
      });
      if (res.ok) {
        setRenamingFolder(null);
        if (selectedSubject) fetchFolders(selectedSubject.id);
        if (selectedFolder?.id === renamingFolder.id) {
          setSelectedFolder({ ...selectedFolder, name: renameFolderName.trim() });
        }
      }
    } catch (err) {
      console.error("Error renaming folder", err);
    }
  };

  const handleDeleteFolder = async (id: string) => {
    if (!confirm("Delete folder and all analyzed papers inside it?")) return;

    try {
      const res = await fetch(`/api/folders/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${sessionToken}` }
      });
      if (res.ok) {
        if (selectedSubject) fetchFolders(selectedSubject.id);
        if (selectedFolder?.id === id) {
          setSelectedFolder(null);
          setSelectedPaper(null);
        }
      }
    } catch (err) {
      console.error("Error deleting folder", err);
    }
  };

  // Delete Question Paper
  const handleDeletePaper = async (id: string) => {
    if (!confirm("Are you sure you want to delete this question paper and all its extracted questions?")) return;

    try {
      const res = await fetch(`/api/papers/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${sessionToken}` }
      });
      if (res.ok) {
        if (selectedFolder) fetchPapers(selectedFolder.id);
        if (selectedPaper?.id === id) {
          setSelectedPaper(null);
        }
      }
    } catch (err) {
      console.error("Error deleting paper", err);
    }
  };

  // Search filter
  const filteredSubjects = subjects.filter((s) => 
    s.name.toLowerCase().includes(subjectSearch.toLowerCase())
  );

  return (
    <div id="explorer-view" className="h-full flex flex-col lg:flex-row max-w-7xl mx-auto p-8 gap-8">
      
      {/* LEFT COLUMN: Subjects Navigation Drawer */}
      <div id="explorer-left-pane" className="w-full lg:w-80 bg-white border border-slate-200 shadow-sm rounded-2xl flex flex-col shrink-0 overflow-hidden">
        <div className="p-5 border-b border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-800 flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span>Subjects Directory</span>
            </h2>
            <button
              onClick={() => setIsCreatingSubject(true)}
              className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all shadow-sm"
              title="Add Subject"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search subjects..."
              value={subjectSearch}
              onChange={(e) => setSubjectSearch(e.target.value)}
              className="w-full bg-slate-50 text-slate-800 pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100/60 focus:border-indigo-600 transition-all"
            />
          </div>
        </div>

        {/* Subjects Lists */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {/* Create Subject Inline Form */}
          {isCreatingSubject && (
            <form onSubmit={handleCreateSubject} className="bg-slate-50 p-3 rounded-xl border border-indigo-200 space-y-2">
              <input
                type="text"
                placeholder="E.g., Computer Networks"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                autoFocus
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <div className="flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingSubject(false)}
                  className="px-2.5 py-1 text-[10px] font-semibold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-[10px] font-bold text-white rounded-md"
                >
                  Add
                </button>
              </div>
            </form>
          )}

          {/* Edit Subject Inline Form */}
          {editingSubject && (
            <form onSubmit={handleUpdateSubject} className="bg-slate-50 p-3 rounded-xl border border-emerald-200 space-y-2">
              <input
                type="text"
                value={editSubjectName}
                onChange={(e) => setEditSubjectName(e.target.value)}
                autoFocus
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <div className="flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  className="px-2.5 py-1 text-[10px] font-semibold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-[10px] font-bold text-white rounded-md"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          {filteredSubjects.length > 0 ? (
            filteredSubjects.map((sub) => {
              const isSelected = selectedSubject?.id === sub.id;
              return (
                <div
                  key={sub.id}
                  className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                    isSelected 
                      ? "bg-indigo-50/70 border border-indigo-100 text-indigo-900 font-medium" 
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                  onClick={() => handleSelectSubject(sub)}
                >
                  <div className="flex items-center space-x-3 truncate">
                    <BookOpen className={`w-4 h-4 shrink-0 ${isSelected ? "text-indigo-600" : "text-slate-400"}`} />
                    <span className="text-xs font-semibold truncate">{sub.name}</span>
                  </div>
                  
                  {/* Subject action icons */}
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingSubject(sub);
                        setEditSubjectName(sub.name);
                      }}
                      className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-white rounded-md transition-colors"
                      title="Rename"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSubject(sub.id);
                      }}
                      className="p-1 text-slate-400 hover:text-red-600 hover:bg-white rounded-md transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-slate-400 text-xs">No subjects found.</div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Directory Folder Explorer / Details */}
      <div id="explorer-right-pane" className="flex-1 bg-white border border-slate-200 rounded-2xl flex flex-col min-w-0 overflow-hidden min-h-[500px] shadow-sm">
        {/* Navigation Breadcrumb */}
        <div id="explorer-breadcrumb" className="p-5 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between min-h-[64px]">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 truncate">
            {selectedSubject && (
              <span className="text-slate-800 font-bold shrink-0">{selectedSubject.name}</span>
            )}
            {selectedFolder && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-slate-700 font-medium shrink-0">{selectedFolder.name}</span>
              </>
            )}
            {!selectedSubject && (
              <span className="text-slate-400">Select a subject to begin browsing folders</span>
            )}
          </div>

          {selectedSubject && !selectedFolder && (
            <button
              onClick={() => setIsCreatingFolder(true)}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white rounded-xl text-xs font-bold border border-indigo-100 transition-all shadow-sm"
            >
              <FolderPlus className="w-4 h-4" />
              <span>New Folder</span>
            </button>
          )}

          {selectedFolder && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSelectedFolder(null)}
                className="flex items-center space-x-1 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-xl text-xs font-semibold transition-all shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                onClick={() => onOpenUpload(selectedSubject!.id, selectedFolder.id)}
                className="flex items-center space-x-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Upload Paper</span>
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Explorer body */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* RENDER VIEW 1: No Subject Selected */}
          {!selectedSubject && (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shadow-sm">
                <BookOpen className="w-8 h-8 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-slate-800 font-bold">Select a Subject</h3>
                <p className="text-slate-400 text-xs mt-1 max-w-sm">
                  Choose a subject from the left side directory board to browse and create specific examination study archives.
                </p>
              </div>
            </div>
          )}

          {/* RENDER VIEW 2: Subject Selected, Show Folders Grid */}
          {selectedSubject && !selectedFolder && (
            <div className="space-y-6">
              {/* Folder Form Modal/Inline */}
              {isCreatingFolder && (
                <form onSubmit={handleCreateFolder} className="bg-slate-50 p-4 rounded-xl border border-slate-200 max-w-md space-y-3">
                  <h4 className="text-xs font-bold text-slate-700">Create Folder Inside {selectedSubject.name}</h4>
                  <input
                    type="text"
                    placeholder="E.g., 2024 Exam Term"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    autoFocus
                    className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setIsCreatingFolder(false)}
                      className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-700 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs text-white rounded-xl font-bold"
                    >
                      Create Folder
                    </button>
                  </div>
                </form>
              )}

              {/* Rename Folder Form */}
              {renamingFolder && (
                <form onSubmit={handleRenameFolder} className="bg-slate-50 p-4 rounded-xl border border-slate-200 max-w-md space-y-3">
                  <h4 className="text-xs font-bold text-slate-700">Rename Folder</h4>
                  <input
                    type="text"
                    value={renameFolderName}
                    onChange={(e) => setRenameFolderName(e.target.value)}
                    autoFocus
                    className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setRenamingFolder(null)}
                      className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-700 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-xs text-white rounded-xl font-bold"
                    >
                      Save Rename
                    </button>
                  </div>
                </form>
              )}

              {/* Folders List Grid */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Study Folders</h3>
                {folders.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {folders.map((fold) => (
                      <div
                        key={fold.id}
                        className="group bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-300 cursor-pointer transition-all hover:shadow-md"
                        onClick={() => handleSelectFolder(fold)}
                      >
                        <div className="flex items-start justify-between">
                          <Folder className="w-10 h-10 text-indigo-600 shrink-0" />
                          
                          {/* Folder controls */}
                          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setRenamingFolder(fold);
                                setRenameFolderName(fold.name);
                              }}
                              className="p-1 text-slate-400 hover:text-emerald-600 rounded-md hover:bg-slate-50 transition-colors"
                              title="Rename"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteFolder(fold.id);
                              }}
                              className="p-1 text-slate-400 hover:text-red-600 rounded-md hover:bg-slate-50 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-4">
                          <h4 className="text-slate-800 font-bold text-sm truncate">{fold.name}</h4>
                          <span className="block text-[10px] text-slate-400 font-medium tracking-wide uppercase mt-1">
                            Archived Exam Material
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-12 text-center border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs bg-slate-50/50">
                    No folders created yet. Click "New Folder" inside {selectedSubject.name} to map out exam years.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* RENDER VIEW 3: Folder Selected, Show Paper Files */}
          {selectedSubject && selectedFolder && !selectedPaper && (
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Question Papers inside {selectedFolder.name}
              </h3>

              {papers.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {papers.map((pap) => (
                    <div
                      key={pap.id}
                      className="bg-white p-5 rounded-2xl border border-slate-250 hover:border-slate-350 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all shadow-sm"
                    >
                      <div className="flex items-start space-x-4">
                        <div className="p-3 bg-red-50 text-red-600 rounded-xl shrink-0">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-slate-800 font-bold text-sm">{pap.name}</h4>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500 text-xs">
                            <span className="flex items-center space-x-1 shrink-0">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span>{pap.year}</span>
                            </span>
                            <span className="text-slate-200 shrink-0">•</span>
                            <span className="bg-indigo-50 px-2 py-0.5 rounded-md text-[10px] text-indigo-600 border border-indigo-100 shrink-0 uppercase font-semibold">
                              {pap.examType}
                            </span>
                            <span className="text-slate-200 shrink-0">•</span>
                            <span className="shrink-0">{pap.semester}</span>
                            <span className="text-slate-200 shrink-0">•</span>
                            <span className="truncate max-w-[200px]">{pap.university}</span>
                          </div>
                        </div>
                      </div>

                      {/* File Controls */}
                      <div className="flex items-center space-x-2 self-end md:self-center">
                        <button
                          onClick={() => handleViewPaperDetails(pap)}
                          className="flex items-center space-x-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-xl text-xs font-semibold transition-all shadow-sm bg-white"
                        >
                          <Eye className="w-4 h-4 text-slate-500" />
                          <span>View Analysis</span>
                        </button>
                        
                        <a
                          href={pap.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          referrerPolicy="no-referrer"
                          className="flex items-center space-x-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-xl text-xs font-semibold transition-all shadow-sm bg-white"
                        >
                          <FileDown className="w-4 h-4 text-slate-500" />
                          <span>Download</span>
                        </a>

                        <button
                          onClick={() => handleDeletePaper(pap.id)}
                          className="p-2 border border-slate-200 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-xl transition-all shadow-sm bg-white"
                          title="Delete Paper"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-16 text-center border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs bg-slate-50/50">
                  This study folder is currently empty. Click "Upload Paper" above to start the AI OCR analyzer pipeline.
                </div>
              )}
            </div>
          )}

          {/* RENDER VIEW 4: Paper Analysis Detail Sheet */}
          {selectedSubject && selectedFolder && selectedPaper && (
            <div className="space-y-8 animate-fade-in">
              {/* Back to list button */}
              <button
                onClick={() => setSelectedPaper(null)}
                className="flex items-center space-x-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-xl text-xs font-semibold transition-all shadow-sm bg-white"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Files list</span>
              </button>

              {/* Title Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                      AI OCR Extracted
                    </span>
                    <span className="text-slate-300 text-xs">•</span>
                    <span className="text-slate-500 text-xs font-semibold">{selectedPaper.year} Academic Year</span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">{selectedPaper.name}</h2>
                  <p className="text-xs text-slate-500 font-medium uppercase">
                    University: {selectedPaper.university} / Semester: {selectedPaper.semester}
                  </p>
                </div>

                <a
                  href={selectedPaper.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  referrerPolicy="no-referrer"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold rounded-xl text-center shadow-sm"
                >
                  View Original Paper Document
                </a>
              </div>

              {/* Two Panel Analysis Grid: Left = Raw OCR Text, Right = Extracted Table */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Extracted JSON Questions List */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span>AI Extracted Question Blocks</span>
                    </h3>
                    <span className="text-xs text-slate-400 font-medium">
                      {paperQuestions.length} Questions Classified
                    </span>
                  </div>

                  {paperDetailLoading ? (
                    <div className="p-12 text-center text-slate-400 text-xs">Loading AI Question Classifications...</div>
                  ) : paperQuestions.length > 0 ? (
                    <div className="space-y-4">
                      {paperQuestions.map((q: any, idx: number) => (
                        <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 hover:border-indigo-200 transition-all">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                              Q{idx + 1}
                            </span>
                            <div className="flex items-center space-x-2 text-[10px] font-bold">
                              <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 uppercase">
                                Module {q.module}
                              </span>
                              <span className="bg-cyan-50 text-cyan-600 px-2.5 py-0.5 rounded border border-cyan-100">
                                {q.averageMarks} Marks
                              </span>
                            </div>
                          </div>

                          <p className="text-slate-800 text-xs font-medium leading-relaxed">
                            {q.questionText}
                          </p>

                          <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400 font-semibold uppercase">
                              Semantic Cluster Link:
                            </span>
                            <span className="bg-indigo-50 text-indigo-600 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-indigo-100">
                              {q.topicName}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-12 text-center border border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs bg-slate-50/50">
                      No extracted questions could be linked dynamically. Extracted data might be processed during global indexing.
                    </div>
                  )}
                </div>

                {/* Raw OCR text cleanup view */}
                <div className="lg:col-span-5 space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-slate-500" />
                    <span>Raw OCR Text Log</span>
                  </h3>
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-slate-600 text-xs leading-relaxed max-h-[500px] overflow-y-auto whitespace-pre-wrap font-mono select-all shadow-inner">
                    {selectedPaper.rawText || "No raw text logs archived."}
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
