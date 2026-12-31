import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import api from "../api/axios";

import {
  FiFileText,
  FiUploadCloud,
  FiCheckCircle,
  FiAlertCircle,
  FiX,
  FiBarChart2,
  FiSearch,
  FiRefreshCw,
  FiShield,
} from "react-icons/fi";

const ResumeAnalyzer = () => {
  const { isAuthenticated, authChecked, user } = useSelector(
    (state) => state.user,
  );

  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const MAX_SIZE = 5 * 1024 * 1024;

  const isAIAnalysis = result?.analysisType === "ai";
  const aiAnalysis = result?.aiAnalysis;

  const sections = Array.isArray(result?.sections) ? result.sections : [];

  const skills = Array.isArray(result?.skills) ? result.skills : [];

  const repeatedWords = Array.isArray(result?.repeatedWords)
    ? result.repeatedWords
    : [];

  const writingChecks = Array.isArray(result?.writingChecks)
    ? result.writingChecks
    : [];

  const suggestions = isAIAnalysis
    ? Array.isArray(aiAnalysis?.improvementSuggestions)
      ? aiAnalysis.improvementSuggestions
      : []
    : Array.isArray(result?.suggestions)
      ? result.suggestions
      : [];

  const scoreBreakdown =
    result?.scoreBreakdown && typeof result.scoreBreakdown === "object"
      ? Object.entries(result.scoreBreakdown)
      : [];

  const contactDetails = result?.contactDetails || {};

  const validateFile = (selectedFile) => {
    if (!selectedFile) return false;

    const extension = selectedFile.name.split(".").pop().toLowerCase();

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (
      !["pdf", "docx"].includes(extension) ||
      (selectedFile.type && !allowedTypes.includes(selectedFile.type))
    ) {
      setError("Please select a valid PDF or DOCX file.");
      return false;
    }

    if (selectedFile.size > MAX_SIZE) {
      setError("File size must be less than 5 MB.");
      return false;
    }

    if (selectedFile.size === 0) {
      setError("The selected file is empty.");
      return false;
    }

    setError("");
    setResult(null);
    setFile(selectedFile);

    return true;
  };

  const handleFileChange = (event) => {
    validateFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    validateFile(event.dataTransfer.files?.[0]);
  };

  const removeFile = () => {
    setFile(null);
    setResult(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please upload your resume first.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post("/user/resume/analyze", formData);

      if (!response.data?.result) {
        throw new Error("Unable to analyze your resume. Please try again.");
      }

      const analysis = response.data.result;

      if (
        !Number.isFinite(Number(analysis.score)) ||
        Number(analysis.score) < 0 ||
        Number(analysis.score) > 100
      ) {
        throw new Error("Invalid analysis result. Please try again.");
      }

      setResult(analysis);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        setError(
          err.response?.data?.message ||
            "Your session has expired. Please log in again.",
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Resume analysis failed. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const resetAnalyzer = () => {
    setResult(null);
    setFile(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (!authChecked) {
    return (
      <main className="resume-analyzer-page">
        <div className="resume-auth-loading">Checking your login...</div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate to="/login" replace state={{ from: "/resume-analyzer" }} />
    );
  }

  if (user?.role !== "Job Seeker") {
    return (
      <main className="resume-analyzer-page">
        <section className="resume-access-denied">
          <FiShield />
          <h1>Resume Analyzer</h1>
          <p>
            This feature is currently available only for Job Seeker accounts.
          </p>
          <Link to="/dashboard">Back to Dashboard</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="resume-analyzer-page">
      <section className="resume-analyzer-container">
        <div className="resume-analyzer-heading">
          <h1>
            Resume <span>Analyzer</span>
          </h1>
          <p>Understand your resume better and discover ways to improve it.</p>
        </div>

        {!result && (
          <section className="resume-upload-card">
            <div className="resume-upload-title">
              <div className="resume-upload-icon">
                <FiFileText />
              </div>

              <div>
                <h2>Upload your resume</h2>
                <p>Choose a PDF or DOCX file to get started.</p>
              </div>
            </div>

            <div
              className={`resume-dropzone ${dragging ? "dragging" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <div className="resume-drop-icon">
                <FiUploadCloud />
              </div>

              <h3>Drag and drop your resume here</h3>
              <p>or browse files from your device</p>

              <button
                type="button"
                className="resume-browse-button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                Browse files
              </button>

              <span className="resume-file-hint">
                PDF or DOCX · Maximum 5 MB
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                hidden
              />
            </div>

            {file && (
              <div className="resume-selected-file">
                <div className="resume-selected-icon">
                  <FiFileText />
                </div>

                <div className="resume-selected-details">
                  <strong>{file.name}</strong>
                  <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                </div>

                <button
                  type="button"
                  className="resume-remove-file"
                  onClick={removeFile}
                  aria-label="Remove selected file"
                  disabled={loading}
                >
                  <FiX />
                </button>
              </div>
            )}

            {error && (
              <div className="resume-error">
                <FiAlertCircle />
                {error}
              </div>
            )}

            <button
              type="button"
              className="resume-analyze-button"
              onClick={handleAnalyze}
              disabled={!file || loading}
            >
              {loading ? (
                <>
                  <FiRefreshCw className="resume-spinner" />
                  Analyzing your resume...
                </>
              ) : (
                <>
                  Analyze my resume <FiBarChart2 />
                </>
              )}
            </button>

            <div className="resume-privacy-note">
              <FiShield />
              Your resume is processed temporarily and is not saved in your
              account.
            </div>
          </section>
        )}

        {result && (
          <section className="resume-results">
            <div className="resume-results-header">
              <div>
                <span className="home-section-label">ANALYSIS COMPLETE</span>
                <h2>Your resume review</h2>
                <p>
                  Here is your resume assessment and some ways to make it
                  stronger.
                </p>
              </div>

              <button
                type="button"
                className="resume-again-button"
                onClick={resetAnalyzer}
              >
                <FiRefreshCw /> Analyze another
              </button>
            </div>

            {/* Main score */}
            <div className="resume-score-card">
              <div className="resume-score-circle">
                <strong>{result.score}</strong>
                <span>/ 100</span>
              </div>

              <div>
                <h3>Resume content score</h3>

                <p>
                  Your score reflects the overall quality of your resume content
                  and the opportunities available to improve it.
                </p>

                <span className="resume-status found">
                  <FiCheckCircle />
                  Analysis completed
                </span>
              </div>
            </div>

            {/* Gemini analysis */}
            {isAIAnalysis && aiAnalysis && (
              <>
                <article className="resume-result-card resume-writing-card">
                  <h3>
                    <FiBarChart2 /> Overall assessment
                  </h3>

                  <p>{aiAnalysis.overallAssessment}</p>

                  {aiAnalysis.scoreReason && (
                    <>
                      <p>
                        <strong>Score explanation</strong>
                      </p>
                      <p>{aiAnalysis.scoreReason}</p>
                    </>
                  )}
                </article>

                <div className="resume-result-grid">
                  <article className="resume-result-card">
                    <h3>
                      <FiCheckCircle /> Your strengths
                    </h3>

                    {aiAnalysis.strengths?.length ? (
                      <div className="resume-ai-list">
                        {aiAnalysis.strengths.map((item, index) => (
                          <div className="resume-writing-item" key={index}>
                            <FiCheckCircle className="good" />
                            <p>{item}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p>No specific strengths were identified.</p>
                    )}
                  </article>

                  <article className="resume-result-card">
                    <h3>
                      <FiAlertCircle /> Areas to improve
                    </h3>

                    {aiAnalysis.weaknesses?.length ? (
                      <div className="resume-ai-list">
                        {aiAnalysis.weaknesses.map((item, index) => (
                          <div className="resume-writing-item" key={index}>
                            <FiAlertCircle className="warning" />
                            <p>{item}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p>No major weaknesses were identified.</p>
                    )}
                  </article>
                </div>

                <article className="resume-result-card resume-writing-card">
                  <h3>
                    <FiSearch /> Detailed assessment
                  </h3>

                  <div className="resume-ai-assessment">
                    {[
                      ["Skills", aiAnalysis.skillsAssessment],
                      ["Experience", aiAnalysis.experienceAssessment],
                      ["Projects", aiAnalysis.projectsAssessment],
                      ["Writing quality", aiAnalysis.writingAssessment],
                    ]
                      .filter(([, value]) => value)
                      .map(([label, value]) => (
                        <div key={label}>
                          <strong>{label}</strong>
                          <p>{value}</p>
                        </div>
                      ))}
                  </div>
                </article>
              </>
            )}

            {/* Resume statistics */}
            {(typeof result.wordCount === "number" ||
              sections.length > 0 ||
              skills.length > 0) && (
              <div className="resume-stat-grid">
                {typeof result.wordCount === "number" && (
                  <article className="resume-stat-card">
                    <FiFileText />
                    <strong>{result.wordCount}</strong>
                    <span>Words detected</span>
                  </article>
                )}

                {skills.length > 0 && (
                  <article className="resume-stat-card">
                    <FiSearch />
                    <strong>{skills.length}</strong>
                    <span>Skills detected</span>
                  </article>
                )}

                {sections.length > 0 && (
                  <article className="resume-stat-card">
                    <FiCheckCircle />
                    <strong>
                      {sections.filter((item) => item.found).length}/
                      {sections.length}
                    </strong>
                    <span>Sections found</span>
                  </article>
                )}
              </div>
            )}

            {/* Resume sections */}
            {sections.length > 0 && (
              <div className="resume-result-grid">
                <article className="resume-result-card">
                  <h3>
                    <FiFileText /> Resume sections
                  </h3>

                  <div className="resume-section-list">
                    {sections.map((section) => (
                      <div className="resume-section-row" key={section.name}>
                        <span>
                          {section.name.charAt(0).toUpperCase() +
                            section.name.slice(1)}
                        </span>

                        {section.found ? (
                          <span className="resume-status found">
                            <FiCheckCircle /> Found
                          </span>
                        ) : (
                          <span className="resume-status missing">
                            <FiAlertCircle /> Not detected
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </article>

                {skills.length > 0 && (
                  <article className="resume-result-card">
                    <h3>
                      <FiSearch /> Detected skills
                    </h3>

                    <div className="resume-skill-tags">
                      {skills.map((skill) => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>
                  </article>
                )}
              </div>
            )}

            {/* Repeated words */}
            {repeatedWords.length > 0 && (
              <article className="resume-result-card">
                <h3>
                  <FiRefreshCw /> Repeated words
                </h3>

                <div className="resume-repeated-list">
                  {repeatedWords.map((item) => (
                    <div key={item.word}>
                      <span>{item.word}</span>
                      <strong>{item.count} times</strong>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* Contact details */}
            {result.contactDetails && (
              <article className="resume-result-card">
                <h3>
                  <FiCheckCircle /> Contact details
                </h3>

                <div className="resume-section-list">
                  <div className="resume-section-row">
                    <span>Email address</span>

                    <span
                      className={`resume-status ${
                        contactDetails.emailFound ? "found" : "missing"
                      }`}
                    >
                      {contactDetails.emailFound ? "Detected" : "Not detected"}
                    </span>
                  </div>

                  <div className="resume-section-row">
                    <span>Phone number</span>

                    <span
                      className={`resume-status ${
                        contactDetails.phoneFound ? "found" : "missing"
                      }`}
                    >
                      {contactDetails.phoneFound ? "Detected" : "Not detected"}
                    </span>
                  </div>
                </div>
              </article>
            )}

            {/* Writing checks */}
            {writingChecks.length > 0 && (
              <article className="resume-result-card resume-writing-card">
                <h3>
                  <FiBarChart2 /> Writing checks
                </h3>

                {writingChecks.map((check, index) => (
                  <div className="resume-writing-item" key={index}>
                    {check.type === "good" ? (
                      <FiCheckCircle className="good" />
                    ) : (
                      <FiAlertCircle className="warning" />
                    )}

                    <p>{check.message}</p>
                  </div>
                ))}
              </article>
            )}

            {/* Score breakdown */}
            {scoreBreakdown.length > 0 && (
              <article className="resume-result-card resume-writing-card">
                <h3>
                  <FiBarChart2 /> Score breakdown
                </h3>

                <div className="resume-section-list">
                  {scoreBreakdown.map(([key, item]) => (
                    <div className="resume-section-row" key={key}>
                      <span>{item.label}</span>
                      <strong>
                        {item.earned} / {item.max}
                      </strong>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <article className="resume-result-card resume-suggestions-card">
                <h3>
                  <FiBarChart2 /> Suggestions to improve
                </h3>

                {suggestions.map((suggestion, index) => (
                  <div className="resume-suggestion" key={index}>
                    <span>{index + 1}</span>
                    <p>{suggestion}</p>
                  </div>
                ))}
              </article>
            )}
          </section>
        )}
      </section>
    </main>
  );
};

export default ResumeAnalyzer;
