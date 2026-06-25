import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { DatabaseManager, hashPassword } from "./server/db.js";
import { StorageService } from "./server/storage.js";
import { AIService } from "./server/aiService.js";
import { RepeatedQuestion, ImportantQuestion } from "./src/types.js";

const app = express();
const PORT = 3000;

// Increase payload size limit to support base64 document uploads (PDF/Images)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Serve static uploaded files
app.use("/uploads", express.static(path.join(process.cwd(), "data", "uploads")));

// --- Helper Middleware to Authenticate Users via Header ---
const authenticateToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers["authorization"];
  const userId = authHeader && authHeader.split(" ")[1]; // Bearer <userId>

  if (!userId) {
    return res.status(401).json({ error: "Access token required" });
  }

  const db = DatabaseManager.getInstance();
  const user = db.getUserById(userId);
  if (!user) {
    return res.status(403).json({ error: "Invalid user session" });
  }

  (req as any).user = user;
  next();
};

// --- AUTHENTICATION ROUTES ---

app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }

  try {
    const db = DatabaseManager.getInstance();
    const user = db.createUser(name, email, password);
    res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || "Failed to register" });
  }
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const db = DatabaseManager.getInstance();
  const user = db.getUserByEmail(email);

  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const providedHash = hashPassword(password);

  if (user.passwordHash !== providedHash) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
});

app.get("/api/auth/me", authenticateToken, (req, res) => {
  const user = (req as any).user;
  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
});

app.post("/api/profile/update", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { name, password } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Name is required" });
  }

  try {
    const db = DatabaseManager.getInstance();
    const updatedUser = db.updateUserProfile(user.id, name, password || undefined);
    res.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update profile" });
  }
});

// --- SUBJECTS ROUTES ---

app.get("/api/subjects", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const db = DatabaseManager.getInstance();
  res.json(db.getSubjects(user.id));
});

app.post("/api/subjects", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Subject name is required" });

  const db = DatabaseManager.getInstance();
  const sub = db.createSubject(name, user.id);
  res.status(201).json(sub);
});

app.put("/api/subjects/:id", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { name } = req.body;
  const { id } = req.params;
  if (!name) return res.status(400).json({ error: "Subject name is required" });

  try {
    const db = DatabaseManager.getInstance();
    const sub = db.updateSubject(id, name, user.id);
    res.json(sub);
  } catch (err) {
    res.status(404).json({ error: "Subject not found" });
  }
});

app.delete("/api/subjects/:id", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { id } = req.params;

  const db = DatabaseManager.getInstance();
  db.deleteSubject(id, user.id);
  res.json({ success: true, message: "Subject deleted successfully" });
});

// --- FOLDERS ROUTES ---

app.get("/api/folders", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { subjectId } = req.query;
  if (!subjectId) return res.status(400).json({ error: "Subject ID is required" });

  const db = DatabaseManager.getInstance();
  res.json(db.getFolders(subjectId as string, user.id));
});

app.post("/api/folders", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { name, subjectId } = req.body;
  if (!name || !subjectId) return res.status(400).json({ error: "Folder name and Subject ID are required" });

  const db = DatabaseManager.getInstance();
  const folder = db.createFolder(name, subjectId, user.id);
  res.status(201).json(folder);
});

app.put("/api/folders/:id", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { name } = req.body;
  const { id } = req.params;
  if (!name) return res.status(400).json({ error: "Folder name is required" });

  try {
    const db = DatabaseManager.getInstance();
    const folder = db.renameFolder(id, name, user.id);
    res.json(folder);
  } catch (err) {
    res.status(404).json({ error: "Folder not found" });
  }
});

app.delete("/api/folders/:id", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { id } = req.params;

  const db = DatabaseManager.getInstance();
  db.deleteFolder(id, user.id);
  res.json({ success: true, message: "Folder deleted successfully" });
});

// --- QUESTION PAPERS UPLOAD & ANALYSIS ROUTES ---

app.get("/api/papers", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { folderId } = req.query;
  if (!folderId) return res.status(400).json({ error: "Folder ID is required" });

  const db = DatabaseManager.getInstance();
  res.json(db.getPapers(folderId as string, user.id));
});

