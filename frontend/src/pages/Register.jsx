import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { clearAllUserErrors, register } from "../store/slices/userSlice";
import { toast } from "react-toastify";

const Register = () => {
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [firstNiche, setFirstNiche] = useState("");
  const [secondNiche, setSecondNiche] = useState("");
  const [thirdNiche, setThirdNiche] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState("");

  const nichesArray = [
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

  const resumeHandler = (e) => {
    const file = e.target.files[0];
    setResume(file);
  };

  const { loading, isAuthenticated, error, message } = useSelector(
    (state) => state.user
  );

  const dispatch = useDispatch();
  const navigateTo = useNavigate();

  const handleRegsiter = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("role", role);
    formData.append("name", name);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("address", address);
    formData.append("password", password);
    if (role === "Job Seeker") {
      formData.append("firstNiche", firstNiche);
      formData.append("secondNiche", secondNiche);
      formData.append("thirdNiche", thirdNiche);
      formData.append("coverLetter", coverLetter);
      formData.append("resume", resume);
    }
    dispatch(register(formData));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllUserErrors());
    }
    if (isAuthenticated) {
      navigateTo("/");
    }
  }, [dispatch, error, loading, isAuthenticated, message]);

  return (
    <section className="auth">
      <div className="auth-card auth-card-wide">
        <h1>Create your account</h1>
        <p className="lead">Job seekers find work here. Employers find people.</p>
        <form className="stack" onSubmit={handleRegsiter}>
          <fieldset className="role-picker">
            <legend>Register as</legend>
            {["Job Seeker", "Employer"].map((value) => (
              <label key={value} className={role === value ? "is-selected" : ""}>
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={(e) => setRole(e.target.value)}
                />
                {value}
              </label>
            ))}
          </fieldset>

          <div className="form-section">
            <h2>Your details</h2>
            <div className="grid-2">
              <label className="field">
                <span>Name</span>
                <input
                  type="text"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Email address</span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Phone number</span>
                <input
                  type="number"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Address</span>
                <input
                  type="text"
                  placeholder="Where you live or work"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  placeholder="Create a password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
            </div>
          </div>

          {role === "Job Seeker" && (
            <>
              <div className="form-section">
                <h2>Job interests</h2>
                <p className="hint">Pick the three domains you want to work in.</p>
                <div className="grid-3">
                <label className="field">
                  <span>Domain 1</span>
                  <select value={firstNiche} onChange={(e) => setFirstNiche(e.target.value)}>
                    <option value="">Select a domain</option>
                    {nichesArray.map((niche, index) => (
                      <option key={index} value={niche}>{niche}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Domain 2</span>
                  <select value={secondNiche} onChange={(e) => setSecondNiche(e.target.value)}>
                    <option value="">Select a domain</option>
                    {nichesArray.map((niche, index) => (
                      <option key={index} value={niche}>{niche}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Domain 3</span>
                  <select value={thirdNiche} onChange={(e) => setThirdNiche(e.target.value)}>
                    <option value="">Select a domain</option>
                    {nichesArray.map((niche, index) => (
                      <option key={index} value={niche}>{niche}</option>
                    ))}
                  </select>
                </label>
                </div>
              </div>
              <div className="form-section">
                <h2>Application documents</h2>
                <label className="field">
                  <span>Cover letter</span>
                  <textarea
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    rows={7}
                    placeholder="Tell employers about your skills and experience"
                  />
                </label>
                <label className="field">
                  <span>Resume</span>
                  <input type="file" onChange={resumeHandler} />
                </label>
              </div>
            </>
          )}
          <button
                type="submit"
                className="button button-block"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="button-loader"></span>
                    Creating account...
                  </>
                ) : (
                  "Create account"
                )}
              </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </section>
  );
};

export default Register;
