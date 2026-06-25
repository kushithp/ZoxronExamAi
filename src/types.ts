export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  userId: string;
  createdAt: string;
}

export interface Folder {
  id: string;
  name: string;
  subjectId: string;
  userId: string;
  createdAt: string;
}

export interface QuestionPaper {
  id: string;
  name: string;
  subjectId: string;
  folderId: string;
  userId: string;
  semester: string;
  university: string;
  year: number;
  examType: string;
  fileUrl: string;
  rawText: string;
  createdAt: string;
}

export interface Question {
  id: string;
  questionNumber: string;
  questionText: string;
  marks: number;
  module: number;
  paperId: string;
  userId: string;
  clusterId: string | null; // ID of the cluster/topic it belongs to
  createdAt: string;
}

export interface QuestionCluster {
  id: string;
  name: string; // E.g., "Deadlock Prevention", "Process Synchronization"
  subjectId: string;
  userId: string;
  createdAt: string;
}

// Security & Session
export interface Session {
  user: {
    id: string;
    name: string;
    email: string;
  } | null;
}

// Statistics Types
export interface SubjectStats {
  subjectId: string;
  subjectName: string;
  totalPapers: number;
  totalQuestions: number;
  repeatedQuestionsCount: number;
}

export interface RepeatedQuestion {
  clusterId: string;
  topicName: string;
  frequency: number;
  yearsAppeared: number[];
  averageMarks: number;
  questions: {
    id: string;
    text: string;
    year: number;
    marks: number;
    paperName: string;
  }[];
}

export interface ImportantQuestion {
  id: string;
  questionText: string;
  topicName: string;
  frequency: number;
  yearsAppeared: number[];
  averageMarks: number;
  importanceScore: number;
  module: number;
}