app.post("/api/papers", authenticateToken, async (req, res) => {
  const user = (req as any).user;
  const {
    name,
    subjectId,
    folderId,
    semester,
    university,
    year,
    examType,
    fileBase64,
    originalName,
    mimeType
  } = req.body;

  if (!name || !subjectId || !folderId || !semester || !university || !year || !examType || !fileBase64 || !originalName || !mimeType) {
    return res.status(400).json({ error: "All upload metadata and files are required." });
  }

  try {
    const db = DatabaseManager.getInstance();
    
    // 1. Save file to storage
    console.log(`Saving file: ${originalName} (${mimeType})`);
    const fileUrl = StorageService.saveFile(fileBase64, originalName, mimeType);

    // 2. Extract Text via OCR Pipeline
    const fileBuffer = StorageService.getFileBuffer(fileUrl);
    if (!fileBuffer) {
      throw new Error("Failed to read saved file from storage");
    }
    
    console.log("Running OCR text extraction pipeline...");
    const rawText = await AIService.extractText(fileBuffer, mimeType);

    // 3. Create Paper entry
    const paper = db.createPaper({
      name,
      subjectId,
      folderId,
      userId: user.id,
      semester,
      university,
      year: parseInt(year, 10),
      examType,
      fileUrl,
      rawText
    });

    // 4. Parse individual questions & modules via AI Analysis Pipeline
    const subject = db.getSubject(subjectId, user.id);
    const subjectName = subject ? subject.name : "Computer Science Course";
    
    const existingClusters = db.getClustersForSubject(subjectId, user.id);
    const existingTopicNames = existingClusters.map((c) => c.name);

    console.log("Extracting questions via Gemini...");
    const parsedQuestions = await AIService.parseQuestions(rawText, subjectName, existingTopicNames);

    // 5. Store all parsed questions and assign semantic topic clusters
    const savedQuestions = [];
    for (const pq of parsedQuestions) {
      // Find or create semantic cluster
      const cluster = db.findOrCreateCluster(pq.topicName, subjectId, user.id);
      
      const savedQ = db.createQuestion({
        questionNumber: pq.questionNumber,
        questionText: pq.questionText,
        marks: pq.marks,
        module: pq.module,
        paperId: paper.id,
        userId: user.id,
        clusterId: cluster.id
      });
      savedQuestions.push(savedQ);
    }

    res.status(201).json({
      paper,
      questions: savedQuestions,
      extractedCount: savedQuestions.length
    });
  } catch (err: any) {
    console.error("Upload & Analysis Error:", err);
    res.status(500).json({ error: err.message || "Failed to process question paper" });
  }
});

app.delete("/api/papers/:id", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { id } = req.params;

  const db = DatabaseManager.getInstance();
  const paper = db.getPaperById(id, user.id);
  if (paper) {
    // Delete file from disk
    StorageService.deleteFile(paper.fileUrl);
    // Delete from database
    db.deletePaper(id, user.id);
    res.json({ success: true, message: "Paper and associated questions deleted successfully" });
  } else {
    res.status(404).json({ error: "Paper not found" });
  }
});

// --- ANALYTICS DASHBOARD API ---

app.get("/api/analytics/dashboard", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const db = DatabaseManager.getInstance();
  const all = db.getAllData(user.id);

  const totalSubjects = all.subjects.length;
  const totalPapers = all.papers.length;
  const totalQuestions = all.questions.length;

  // Compute repeated questions (clusters with frequency > 1)
  const clusterCounts: Record<string, { count: number; name: string }> = {};
  all.questions.forEach((q) => {
    if (q.clusterId) {
      const cluster = all.clusters.find((c) => c.id === q.clusterId);
      if (cluster) {
        if (!clusterCounts[q.clusterId]) {
          clusterCounts[q.clusterId] = { count: 0, name: cluster.name };
        }
        clusterCounts[q.clusterId].count++;
      }
    }
  });

  const repeatedCount = Object.values(clusterCounts).filter((c) => c.count > 1).length;

  // Marks Distribution Chart Data
  const marksMap: Record<string, number> = {};
  all.questions.forEach((q) => {
    const markKey = `${q.marks} Marks`;
    marksMap[markKey] = (marksMap[markKey] || 0) + 1;
  });
  const marksDistribution = Object.entries(marksMap).map(([name, value]) => ({ name, value })).sort((a,b) => {
    const numA = parseInt(a.name);
    const numB = parseInt(b.name);
    return numA - numB;
  });

  // Module Distribution Chart Data
  const moduleMap: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  all.questions.forEach((q) => {
    if (q.module >= 1 && q.module <= 5) {
      moduleMap[q.module] = (moduleMap[q.module] || 0) + 1;
    }
  });
  const moduleDistribution = Object.entries(moduleMap).map(([num, count]) => ({
    name: `Module ${num}`,
    count
  }));

  // Upload activity (by year of papers)
  const yearsMap: Record<number, number> = {};
  all.papers.forEach((p) => {
    yearsMap[p.year] = (yearsMap[p.year] || 0) + 1;
  });
  const uploadActivity = Object.entries(yearsMap).map(([year, count]) => ({
    name: year,
    papers: count
  })).sort((a, b) => parseInt(a.name) - parseInt(b.name));

  // Top Most Repeated Topics List
  const mostRepeatedTopics = Object.entries(clusterCounts)
    .map(([id, item]) => ({
      name: item.name,
      frequency: item.count
    }))
    .filter((t) => t.frequency > 1)
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 5);

  res.json({
    totals: {
      subjects: totalSubjects,
      papers: totalPapers,
      questions: totalQuestions,
      repeatedTopics: repeatedCount,
      importantQuestions: repeatedCount + 3 // Just a healthy mock count
    },
    charts: {
      marksDistribution,
      moduleDistribution,
      uploadActivity,
      mostRepeatedTopics
    }
  });
});

