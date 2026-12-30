import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  clearAllJobErrors,
  postJob,
  resetJobSlice,
} from "../store/slices/jobSlice";

const JobPost = () => {
  const [title, setTitle] = useState("");
  const [jobType, setJobType] = useState("");
  const [location, setLocation] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [introduction, setIntroduction] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [offers, setOffers] = useState("");
  const [jobNiche, setJobNiche] = useState("");
  const [salary, setSalary] = useState("");
  const [hiringMultipleCandidates, setHiringMultipleCandidates] = useState("");
  const [personalWebsiteTitle, setPersonalWebsiteTitle] = useState("");
  const [personalWebsiteUrl, setPersonalWebsiteUrl] = useState("");

  const domainsArray = [
    "Software Development",
    "Web Development",
    "Cybersecurity",
    "Data Science",
    "Artificial Intelligence",
    "Cloud Computing",
    "DevOps",
    "Mobile App Development",
    "Blockchain",
    "Database Administration",
    "Network Administration",
    "UI/UX Design",
    "Game Development",
    "IoT (Internet of Things)",
    "Big Data",
    "Machine Learning",
    "IT Project Management",
    "IT Support and Helpdesk",
    "Systems Administration",
    "IT Consulting",
  ];

  const cities = [
    "All",
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Thanjavur",
    "Salem",
    "Tirunelveli",
    "Erode",
    "Vellore",
    "Thoothukudi",
    "Dindigul",
    "Thanjavur",
    "Hosur",
    "Nagercoil",
    "Kanchipuram"
  ]

  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { loading, error, message } = useSelector((state) => state.jobs);
  const dispatch = useDispatch();

  const handlePostJob = (e) => {
    const formData = new FormData();
    formData.append("title", title);
    formData.append("jobType", jobType);
    formData.append("location", location);
    formData.append("companyName", companyName);
    formData.append("introduction", introduction);
    formData.append("responsibilities", responsibilities);
    formData.append("qualifications", qualifications);
    offers && formData.append("offers", offers);
    formData.append("jobNiche", jobNiche);
    formData.append("salary", salary);
    hiringMultipleCandidates &&
      formData.append("hiringMultipleCandidates", hiringMultipleCandidates);
    personalWebsiteTitle &&
      formData.append("personalWebsiteTitle", personalWebsiteTitle);
    personalWebsiteUrl &&
      formData.append("personalWebsiteUrl", personalWebsiteUrl);

    dispatch(postJob(formData));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllJobErrors());
    }
    if (message) {
      toast.success(message);
      dispatch(resetJobSlice());
    }
  }, [dispatch, error, loading, message]);

  return (
    <div className="panel stack">
      <h2>Post a job</h2>

      <div className="form-section">
        <h3>The role</h3>
        <div className="grid-2">
          <label className="field">
            <span>Title</span>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Frontend Developer" />
          </label>
          <label className="field">
            <span>Company name</span>
            <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Your company" />
          </label>
          <label className="field">
            <span>Job type</span>
            <select value={jobType} onChange={(e) => setJobType(e.target.value)}>
              <option value="">Select job type</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
            </select>
          </label>
          <label className="field">
            <span>City</span>
            <select value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">Select city</option>
              {[...new Set(cities)].filter((city) => city !== "All").map((element) => (
                <option key={element} value={element}>{element}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Job domain</span>
            <select value={jobNiche} onChange={(e) => setJobNiche(e.target.value)}>
              <option value="">Select job domain</option>
              {domainsArray.map((element) => (
                <option key={element} value={element}>{element}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Salary</span>
            <input type="text" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="e.g. 50000 - 80000" />
          </label>
          <label className="field">
            <span>Hiring multiple candidates? <em>Optional</em></span>
            <select value={hiringMultipleCandidates} onChange={(e) => setHiringMultipleCandidates(e.target.value)}>
              <option value="">Select an answer</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </label>
        </div>
      </div>

      <div className="form-section">
        <h3>Description</h3>
        <p className="hint">End each point with a full stop so it shows as its own bullet.</p>
        <label className="field">
          <span>Company and job introduction</span>
          <textarea value={introduction} onChange={(e) => setIntroduction(e.target.value)} placeholder="What your company does and why this role exists" rows={5} />
        </label>
        <label className="field">
          <span>Responsibilities</span>
          <textarea value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} placeholder="What the person will do" rows={5} />
        </label>
        <label className="field">
          <span>Qualifications</span>
          <textarea value={qualifications} onChange={(e) => setQualifications(e.target.value)} placeholder="Skills and experience required" rows={5} />
        </label>
        <label className="field">
          <span>What we offer <em>Optional</em></span>
          <textarea value={offers} onChange={(e) => setOffers(e.target.value)} placeholder="Benefits, training, perks" rows={5} />
        </label>
      </div>

      <div className="form-section">
        <h3>Website</h3>
        <div className="grid-2">
          <label className="field">
            <span>Website name <em>Optional</em></span>
            <input type="text" value={personalWebsiteTitle} onChange={(e) => setPersonalWebsiteTitle(e.target.value)} placeholder="e.g. Company careers page" />
          </label>
          <label className="field">
            <span>Website link <em>Optional</em></span>
            <input type="text" value={personalWebsiteUrl} onChange={(e) => setPersonalWebsiteUrl(e.target.value)} placeholder="https://" />
          </label>
        </div>
      </div>

      <div className="actions">
        <button className="button" onClick={handlePostJob} disabled={loading}>Post job</button>
      </div>
    </div>
  );
};

export default JobPost;
