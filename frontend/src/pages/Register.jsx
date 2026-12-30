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
  const [resume, setResume] = useState(null);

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
    setResume(e.target.files[0] || null);
  };

  const { loading, isAuthenticated, error } = useSelector(
    (state) => state.user,
  );

  const dispatch = useDispatch();
  const navigateTo = useNavigate();

  const handleRegister = (e) => {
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

      if (secondNiche) {
        formData.append("secondNiche", secondNiche);
      }

      if (thirdNiche) {
        formData.append("thirdNiche", thirdNiche);
      }

      if (coverLetter.trim()) {
        formData.append("coverLetter", coverLetter);
      }

      if (resume) {
        formData.append("resume", resume);
      }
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
  }, [dispatch, error, isAuthenticated, navigateTo]);

  const requiredLabel = (label) => (
    <>
      {label} <span className="required-star">*</span>
    </>
  );

  return (
    <section className="auth">
      <div className="auth-card auth-card-wide">
        <h1>Create your account</h1>
        <p className="lead">
          Job seekers find work here. Employers find people.
        </p>

        <form className="stack" onSubmit={handleRegister}>
          <fieldset className="role-picker">
            <legend>{requiredLabel("Register as")}</legend>

            {["Job Seeker", "Employer"].map((value) => (
              <label
                key={value}
                className={role === value ? "is-selected" : ""}
              >
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={(e) => setRole(e.target.value)}
                  required
                />
                {value}
              </label>
            ))}
          </fieldset>

          <div className="form-section">
            <h2>Your details</h2>

            <div className="grid-2">
              <label className="field">
                <span>{requiredLabel("Name")}</span>
                <input
                  type="text"
                  placeholder="Your full name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>

              <label className="field">
                <span>{requiredLabel("Email address")}</span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>

              <label className="field">
                <span>{requiredLabel("Phone number")}</span>
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </label>

              <label className="field">
                <span>Address</span>
                <input
                  type="text"
                  placeholder="Where you live or work (optional)"
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </label>

              <label className="field">
                <span>{requiredLabel("Password")}</span>
                <input
                  type="password"
                  placeholder="Create a password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </label>
            </div>
          </div>

          {role === "Job Seeker" && (
            <>
              <div className="form-section">
                <h2>Job interests</h2>
                <p className="hint">
                  Choose at least one domain. The other two are optional.
                </p>

                <div className="grid-3">
                  <label className="field">
                    <span>{requiredLabel("Domain 1")}</span>
                    <select
                      value={firstNiche}
                      onChange={(e) => setFirstNiche(e.target.value)}
                      required
                    >
                      <option value="">Select a domain</option>
                      {nichesArray.map((niche) => (
                        <option key={niche} value={niche}>
                          {niche}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span>Domain 2</span>
                    <select
                      value={secondNiche}
                      onChange={(e) => setSecondNiche(e.target.value)}
                    >
                      <option value="">Select a domain (optional)</option>
                      {nichesArray.map((niche) => (
                        <option key={niche} value={niche}>
                          {niche}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span>Domain 3</span>
                    <select
                      value={thirdNiche}
                      onChange={(e) => setThirdNiche(e.target.value)}
                    >
                      <option value="">Select a domain (optional)</option>
                      {nichesArray.map((niche) => (
                        <option key={niche} value={niche}>
                          {niche}
                        </option>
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
                    rows={2}
                    placeholder="Tell employers about your skills and experience (optional)"
                  />
                </label>

                <label className="field">
                  <span>Resume</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={resumeHandler}
                  />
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
