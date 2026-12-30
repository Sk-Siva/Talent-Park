import path from "path";
import fs from "fs/promises";
import mammoth from "mammoth";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/error.js";
import { createRequire } from "module";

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

const analyzeResume = (text) => {
  const normalized = text.replace(/\s+/g, " ").trim();
  const lowerText = normalized.toLowerCase();
  const words = normalized.match(/\b[\w+#.-]+\b/g) || [];
  const wordCount = words.length;

  const sections = Object.entries(SECTION_PATTERNS).map(([name, pattern]) => ({
    name,
    found: pattern.test(normalized),
  }));

  const foundSkills = SKILLS.filter((skill) =>
    new RegExp(
      `(^|[^a-z0-9+#])${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9+#])`,
      "i",
    ).test(normalized),
  );

  const missingSections = sections
    .filter((section) => !section.found)
    .map((section) => section.name);

  const emailFound = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(
    normalized,
  );

  const phoneFound = /(?:\+?\d[\d\s().-]{7,}\d)/.test(normalized);

  const actionVerbCount = ACTION_VERBS.filter((verb) =>
    new RegExp(`\\b${verb}\\b`, "i").test(normalized),
  ).length;

  const hasNumbersOrMetrics = /\b\d+(?:\.\d+)?%?\b/.test(normalized);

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
    .map(([word, count]) => ({ word, count }));

  const writingChecks = [];

  if (wordCount < 250) {
    writingChecks.push({
      type: "warning",
      message:
        "Your resume is quite short. Consider adding relevant projects, skills or experience where appropriate.",
    });
  }

  if (wordCount > 1000) {
    writingChecks.push({
      type: "warning",
      message:
        "Your resume contains a lot of text. Consider removing information that is not relevant to your target role.",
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

  if (!/\b(i|my|me)\b/i.test(normalized)) {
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

  if (!hasNumbersOrMetrics) {
    writingChecks.push({
      type: "warning",
      message:
        "Where possible, include measurable results such as percentages, time saved or project outcomes.",
    });
  }

  // This is a basic content-quality score, not an ATS compatibility score.
  let score = 0;

  score += sections.filter((section) => section.found).length * 5;
  score += Math.min(foundSkills.length, 10) * 3;
  score += wordCount >= 250 && wordCount <= 1000 ? 15 : 7;
  score += emailFound ? 5 : 0;
  score += phoneFound ? 5 : 0;
  score += Math.min(actionVerbCount, 5) * 2;
  score += hasNumbersOrMetrics ? 5 : 0;
  score += repeatedWords.length === 0 ? 5 : 0;

  score = Math.min(100, score);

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

  if (actionVerbCount < 3 || !hasNumbersOrMetrics) {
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
    wordCount,
    sections,
    skills: foundSkills,
    repeatedWords,
    writingChecks,
    suggestions,
    contactDetails: {
      emailFound,
      phoneFound,
    },
  };
};

export const analyzeResumeFile = catchAsyncErrors(async (req, res, next) => {
  const uploadedFile = req.files?.resume;

  if (!uploadedFile || Array.isArray(uploadedFile)) {
    return next(new ErrorHandler("Please upload one resume file.", 400));
  }

  const extension = path.extname(uploadedFile.name).toLowerCase();

  if (![".pdf", ".docx"].includes(extension)) {
    await fs.unlink(uploadedFile.tempFilePath).catch(() => {});

    return next(
      new ErrorHandler("Only PDF and DOCX files are supported.", 400),
    );
  }

  if (uploadedFile.size > MAX_FILE_SIZE) {
    await fs.unlink(uploadedFile.tempFilePath).catch(() => {});

    return next(
      new ErrorHandler("Resume file must be smaller than 5 MB.", 400),
    );
  }

  const tempPath = uploadedFile.tempFilePath;

  try {
    let extractedText = "";

    if (extension === ".pdf") {
      const data = await pdf(await fs.readFile(tempPath));
      extractedText = data.text;
    } else {
      const result = await mammoth.extractRawText({ path: tempPath });
      extractedText = result.value;
    }

    if (!extractedText || extractedText.trim().length < 50) {
      return next(
        new ErrorHandler(
          "We could not extract enough text. Please upload a text-based PDF or DOCX resume.",
          400,
        ),
      );
    }

    const result = analyzeResume(extractedText);

    return res.status(200).json({
      success: true,
      message: "Resume analyzed successfully.",
      result,
    });
  } catch (error) {
    console.error("Resume analysis error:", error.message);

    return next(
      new ErrorHandler(
        "Unable to read this resume. Please try another PDF or DOCX file.",
        400,
      ),
    );
  } finally {
    if (tempPath) {
      await fs.unlink(tempPath).catch(() => {});
    }
  }
});
