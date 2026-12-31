import path from "path";
import fs from "fs/promises";
import mammoth from "mammoth";
import { createRequire } from "module";

import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { analyzeResumeWithGemini } from "./geminiResumeAnalyzer.js";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const SKILLS = [
  "javascript",
  "typescript",
  "react",
  "react.js",
  "node.js",
  "nodejs",
  "express",
  "mongodb",
  "mongoose",
  "sql",
  "mysql",
  "postgresql",
  "html",
  "css",
  "tailwind",
  "bootstrap",
  "python",
  "java",
  "c++",
  "c#",
  "php",
  "angular",
  "vue",
  "next.js",
  "redux",
  "git",
  "github",
  "rest api",
  "rest apis",
  "api",
  "aws",
  "azure",
  "docker",
  "kubernetes",
  "figma",
  "ui",
  "ux",
  "communication",
  "leadership",
  "teamwork",
  "problem solving",
  "project management",
  "excel",
  "power bi",
  "data analysis",
  "machine learning",
  "artificial intelligence",
  "testing",
  "jest",
  "agile",
  "scrum",
  "linux",
];

const SECTION_PATTERNS = {
  summary:
    /\b(professional summary|summary|profile|career objective|objective|about me)\b/i,
  skills:
    /\b(technical skills|skills|core competencies|key skills|competencies)\b/i,
  education:
    /\b(education|academic background|qualifications|educational qualifications)\b/i,
  experience:
    /\b(work experience|professional experience|employment history|experience|internship)\b/i,
  projects: /\b(projects|personal projects|academic projects|key projects)\b/i,
  certifications: /\b(certifications|certificates|licenses|courses)\b/i,
};

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "have",
  "has",
  "had",
  "was",
  "were",
  "are",
  "you",
  "your",
  "our",
  "their",
  "they",
  "them",
  "his",
  "her",
  "its",
  "will",
  "would",
  "could",
  "should",
  "can",
  "may",
  "not",
  "but",
  "all",
  "any",
  "about",
  "into",
  "over",
  "under",
  "than",
  "then",
  "also",
  "been",
  "being",
  "who",
  "what",
  "when",
  "where",
  "which",
  "while",
  "through",
  "using",
  "used",
  "use",
  "work",
  "worked",
  "working",
  "experience",
  "skills",
  "responsible",
  "including",
  "such",
  "other",
  "more",
  "most",
  "some",
  "each",
  "per",
  "etc",
  "able",
  "well",
  "good",
  "very",
  "one",
  "two",
]);

const ACTION_VERBS = [
  "developed",
  "created",
  "built",
  "designed",
  "implemented",
  "managed",
  "led",
  "improved",
  "optimized",
  "delivered",
  "achieved",
  "increased",
  "reduced",
  "launched",
  "organized",
  "analyzed",
  "automated",
  "coordinated",
  "maintained",
  "collaborated",
  "engineered",
  "deployed",
  "resolved",
];

// =====================================
// RULE-BASED RESUME ANALYSIS
// Runs ONLY when Gemini fails.
// =====================================

