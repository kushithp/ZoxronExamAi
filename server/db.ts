import fs from "fs";
import path from "path";
import crypto from "crypto";
import { User, Subject, Folder, QuestionPaper, Question, QuestionCluster } from "../src/types.js";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "db.json");

interface DatabaseSchema {
  users: User[];
  subjects: Subject[];
  folders: Folder[];
  papers: QuestionPaper[];
  questions: Question[];
  clusters: QuestionCluster[];
}

// Simple salt-based SHA-256 password hash using native Node crypto (highly reliable)
export function hashPassword(password: string): string {
  const salt = "examiq_secure_salt_2026";
  return crypto.createHmac("sha256", salt).update(password).digest("hex");
}

function ensureDirectoryExistence(filePath: string) {
  const dirname = path.dirname(filePath);
  if (fs.existsSync(dirname)) {
    return true;
  }
  ensureDirectoryExistence(dirname);
  fs.mkdirSync(dirname);
}

export class DatabaseManager {
  private static instance: DatabaseManager;
  private data: DatabaseSchema = {
    users: [],
    subjects: [],
    folders: [],
    papers: [],
    questions: [],
    clusters: []
  };

  private constructor() {
    this.initDb();
  }

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  private initDb() {
    ensureDirectoryExistence(DB_FILE);
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, "utf-8");
        this.data = JSON.parse(raw);
        return;
      } catch (err) {
        console.error("Failed to parse database, re-initializing", err);
      }
    }
    
    // Seed default admin user (password: "admin123")
    const adminUser: User = {
      id: "user-admin",
      name: "Alex Johnson",
      email: "kushithx@gmail.com",
      passwordHash: hashPassword("admin123"),
      createdAt: new Date().toISOString()
    };
    
    // Seed Subjects
    const subjects: Subject[] = [
      { id: "sub-os", name: "Operating Systems", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "sub-dbms", name: "Database Management Systems", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "sub-cn", name: "Computer Networks", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "sub-ada", name: "Analysis & Design of Algorithms", userId: "user-admin", createdAt: new Date().toISOString() }
    ];

    // Seed Folders
    const folders: Folder[] = [
      { id: "fold-os-21", name: "2021 Papers", subjectId: "sub-os", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "fold-os-22", name: "2022 Papers", subjectId: "sub-os", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "fold-os-23", name: "2023 Papers", subjectId: "sub-os", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "fold-db-22", name: "2022 Papers", subjectId: "sub-dbms", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "fold-db-23", name: "2023 Papers", subjectId: "sub-dbms", userId: "user-admin", createdAt: new Date().toISOString() }
    ];

    // Seed Clusters (Topics) for OS
    const clusters: QuestionCluster[] = [
      { id: "clus-deadlock", name: "Deadlock Prevention & Avoidance", subjectId: "sub-os", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "clus-pageref", name: "Page Replacement Algorithms", subjectId: "sub-os", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "clus-semaphores", name: "Process Synchronization & Semaphores", subjectId: "sub-os", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "clus-cpusched", name: "CPU Scheduling Algorithms", subjectId: "sub-os", userId: "user-admin", createdAt: new Date().toISOString() },
      
      // DBMS Clusters
      { id: "clus-normalization", name: "Normalization (1NF, 2NF, 3NF, BCNF)", subjectId: "sub-dbms", userId: "user-admin", createdAt: new Date().toISOString() },
      { id: "clus-transactions", name: "ACID Properties & Concurrency Control", subjectId: "sub-dbms", userId: "user-admin", createdAt: new Date().toISOString() }
    ];

    // Seed Papers
    const papers: QuestionPaper[] = [
      {
        id: "pap-os-2021",
        name: "OS End Sem Exam Dec 2021",
        subjectId: "sub-os",
        folderId: "fold-os-21",
        userId: "user-admin",
        semester: "Semester 5",
        university: "State Technical University",
        year: 2021,
        examType: "Regular",
        fileUrl: "/api/placeholder-paper-os-2021.pdf",
        rawText: "Q1. Define Deadlock. Explain four necessary conditions for deadlock to occur. (10 marks, Module 3)\nQ2. What is a semaphore? Discuss the producer-consumer problem using semaphores. (10 marks, Module 2)\nQ3. Consider the following page reference string: 1, 2, 3, 4, 1, 2, 5, 1, 2, 3. Find page faults using LRU algorithm. (10 marks, Module 4)\nQ4. Discuss Round Robin CPU scheduling with an example. (10 marks, Module 2)",
        createdAt: new Date().toISOString()
      },
      {
        id: "pap-os-2022",
        name: "OS End Sem Exam Dec 2022",
        subjectId: "sub-os",
        folderId: "fold-os-22",
        userId: "user-admin",
        semester: "Semester 5",
        university: "State Technical University",
        year: 2022,
        examType: "Regular",
        fileUrl: "/api/placeholder-paper-os-2022.pdf",
        rawText: "Q1. What is deadlock avoidance? Explain Banker's Algorithm with a safety check example. (10 marks, Module 3)\nQ2. Solve the critical section problem using semaphores. Explain wait and signal operations. (8 marks, Module 2)\nQ3. Discuss the difference between internal and external fragmentation. (5 marks, Module 4)\nQ4. Compute average waiting time using FCFS and Shortest Job First scheduling. (10 marks, Module 2)\nQ5. Illustrate the FIFO page replacement policy with reference string: 1, 2, 3, 4, 1, 2, 5. (6 marks, Module 4)",
        createdAt: new Date().toISOString()
      },
      {
        id: "pap-os-2023",
        name: "OS Final Exam Jan 2023",
        subjectId: "sub-os",
        folderId: "fold-os-23",
        userId: "user-admin",
        semester: "Semester 5",
        university: "State Technical University",
        year: 2023,
        examType: "Regular",
        fileUrl: "/api/placeholder-paper-os-2023.pdf",
        rawText: "Q1. Explain deadlock prevention methods. How does it differ from deadlock avoidance? (10 marks, Module 3)\nQ2. Define binary and counting semaphores. Implement readers-writers lock using semaphores. (10 marks, Module 2)\nQ3. Compare LRU and FIFO page replacement algorithms using reference string: 7, 0, 1, 2, 0, 3, 0. (10 marks, Module 4)\nQ4. Find total head movements for SSTF disk scheduling algorithm. (8 marks, Module 5)",
        createdAt: new Date().toISOString()
      }
    ];

    // Seed Questions
    const questions: Question[] = [
      // 2021 Questions
      {
        id: "q-os-21-1",
        questionNumber: "Q1",
        questionText: "Define Deadlock. Explain four necessary conditions for deadlock to occur.",
        marks: 10,
        module: 3,
        paperId: "pap-os-2021",
        userId: "user-admin",
        clusterId: "clus-deadlock",
        createdAt: new Date().toISOString()
      },
      {
        id: "q-os-21-2",
        questionNumber: "Q2",
        questionText: "What is a semaphore? Discuss the producer-consumer problem using semaphores.",
        marks: 10,
        module: 2,
        paperId: "pap-os-2021",
        userId: "user-admin",
        clusterId: "clus-semaphores",
        createdAt: new Date().toISOString()
      },
      {
        id: "q-os-21-3",
        questionNumber: "Q3",
        questionText: "Consider the following page reference string: 1, 2, 3, 4, 1, 2, 5, 1, 2, 3. Find page faults using LRU algorithm.",
        marks: 10,
        module: 4,
        paperId: "pap-os-2021",
        userId: "user-admin",
        clusterId: "clus-pageref",
        createdAt: new Date().toISOString()
      },
      {
        id: "q-os-21-4",
        questionNumber: "Q4",
        questionText: "Discuss Round Robin CPU scheduling with an example.",
        marks: 10,
        module: 2,
        paperId: "pap-os-2021",
        userId: "user-admin",
        clusterId: "clus-cpusched",
        createdAt: new Date().toISOString()
      },

      // 2022 Questions
      {
        id: "q-os-22-1",
        questionNumber: "Q1",
        questionText: "What is deadlock avoidance? Explain Banker's Algorithm with a safety check example.",
        marks: 10,
        module: 3,
        paperId: "pap-os-2022",
        userId: "user-admin",
        clusterId: "clus-deadlock",
        createdAt: new Date().toISOString()
      },
      {
        id: "q-os-22-2",
        questionNumber: "Q2",
        questionText: "Solve the critical section problem using semaphores. Explain wait and signal operations.",
        marks: 8,
        module: 2,
        paperId: "pap-os-2022",
        userId: "user-admin",
        clusterId: "clus-semaphores",
        createdAt: new Date().toISOString()
      },
      {
        id: "q-os-22-4",
        questionNumber: "Q4",
        questionText: "Compute average waiting time using FCFS and Shortest Job First scheduling.",
        marks: 10,
        module: 2,
        paperId: "pap-os-2022",
        userId: "user-admin",
        clusterId: "clus-cpusched",
        createdAt: new Date().toISOString()
      },
      {
        id: "q-os-22-5",
        questionNumber: "Q5",
        questionText: "Illustrate the FIFO page replacement policy with reference string: 1, 2, 3, 4, 1, 2, 5.",
        marks: 6,
        module: 4,
        paperId: "pap-os-2022",
        userId: "user-admin",
        clusterId: "clus-pageref",
        createdAt: new Date().toISOString()
      },

      // 2023 Questions
      {
        id: "q-os-23-1",
        questionNumber: "Q1",
        questionText: "Explain deadlock prevention methods. How does it differ from deadlock avoidance?",
        marks: 10,
        module: 3,
        paperId: "pap-os-2023",
        userId: "user-admin",
        clusterId: "clus-deadlock",
        createdAt: new Date().toISOString()
      },
      {
        id: "q-os-23-2",
        questionNumber: "Q2",
        questionText: "Define binary and counting semaphores. Implement readers-writers lock using semaphores.",
        marks: 10,
        module: 2,
        paperId: "pap-os-2023",
        userId: "user-admin",
        clusterId: "clus-semaphores",
        createdAt: new Date().toISOString()
      },
      {
        id: "q-os-23-3",
        questionNumber: "Q3",
        questionText: "Compare LRU and FIFO page replacement algorithms using reference string: 7, 0, 1, 2, 0, 3, 0.",
        marks: 10,
        module: 4,
        paperId: "pap-os-2023",
        userId: "user-admin",
        clusterId: "clus-pageref",
        createdAt: new Date().toISOString()
      }
    ];

    this.data = {
      users: [adminUser],
      subjects,
      folders,
      papers,
      questions,
      clusters
    };

    this.save();
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (err) {
      console.error("Failed to write to database file", err);
    }
  }

  // --- Users ---
  public getUsers(): User[] {
    return this.data.users;
  }

  public getUserByEmail(email: string): User | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public getUserById(id: string): User | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  public createUser(name: string, email: string, passwordPlain: string): User {
    const existing = this.getUserByEmail(email);
    if (existing) {
      throw new Error("Email already registered");
    }
    const newUser: User = {
      id: `user-${crypto.randomUUID()}`,
      name,
      email,
      passwordHash: hashPassword(passwordPlain),
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  public updateUserProfile(id: string, name: string, passwordPlain?: string): User {
    const idx = this.data.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      throw new Error("User not found");
    }
    this.data.users[idx].name = name;
    if (passwordPlain) {
      this.data.users[idx].passwordHash = hashPassword(passwordPlain);
    }
    this.save();
    return this.data.users[idx];
  }

  // --- Subjects ---
  public getSubjects(userId: string): Subject[] {
    return this.data.subjects.filter((s) => s.userId === userId);
  }

  public getSubject(id: string, userId: string): Subject | undefined {
    return this.data.subjects.find((s) => s.id === id && s.userId === userId);
  }

  public createSubject(name: string, userId: string): Subject {
    const newSubject: Subject = {
      id: `sub-${crypto.randomUUID()}`,
      name,
      userId,
      createdAt: new Date().toISOString()
    };
    this.data.subjects.push(newSubject);
    this.save();
    return newSubject;
  }

  public updateSubject(id: string, name: string, userId: string): Subject {
    const idx = this.data.subjects.findIndex((s) => s.id === id && s.userId === userId);
    if (idx === -1) throw new Error("Subject not found");
    this.data.subjects[idx].name = name;
    this.save();
    return this.data.subjects[idx];
  }

  public deleteSubject(id: string, userId: string) {
    this.data.subjects = this.data.subjects.filter((s) => !(s.id === id && s.userId === userId));
    // Cascade delete folders, papers, questions
    const subFolders = this.data.folders.filter((f) => f.subjectId === id);
    const subFolderIds = subFolders.map((f) => f.id);
    this.data.folders = this.data.folders.filter((f) => f.subjectId !== id);
    
    this.data.papers = this.data.papers.filter((p) => p.subjectId !== id);
    this.data.questions = this.data.questions.filter((q) => q.userId === userId && !subFolderIds.includes(q.id)); // Actually filter by paperId cascade
    const remainingPaperIds = this.data.papers.map((p) => p.id);
    this.data.questions = this.data.questions.filter((q) => remainingPaperIds.includes(q.paperId));
    this.data.clusters = this.data.clusters.filter((c) => c.subjectId !== id);
    this.save();
  }

  // --- Folders ---
  public getFolders(subjectId: string, userId: string): Folder[] {
    return this.data.folders.filter((f) => f.subjectId === subjectId && f.userId === userId);
  }

  public createFolder(name: string, subjectId: string, userId: string): Folder {
    const newFolder: Folder = {
      id: `fold-${crypto.randomUUID()}`,
      name,
      subjectId,
      userId,
      createdAt: new Date().toISOString()
    };
    this.data.folders.push(newFolder);
    this.save();
    return newFolder;
  }

  public renameFolder(id: string, name: string, userId: string): Folder {
    const idx = this.data.folders.findIndex((f) => f.id === id && f.userId === userId);
    if (idx === -1) throw new Error("Folder not found");
    this.data.folders[idx].name = name;
    this.save();
    return this.data.folders[idx];
  }

  public deleteFolder(id: string, userId: string) {
    this.data.folders = this.data.folders.filter((f) => !(f.id === id && f.userId === userId));
    // Cascade papers inside folder
    const papersInFolder = this.data.papers.filter((p) => p.folderId === id);
    const paperIds = papersInFolder.map((p) => p.id);
    this.data.papers = this.data.papers.filter((p) => p.folderId !== id);
    this.data.questions = this.data.questions.filter((q) => !paperIds.includes(q.paperId));
    this.save();
  }

  // --- Question Papers ---
  public getPapers(folderId: string, userId: string): QuestionPaper[] {
    return this.data.papers.filter((p) => p.folderId === folderId && p.userId === userId);
  }

  public getPaperById(id: string, userId: string): QuestionPaper | undefined {
    return this.data.papers.find((p) => p.id === id && p.userId === userId);
  }

  public createPaper(paper: Omit<QuestionPaper, "id" | "createdAt">): QuestionPaper {
    const newPaper: QuestionPaper = {
      ...paper,
      id: `pap-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString()
    };
    this.data.papers.push(newPaper);
    this.save();
    return newPaper;
  }

  public deletePaper(id: string, userId: string) {
    this.data.papers = this.data.papers.filter((p) => !(p.id === id && p.userId === userId));
    this.data.questions = this.data.questions.filter((q) => q.paperId !== id);
    this.save();
  }

  // --- Questions ---
  public getQuestionsForPaper(paperId: string, userId: string): Question[] {
    return this.data.questions.filter((q) => q.paperId === paperId && q.userId === userId);
  }

  public getQuestionsForSubject(subjectId: string, userId: string): Question[] {
    const paperIds = this.data.papers.filter((p) => p.subjectId === subjectId).map((p) => p.id);
    return this.data.questions.filter((q) => paperIds.includes(q.paperId) && q.userId === userId);
  }

  public createQuestion(q: Omit<Question, "id" | "createdAt">): Question {
    const newQ: Question = {
      ...q,
      id: `q-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString()
    };
    this.data.questions.push(newQ);
    this.save();
    return newQ;
  }

  public clearQuestionsForPaper(paperId: string, userId: string) {
    this.data.questions = this.data.questions.filter((q) => !(q.paperId === paperId && q.userId === userId));
    this.save();
  }

  // --- Clusters ---
  public getClustersForSubject(subjectId: string, userId: string): QuestionCluster[] {
    return this.data.clusters.filter((c) => c.subjectId === subjectId && c.userId === userId);
  }

  public findOrCreateCluster(name: string, subjectId: string, userId: string): QuestionCluster {
    const cleaned = name.trim();
    let cluster = this.data.clusters.find(
      (c) => c.subjectId === subjectId && c.userId === userId && c.name.toLowerCase() === cleaned.toLowerCase()
    );
    if (!cluster) {
      cluster = {
        id: `clus-${crypto.randomUUID()}`,
        name: cleaned,
        subjectId,
        userId,
        createdAt: new Date().toISOString()
      };
      this.data.clusters.push(cluster);
      this.save();
    }
    return cluster;
  }

  public getAllData(userId: string) {
    const userSubjects = this.getSubjects(userId);
    const subIds = userSubjects.map((s) => s.id);
    const userFolders = this.data.folders.filter((f) => subIds.includes(f.subjectId) && f.userId === userId);
    const userPapers = this.data.papers.filter((p) => subIds.includes(p.subjectId) && p.userId === userId);
    const paperIds = userPapers.map((p) => p.id);
    const userQuestions = this.data.questions.filter((q) => paperIds.includes(q.paperId) && q.userId === userId);
    const userClusters = this.data.clusters.filter((c) => subIds.includes(c.subjectId) && c.userId === userId);

    return {
      subjects: userSubjects,
      folders: userFolders,
      papers: userPapers,
      questions: userQuestions,
      clusters: userClusters
    };
  }
}
