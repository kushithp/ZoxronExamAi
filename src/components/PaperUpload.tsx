import React, { useState, useRef } from "react";
import { 
  Upload, 
  X, 
  FileText, 
  FileImage, 
  Sparkles, 
  CheckCircle, 
  AlertCircle,
  RefreshCw
} from "lucide-react";

interface PaperUploadProps {
  sessionToken: string;
  initialSubjectId: string;
  initialFolderId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function PaperUpload({ sessionToken, initialSubjectId, initialFolderId, onSuccess, onCancel }: PaperUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [paperName, setPaperName] = useState("");
  const [year, setYear] = useState<number>(new Date().getFullYear() - 1);
  const [semester, setSemester] = useState("Semester 5");
  const [university, setUniversity] = useState("State Technical University");
  const [examType, setExamType] = useState("Regular");

  // Pipeline execution state
  const [uploading, setUploading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const pipelineSteps = [
    "Uploading paper document package to storage bucket...",
    "Executing high-fidelity OCR text extraction pipeline...",
    "Sending extracted text block to Gemini AI parse engine...",
    "Deducing marks weight, module allocations, and core syllabus trends...",
    "Computing semantic topic similarities and clustering questions...",
    "Finalizing relational indexing and storing compilation results..."
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp"
    ];
    
    if (!allowedTypes.includes(selectedFile.type)) {
      setErrorMsg("Unsupported file format! Please upload a PDF, JPG, PNG, or WEBP document.");
      return;
    }
    
    setErrorMsg("");
    setFile(selectedFile);
    
    // Automatically prefill paper name based on file name if empty
    if (!paperName) {
      const cleanName = selectedFile.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
      setPaperName(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }
  };

  const convertToBase64 = (f: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(f);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !paperName.trim()) {
      setErrorMsg("Please complete all required fields and upload an exam paper.");
      return;
    }

    setUploading(true);
    setLogs([]);
    setCurrentStep(0);
    setErrorMsg("");

    // Simulate logs progress steps
    const logInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < pipelineSteps.length - 1) {
          setLogs((l) => [...l, `[OK] ${pipelineSteps[prev]}`]);
          return prev + 1;
        } else {
          clearInterval(logInterval);
          return prev;
        }
      });
    }, 1800);

    try {
      const base64Str = await convertToBase64(file);

      const payload = {
        name: paperName.trim(),
        subjectId: initialSubjectId,
        folderId: initialFolderId,
        semester,
        university,
        year,
        examType,
        fileBase64: base64Str,
        originalName: file.name,
        mimeType: file.type
      };

      const res = await fetch("/api/papers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${sessionToken}`
        },
        body: JSON.stringify(payload)
      });

      clearInterval(logInterval);

      if (res.ok) {
        setLogs((l) => [...l, "✔ AI Analysis pipeline complete. Questions indexing is saved!"]);
        setTimeout(() => {
          setUploading(false);
          onSuccess();
        }, 1200);
      } else {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to process question paper.");
      }
    } catch (err: any) {
      clearInterval(logInterval);
      setUploading(false);
      setErrorMsg(err.message || "An unexpected error occurred during OCR/AI analysis.");
    }
  };

  return (
    <div id="upload-panel" className="max-w-2xl mx-auto bg-white border border-slate-200 p-8 rounded-3xl space-y-6 shadow-sm">
      
      {/* Header */}
      <div id="upload-header" className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
            <span>Upload Question Paper</span>
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Feed the AI OCR engine standard PDF question sheets or JPG/PNG camera snaps.
          </p>
        </div>
        {!uploading && (
          <button
            onClick={onCancel}
            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {errorMsg && (
        <div id="upload-error" className="bg-red-50 border border-red-200 p-4 rounded-2xl flex items-start space-x-3 text-red-700 text-xs leading-relaxed">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* RENDER VIEW 1: Running Pipeline Logs */}
      {uploading ? (
        <div id="upload-pipeline" className="space-y-6 py-6 text-center">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="relative flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin"></div>
              <Sparkles className="w-6 h-6 text-indigo-600 absolute animate-pulse" />
            </div>
            <div>
              <h3 className="text-slate-800 font-bold">Processing Document</h3>
              <p className="text-slate-500 text-xs mt-1">Please do not close this window while AI is working.</p>
            </div>
          </div>

          {/* Activity Logs Console */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 font-mono text-left text-[11px] text-slate-600 space-y-2 max-h-60 overflow-y-auto shadow-inner">
            {logs.map((log, i) => (
              <div key={i} className={log.startsWith("✔") || log.includes("✔") ? "text-emerald-600 font-semibold" : ""}>
                {log}
              </div>
            ))}
            <div className="text-indigo-600 animate-pulse font-semibold">
              ⚙ {pipelineSteps[currentStep]}
            </div>
          </div>
        </div>
      ) : (
        /* RENDER VIEW 2: Upload Form */
        <form onSubmit={handleSubmit} id="upload-form" className="space-y-6">
          
          {/* Metadata Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Paper Name *
              </label>
              <input
                type="text"
                required
                placeholder="E.g., Operating Systems Fall 2023"
                value={paperName}
                onChange={(e) => setPaperName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Exam Year *
              </label>
              <input
                type="number"
                required
                min={2000}
                max={2030}
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value, 10))}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Semester / Class Term *
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-semibold"
              >
                <option value="Semester 1">Semester 1 (1st Year)</option>
                <option value="Semester 2">Semester 2 (1st Year)</option>
                <option value="Semester 3">Semester 3 (2nd Year)</option>
                <option value="Semester 4">Semester 4 (2nd Year)</option>
                <option value="Semester 5">Semester 5 (3rd Year)</option>
                <option value="Semester 6">Semester 6 (3rd Year)</option>
                <option value="Semester 7">Semester 7 (4th Year)</option>
                <option value="Semester 8">Semester 8 (4th Year)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Exam Type *
              </label>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-semibold"
              >
                <option value="Regular">Regular / End Sem</option>
                <option value="Re-Exam">Re-Exam / Backlog</option>
                <option value="Makeup">Makeup / Internal</option>
                <option value="Mid-Term">Mid-Term / Test</option>
              </select>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                University Board *
              </label>
              <input
                type="text"
                required
                placeholder="E.g., State Technical University"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
              />
            </div>
          </div>

          {/* Drag & Drop File Upload Area */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Question Paper Document File *
            </label>
            
            {!file ? (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  dragActive 
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700" 
                    : "border-slate-200 hover:border-slate-300 bg-slate-50/50 text-slate-500"
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,image/jpeg,image/jpg,image/png,image/webp"
                  className="hidden"
                />
                <Upload className="w-10 h-10 text-slate-400 mb-3 animate-bounce" />
                <span className="text-xs font-semibold text-slate-700">
                  Drag and drop your question paper, or <span className="text-indigo-600 underline">browse</span>
                </span>
                <span className="block text-[10px] text-slate-400 mt-1.5 uppercase font-medium">
                  Supports PDF, JPEG, PNG, WEBP (Max 15MB)
                </span>
              </div>
            ) : (
              /* Selected file preview card */
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3 truncate">
                  {file.type === "application/pdf" ? (
                    <FileText className="w-8 h-8 text-red-500 shrink-0" />
                  ) : (
                    <FileImage className="w-8 h-8 text-indigo-600 shrink-0" />
                  )}
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-800 truncate">{file.name}</p>
                    <p className="text-[10px] text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 text-xs font-semibold rounded-xl bg-white transition-all shadow-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center space-x-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Initiate AI OCR Parser</span>
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