const analyzeResume = (text) => {
  const normalized = text.replace(/\s+/g, " ").trim();

  const words = normalized.match(/\b[\w+#.-]+\b/g) || [];
  const wordCount = words.length;

  // Detect resume sections.
  const sections = Object.entries(SECTION_PATTERNS).map(([name, pattern]) => ({
    name,
    found: pattern.test(normalized),
  }));

  // Detect skills.
  const foundSkills = SKILLS.filter((skill) => {
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const pattern = new RegExp(
      `(^|[^a-z0-9+#])${escapedSkill}($|[^a-z0-9+#])`,
      "i",
    );

    return pattern.test(normalized);
  });

  const missingSections = sections
    .filter((section) => !section.found)
    .map((section) => section.name);

  // Contact details.
  const emailFound = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(
    normalized,
  );

  const phoneFound = /(?:\+?\d[\d\s().-]{7,}\d)/.test(normalized);

  // Count different action verbs.
  const actionVerbCount = ACTION_VERBS.filter((verb) =>
    new RegExp(`\\b${verb}\\b`, "i").test(normalized),
  ).length;

  // Detect measurable achievements.
  const metricMatches =
    normalized.match(
      /\b\d+(?:\.\d+)?\s*(?:%|percent|users|customers|clients|projects|hours|days|months|years|employees|members|sales|revenue|requests|tickets)\b/gi,
    ) || [];

  const metricCount = metricMatches.length;

  // Find frequently repeated meaningful words.
  const frequency = {};

  words.forEach((word) => {
    const cleanWord = word.toLowerCase().replace(/[^a-z]/g, "");

    if (cleanWord.length >= 4 && !STOP_WORDS.has(cleanWord)) {
      frequency[cleanWord] = (frequency[cleanWord] || 0) + 1;
    }
  });

  const repeatedWords = Object.entries(frequency)
    .filter(([, count]) => count >= 4)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({
      word,
      count,
    }));

  // Count excess repetition.
  const repetitionExcess = Object.values(frequency).reduce(
    (total, count) => total + Math.max(0, count - 1),
    0,
  );

  const firstPersonWords = normalized.match(/\b(i|my|me|mine)\b/gi) || [];

  // Writing checks.
  const writingChecks = [];

  if (wordCount < 250) {
    writingChecks.push({
      type: "warning",
      message:
        "Your resume is quite short. Consider adding relevant projects, skills or experience where appropriate.",
    });
  } else if (wordCount > 1000) {
    writingChecks.push({
      type: "warning",
      message:
        "Your resume contains a lot of text. Consider removing information that is not relevant to your target role.",
    });
  } else {
    writingChecks.push({
      type: "good",
      message: "Your resume has a reasonable amount of content.",
    });
  }

  if (!emailFound) {
    writingChecks.push({
      type: "warning",
      message:
        "We could not detect an email address. Check your contact information.",
    });
  }

  if (!phoneFound) {
    writingChecks.push({
      type: "warning",
      message:
        "We could not detect a phone number. Check your contact information.",
    });
  }

  if (firstPersonWords.length === 0) {
    writingChecks.push({
      type: "good",
      message:
        "Your resume does not appear to rely heavily on first-person wording.",
    });
  } else {
    writingChecks.push({
      type: "warning",
      message:
        "Consider replacing first-person phrases such as 'I' and 'my' with concise professional statements.",
    });
  }

  if (repeatedWords.length > 0) {
    writingChecks.push({
      type: "warning",
      message:
        "Some words appear repeatedly. Review the repeated-word list and consider varying your wording.",
    });
  } else {
    writingChecks.push({
      type: "good",
      message: "No frequently repeated meaningful words were detected.",
    });
  }

  if (actionVerbCount < 3) {
    writingChecks.push({
      type: "warning",
      message:
        "Use stronger action verbs to describe your achievements and responsibilities.",
    });
  } else {
    writingChecks.push({
      type: "good",
      message: "Your resume uses several action-oriented words.",
    });
  }

  if (metricCount === 0) {
    writingChecks.push({
      type: "warning",
      message:
        "Where possible, include measurable results such as percentages, time saved or project outcomes.",
    });
  } else {
    writingChecks.push({
      type: "good",
      message: "Your resume contains measurable results or quantities.",
    });
  }

  // =====================================
  // RESUME CONTENT SCORE: 100 POINTS
  // =====================================

  const sectionPoints = Math.round(
    (sections.filter((section) => section.found).length / sections.length) * 20,
  );

  const skillPoints = Math.round((Math.min(foundSkills.length, 10) / 10) * 20);

  let lengthPoints = 3;

  if (wordCount >= 250 && wordCount <= 1000) {
    lengthPoints = 10;
  } else if (
    (wordCount >= 150 && wordCount < 250) ||
    (wordCount > 1000 && wordCount <= 1200)
  ) {
    lengthPoints = 6;
  }

  const contactPoints = (emailFound ? 5 : 0) + (phoneFound ? 5 : 0);

  const actionVerbPoints = Math.round((Math.min(actionVerbCount, 5) / 5) * 15);

  const metricPoints = Math.round((Math.min(metricCount, 5) / 5) * 10);

  const repetitionPoints = Math.max(
    0,
    10 - Math.min(Math.round(repetitionExcess * 1.5), 10),
  );

  const writingPoints = firstPersonWords.length === 0 ? 5 : 2;

  const scoreBreakdown = {
    sections: {
      label: "Resume sections",
      earned: sectionPoints,
      max: 20,
    },
    skills: {
      label: "Skills detected",
      earned: skillPoints,
      max: 20,
    },
    length: {
      label: "Resume length",
      earned: lengthPoints,
      max: 10,
    },
    contact: {
      label: "Contact details",
      earned: contactPoints,
      max: 10,
    },
    actionVerbs: {
      label: "Action verbs",
      earned: actionVerbPoints,
      max: 15,
    },
    metrics: {
      label: "Measurable achievements",
      earned: metricPoints,
      max: 10,
    },
    repetition: {
      label: "Word repetition",
      earned: repetitionPoints,
      max: 10,
    },
    writing: {
      label: "Professional writing",
      earned: writingPoints,
      max: 5,
    },
  };

  const score = Object.values(scoreBreakdown).reduce(
    (total, item) => total + item.earned,
    0,
  );

  // Suggestions.
  const suggestions = [];

  if (missingSections.length) {
    suggestions.push(
      `Consider adding these sections if relevant: ${missingSections.join(", ")}.`,
    );
  }

  if (foundSkills.length < 5) {
    suggestions.push(
      "Add relevant technical and professional skills that match the jobs you are targeting.",
    );
  }

  if (!emailFound || !phoneFound) {
    suggestions.push(
      "Make sure your contact details are clearly visible near the top of your resume.",
    );
  }

  if (actionVerbCount < 3 || metricCount === 0) {
    suggestions.push(
      "Describe achievements using action verbs and measurable results wherever possible.",
    );
  }

  if (repeatedWords.length) {
    suggestions.push(
      "Review repeated words and vary your descriptions to make the resume easier to read.",
    );
  }

  if (suggestions.length === 0) {
    suggestions.push(
      "Your resume has a good basic structure. Continue tailoring its content to each job application.",
    );
  }

  return {
    score,
    scoreBreakdown,
    wordCount,
    sections,
    skills: foundSkills,
    repeatedWords,
    writingChecks,
    suggestions,
    metricCount,
    contactDetails: {
      emailFound,
      phoneFound,
    },
  };
};

// =====================================
// RESUME FILE UPLOAD AND ANALYSIS
// =====================================

export const analyzeResumeFile = catchAsyncErrors(async (req, res, next) => {
  console.log("[RESUME] Controller reached.");

  const uploadedFile = req.files?.resume;

  if (!uploadedFile || Array.isArray(uploadedFile)) {
    return next(new ErrorHandler("Please upload one resume file.", 400));
  }

  const tempPath = uploadedFile.tempFilePath;

  try {
    const extension = path.extname(uploadedFile.name).toLowerCase();

    console.log("[RESUME] Uploaded file:", uploadedFile.name);
    console.log("[RESUME] File size:", uploadedFile.size);

    if (![".pdf", ".docx"].includes(extension)) {
      return next(
        new ErrorHandler("Only PDF and DOCX files are supported.", 400),
      );
    }

    if (uploadedFile.size > MAX_FILE_SIZE) {
      return next(
        new ErrorHandler("Resume file must be smaller than 5 MB.", 400),
      );
    }

    if (!uploadedFile.size) {
      return next(new ErrorHandler("The selected file is empty.", 400));
    }

    // Extract resume text.
    let extractedText = "";

    console.log("[RESUME] Extracting resume text...");

    if (extension === ".pdf") {
      const data = await pdf(await fs.readFile(tempPath));
      extractedText = data.text;
    } else {
      const result = await mammoth.extractRawText({
        path: tempPath,
      });

      extractedText = result.value;
    }

    console.log("[RESUME] Extracted text length:", extractedText?.length || 0);

    if (!extractedText || extractedText.trim().length < 50) {
      return next(
        new ErrorHandler(
          "We could not extract enough text. Please upload a text-based PDF or DOCX resume.",
          400,
        ),
      );
    }

    // =====================================
    // TRY GEMINI FIRST
    // RULE-BASED ONLY IF GEMINI FAILS
    // =====================================

    let result;

    try {
      console.log("[RESUME] Trying Gemini AI analysis first...");

      const aiResult = await analyzeResumeWithGemini(extractedText);

      if (
        !aiResult ||
        aiResult.available !== true ||
        !Number.isInteger(Number(aiResult.contentScore))
      ) {
        throw new Error("Gemini returned an invalid analysis result.");
      }

      console.log("[RESUME] Gemini analysis successful.");
      console.log("[RESUME] Gemini score:", aiResult.contentScore);

      result = {
        analysisType: "ai",
        score: aiResult.contentScore,
        aiAnalysis: aiResult,
      };
    } catch (error) {
      console.error(
        "[RESUME] Gemini analysis failed. Switching to rule-based fallback.",
      );
      console.error("[RESUME] Error:", error.message);

      console.log("[RESUME] Running rule-based analysis...");

      result = {
        ...analyzeResume(extractedText),
        analysisType: "rule-based",
      };

      console.log("[RESUME] Rule-based fallback completed.");
      console.log("[RESUME] Rule-based score:", result.score);
    }

    return res.status(200).json({
      success: true,
      message: "Resume analyzed successfully.",
      result,
    });
  } catch (error) {
    console.error("[RESUME] Resume extraction error:", error.message);

    return next(
      new ErrorHandler(
        "Unable to read this resume. Please try another PDF or DOCX file.",
        400,
      ),
    );
  } finally {
    if (tempPath) {
      await fs.unlink(tempPath).catch((error) => {
        console.error("[RESUME] Temporary file cleanup failed:", error.message);
      });
    }
  }
});
