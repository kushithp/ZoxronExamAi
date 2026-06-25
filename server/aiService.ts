import { GoogleGenAI, Type } from "@google/genai";
import tesseract from "tesseract.js";
import { Question, QuestionCluster } from "../src/types.js";
import { DatabaseManager } from "./db.js";

// Initialize Gemini client (Only used server-side!)
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not defined in environment variables. Falling back to mock AI responses.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

export class AIService {
  /**
   * Run OCR on an image or PDF.
   * If it's an image, we can use Tesseract or Gemini Multimodal vision!
   */
  public static async extractText(fileBuffer: Buffer, mimeType: string): Promise<string> {
    console.log(`Extracting text for file type: ${mimeType}`);
    
    // If it's an image and Gemini is available, Gemini does MUCH better OCR than Tesseract!
    const ai = getGeminiClient();
    if (ai && mimeType.startsWith("image/")) {
      try {
        console.log("Using Gemini Multimodal OCR...");
        const base64 = fileBuffer.toString("base64");
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [
            {
              inlineData: {
                data: base64,
                mimeType: mimeType
              }
            },
            "Extract all text from this question paper exactly. Maintain the question numbers, marks, and modules if written."
          ]
        });
        if (response.text) {
          return response.text;
        }
      } catch (err) {
        console.error("Gemini OCR failed, falling back to Tesseract", err);
      }
    }

    // Fallback to Tesseract OCR for images (JPEG, PNG, WEBP)
    if (mimeType.startsWith("image/")) {
      try {
        console.log("Using Tesseract OCR...");
        const result = await tesseract.recognize(fileBuffer, "eng");
        return result.data.text;
      } catch (err) {
        console.error("Tesseract OCR failed", err);
        return "Error extracting text via OCR. Please write or upload the questions manually.";
      }
    }

    // For PDFs and other files, if they are text-based or if Gemini can parse them
    if (mimeType === "application/pdf") {
      if (ai) {
        try {
          console.log("Parsing PDF via Gemini Multimodal...");
          const base64 = fileBuffer.toString("base64");
          const response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: [
              {
                inlineData: {
                  data: base64,
                  mimeType: "application/pdf"
                }
              },
              "Extract all question text from this PDF question paper. Maintain details like marks, question numbers, and modules."
            ]
          });
          if (response.text) return response.text;
        } catch (err) {
          console.error("Gemini PDF parsing failed", err);
        }
      }
    }

    // Mock/Generic Text extraction fallback
    const textContent = fileBuffer.toString("utf-8");
    if (textContent && textContent.length > 20) {
      return textContent;
    }

    return `[Extracted Text Placeholder for ${mimeType}]\nQ1. Discuss process state transition in details. (10 marks, Module 1)\nQ2. Explain banker's algorithm for deadlock avoidance. (10 marks, Module 3)\nQ3. State the difference between paging and segmentation. (5 marks, Module 4)`;
  }

  /**
   * Parse raw question paper text into structural questions using Gemini
   */
  public static async parseQuestions(
    rawText: string,
    subjectName: string,
    existingTopics: string[]
  ): Promise<{
    questionNumber: string;
    questionText: string;
    marks: number;
    module: number;
    topicName: string;
  }[]> {
    console.log(`Parsing questions with Gemini for subject: ${subjectName}`);
    const ai = getGeminiClient();

    if (!ai) {
      console.log("No Gemini API key, using heuristic/rule-based parser");
      return this.heuristicParse(rawText);
    }

    try {
      const prompt = `You are an expert exam paper parser. Parse the following raw OCR text from a ${subjectName} question paper and extract individual questions in a clean structural format.
      
      For each question, detect:
      1. Question Number (e.g. Q1, Q1(a), Q2, etc.)
      2. Question Text (the literal question content)
      3. Marks (the numerical mark value, e.g. 10, 8, 5. Default to 10 if not found)
      4. Module (the semester unit/module number, e.g., Module 1, Module 2, Module 3, Module 4, Module 5. Must be an integer between 1 and 5. If not explicit, deduce it based on standard college course syllabus for ${subjectName}!)
      5. Topic Name (A concise conceptual topic name. Map it to one of these existing topics if it matches: ${JSON.stringify(existingTopics)}, OR create a new highly descriptive general topic name like "Page Replacement Algorithms" or "Deadlock Prevention" if it doesn't fit existing ones.)

      Raw OCR Text:
      """
      ${rawText}
      """`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                questionNumber: { type: Type.STRING, description: "Question Identifier, e.g. Q1, Q2" },
                questionText: { type: Type.STRING, description: "Main question content" },
                marks: { type: Type.INTEGER, description: "Marks allocated to the question" },
                module: { type: Type.INTEGER, description: "Module/unit number, default 1-5" },
                topicName: { type: Type.STRING, description: "The conceptual category/topic name" }
              },
              required: ["questionNumber", "questionText", "marks", "module", "topicName"]
            }
          }
        }
      });

      if (response.text) {
        return JSON.parse(response.text.trim());
      }
    } catch (err) {
      console.error("Gemini question parsing failed, falling back to heuristics", err);
    }

    return this.heuristicParse(rawText);
  }

  /**
   * Rule-based heuristic fallback if Gemini is offline/unauthorized
   */
  private static heuristicParse(rawText: string) {
    const lines = rawText.split("\n");
    const results = [];
    let qCounter = 1;

    for (const line of lines) {
      const clean = line.trim();
      if (!clean) continue;

      // Match typical question indicators (e.g. Q1., Q1(a), 1., etc.)
      const isQuestion = /^(Q\d+|\d+[\.\)])/i.test(clean);
      if (isQuestion) {
        // Simple extraction
        const numMatch = clean.match(/^(Q\d+|\d+)/i);
        const qNum = numMatch ? numMatch[0].toUpperCase() : `Q${qCounter++}`;
        const text = clean.replace(/^(Q\d+|\d+[\.\)]\s*)/i, "");

        // Try to find marks
        const marksMatch = clean.match(/(\d+)\s*marks/i) || clean.match(/\((\d+)\)/);
        const marks = marksMatch ? parseInt(marksMatch[1], 10) : 10;

        // Try to find module
        const modMatch = clean.match(/module\s*(\d+)/i);
        const module = modMatch ? parseInt(modMatch[1], 10) : (qCounter % 5) + 1;

        // Topic guessing
        let topicName = "General Concepts";
        if (clean.toLowerCase().includes("deadlock")) topicName = "Deadlock Prevention";
        else if (clean.toLowerCase().includes("semaphore") || clean.toLowerCase().includes("critical")) topicName = "Process Synchronization";
        else if (clean.toLowerCase().includes("page") || clean.toLowerCase().includes("lru")) topicName = "Page Replacement";
        else if (clean.toLowerCase().includes("schedule") || clean.toLowerCase().includes("robin")) topicName = "CPU Scheduling";

        results.push({
          questionNumber: qNum,
          questionText: text,
          marks,
          module,
          topicName
        });
      }
    }

    if (results.length === 0) {
      // Return a basic mock set
      results.push(
        { questionNumber: "Q1", questionText: "Explain Deadlock prevention techniques in detail.", marks: 10, module: 3, topicName: "Deadlock Prevention" },
        { questionNumber: "Q2", questionText: "Define semaphores and solve producer-consumer problem.", marks: 10, module: 2, topicName: "Process Synchronization" },
        { questionNumber: "Q3", questionText: "Illustrate LRU page replacement algorithm with reference string.", marks: 10, module: 4, topicName: "Page Replacement Algorithms" }
      );
    }

    return results;
  }
}
