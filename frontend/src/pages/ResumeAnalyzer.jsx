import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import api from "../api/axios";

import {
  FiFileText,
  FiUploadCloud,
  FiArrowLeft,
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

  const validateFile = (selectedFile) => {
    if (!selectedFile) return false;

    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
      setError("Please select a PDF or DOCX file.");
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

      setResult(response.data.result);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        setError(
          err.response?.data?.message ||
            "Your session has expired. Please log in again.",
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Resume analysis failed. Please try again.",
        );
      }
    } finally {
      setLoading(false);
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
          <p>Get a better understanding of your resume.</p>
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
                <p>Here is a basic content-quality review of your resume.</p>
              </div>

              <button
                type="button"
                className="resume-again-button"
                onClick={() => {
                  setResult(null);
                  setFile(null);
                  setError("");
                }}
              >
                <FiRefreshCw /> Analyze another
              </button>
            </div>

            <div className="resume-score-card">
              <div className="resume-score-circle">
                <strong>{result.score}</strong>
                <span>/ 100</span>
              </div>

              <div>
                <h3>Resume content score</h3>
                <p>
                  This score measures basic resume content checks. It is not an
                  official ATS score or a prediction of whether you will get an
                  interview.
                </p>
              </div>
            </div>

            <div className="resume-stat-grid">
              <article className="resume-stat-card">
                <FiFileText />
                <strong>{result.wordCount}</strong>
                <span>Words detected</span>
              </article>

              <article className="resume-stat-card">
                <FiSearch />
                <strong>{result.skills.length}</strong>
                <span>Skills detected</span>
              </article>

              <article className="resume-stat-card">
                <FiCheckCircle />
                <strong>
                  {result.sections.filter((item) => item.found).length}/
                  {result.sections.length}
                </strong>
                <span>Sections found</span>
              </article>
            </div>

            <div className="resume-result-grid">
              <article className="resume-result-card">
                <h3>
                  <FiFileText /> Resume sections
                </h3>

                <div className="resume-section-list">
                  {result.sections.map((section) => (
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

              <article className="resume-result-card">
                <h3>
                  <FiSearch /> Detected skills
                </h3>

                {result.skills.length ? (
                  <div className="resume-skill-tags">
                    {result.skills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                ) : (
                  <p>
                    No skills from our basic keyword list were detected. Add
                    relevant skills using clear wording.
                  </p>
                )}
              </article>

              <article className="resume-result-card">
                <h3>
                  <FiRefreshCw /> Repeated words
                </h3>

                {result.repeatedWords.length ? (
                  <div className="resume-repeated-list">
                    {result.repeatedWords.map((item) => (
                      <div key={item.word}>
                        <span>{item.word}</span>
                        <strong>{item.count} times</strong>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No frequently repeated words were detected.</p>
                )}
              </article>

              <article className="resume-result-card">
                <h3>
                  <FiCheckCircle /> Contact details
                </h3>

                <div className="resume-section-list">
                  <div className="resume-section-row">
                    <span>Email address</span>
                    <span
                      className={`resume-status ${
                        result.contactDetails.emailFound ? "found" : "missing"
                      }`}
                    >
                      {result.contactDetails.emailFound
                        ? "Detected"
                        : "Not detected"}
                    </span>
                  </div>

                  <div className="resume-section-row">
                    <span>Phone number</span>
                    <span
                      className={`resume-status ${
                        result.contactDetails.phoneFound ? "found" : "missing"
                      }`}
                    >
                      {result.contactDetails.phoneFound
                        ? "Detected"
                        : "Not detected"}
                    </span>
                  </div>
                </div>
              </article>
            </div>

            <article className="resume-result-card resume-writing-card">
              <h3>
                <FiBarChart2 /> Writing checks
              </h3>

              {result.writingChecks.map((check, index) => (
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

            <article className="resume-result-card resume-suggestions-card">
              <h3>
                <FiTargetIcon /> Suggestions to improve
              </h3>

              {result.suggestions.map((suggestion, index) => (
                <div className="resume-suggestion" key={index}>
                  <span>{index + 1}</span>
                  <p>{suggestion}</p>
                </div>
              ))}
            </article>
          </section>
        )}
      </section>
    </main>
  );
};

const FiTargetIcon = FiBarChart2;

export default ResumeAnalyzer;