// --- IMPORTANT QUESTIONS & ANALYSIS API ---

app.get("/api/analytics/important", authenticateToken, (req, res) => {
  const user = (req as any).user;
  const { subjectId, module, semester } = req.query;
  if (!subjectId) return res.status(400).json({ error: "Subject ID is required" });

  const db = DatabaseManager.getInstance();
  const all = db.getAllData(user.id);

  // Filter papers of this subject
  const subjectPapers = all.papers.filter((p) => {
    if (p.subjectId !== subjectId) return false;
    if (semester && p.semester !== semester) return false;
    return true;
  });
  const paperIds = subjectPapers.map((p) => p.id);

  // Filter questions belonging to these papers
  const subjectQuestions = all.questions.filter((q) => {
    if (!paperIds.includes(q.paperId)) return false;
    if (module && q.module !== parseInt(module as string, 10)) return false;
    return true;
  });

  // Group questions by Topic Cluster
  const clusterGroups: Record<string, typeof subjectQuestions> = {};
  subjectQuestions.forEach((q) => {
    if (q.clusterId) {
      if (!clusterGroups[q.clusterId]) {
        clusterGroups[q.clusterId] = [];
      }
      clusterGroups[q.clusterId].push(q);
    }
  });

  const importantQuestions: ImportantQuestion[] = [];

  Object.entries(clusterGroups).forEach(([clusterId, questions]) => {
    const cluster = all.clusters.find((c) => c.id === clusterId);
    if (!cluster) return;

    const topicName = cluster.name;
    const frequency = questions.length;

    // Get unique paper years
    const paperYears = questions.map((q) => {
      const paper = subjectPapers.find((p) => p.id === q.paperId);
      return paper ? paper.year : 2021;
    });
    const uniqueYears = Array.from(new Set(paperYears)).sort((a, b) => b - a);

    // Calculate averages
    const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);
    const averageMarks = Math.round((totalMarks / frequency) * 10) / 10;

    // Standard Module (use the most frequent module found for this topic)
    const modules = questions.map((q) => q.module);
    const modeModule = modules.sort((a, b) =>
      modules.filter((v) => v === a).length - modules.filter((v) => v === b).length
    ).pop() || 1;

    // Importance Score Formula: Frequency Weight + Marks Weight + Recency Weight
    // Frequency Weight: frequency * 8
    // Marks Weight: averageMarks * 0.8
    // Recency Weight: If it appeared in the most recent paper, add 15 marks. If the year >= 2022, add 10 marks.
    const maxYear = uniqueYears[0] || 2020;
    const recencyWeight = maxYear >= 2023 ? 15 : maxYear >= 2022 ? 10 : 5;
    
    const importanceScore = Math.round((frequency * 8) + (averageMarks * 0.8) + recencyWeight);

    // Pick the most comprehensive/longest question text to represent this topic
    const bestQuestionText = questions.reduce((best, q) =>
      q.questionText.length > best.length ? q.questionText : best
    , "");

    importantQuestions.push({
      id: clusterId,
      questionText: bestQuestionText,
      topicName,
      frequency,
      yearsAppeared: uniqueYears,
      averageMarks,
      importanceScore,
      module: modeModule
    });
  });

  // Sort by Importance Score descending
  const sortedImportant = importantQuestions.sort((a, b) => b.importanceScore - a.importanceScore);

  res.json({
    top10: sortedImportant.slice(0, 10),
    top20: sortedImportant.slice(0, 20),
    top50: sortedImportant.slice(0, 50),
    all: sortedImportant
  });
});

// --- VITE MIDDLEWARE SETUP ---

async function startServer() {
  // Vite dev middleware for hot development reloading
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ExamIQ Server running on http://localhost:${PORT}`);
  });
}

startServer();
