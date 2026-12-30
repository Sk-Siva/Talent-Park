import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  clearAllApplicationErrors,
  postApplication,
  resetApplicationSlice,
} from "../store/slices/applicationSlice";
import { toast } from "react-toastify";
import { fetchSingleJob } from "../store/slices/jobSlice";
import { IoMdCash } from "react-icons/io";
import { FaToolbox } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";

const PostApplication = () => {
  const { singleJob } = useSelector((state) => state.jobs);
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { loading, error, message } = useSelector(
    (state) => state.applications,
  );

  const { jobId } = useParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState("");

  const navigateTo = useNavigate();
  const dispatch = useDispatch();

  const handlePostApplication = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("address", address);
    formData.append("coverLetter", coverLetter);
    if (resume) {
      formData.append("resume", resume);
    }
    dispatch(postApplication(formData, jobId));
  };

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setCoverLetter(user.coverLetter || "");
      setResume((user.resume && user.resume.url) || "");
    }
  }, [user]);

  useEffect(() => {
    dispatch(fetchSingleJob(jobId));
  }, [dispatch, jobId]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllApplicationErrors());
    }
    if (message) {
      toast.success(message);
      dispatch(resetApplicationSlice());
    }
  }, [dispatch, error, message]);

  let qualifications = [];
  let responsibilities = [];
  let offering = [];
  if (singleJob.qualifications) {
    qualifications = singleJob.qualifications.split(". ");
  }
  if (singleJob.responsibilities) {
    responsibilities = singleJob.responsibilities.split(". ");
  }
  if (singleJob.offers) {
    offering = singleJob.offers.split(". ");
  }

  const resumeHandler = (e) => {
    const file = e.target.files[0];
    setResume(file);
  };

  const canApply = isAuthenticated && user.role === "Job Seeker";

  return (
    <article className="page apply-page">
      <div className="job-details">
        <header className="job-header">
          <h1>{singleJob.title}</h1>
          {singleJob.personalWebsite && (
            <Link target="_blank" to={singleJob.personalWebsite.url}>
              {singleJob.personalWebsite.title}
            </Link>
          )}
          <ul className="meta">
            <li>
              <FaLocationDot aria-hidden="true" />
              {singleJob.location}
            </li>
            <li>
              <IoMdCash aria-hidden="true" />
              Rs. {singleJob.salary} a month
            </li>
            <li>
              <FaToolbox aria-hidden="true" />
              {singleJob.jobType}
            </li>
          </ul>
          {canApply && (
            <a href="#apply" className="button jump-link">
              Apply for this job
            </a>
          )}
        </header>

        <section>
          <h2>About the job</h2>
          <p>{singleJob.introduction}</p>
        </section>
        {singleJob.qualifications && (
          <section>
            <h2>Qualifications</h2>
            <ul className="bullets">
              {qualifications.map((element) => (
                <li key={element}>{element}</li>
              ))}
            </ul>
          </section>
        )}
        {singleJob.responsibilities && (
          <section>
            <h2>Responsibilities</h2>
            <ul className="bullets">
              {responsibilities.map((element) => (
                <li key={element}>{element}</li>
              ))}
            </ul>
          </section>
        )}
        {singleJob.offers && (
          <section>
            <h2>What we offer</h2>
            <ul className="bullets">
              {offering.map((element) => (
                <li key={element}>{element}</li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h2>Job domain</h2>
          <p>
            <span className="tag">{singleJob.jobNiche}</span>
          </p>
        </section>
      </div>

      <form className="panel stack apply-form" id="apply">
        <h2>Application form</h2>
        <label className="field">
          <span>Job title</span>
          <input type="text" placeholder={singleJob.title} disabled />
        </label>
        <label className="field">
          <span>Your name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Your email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Phone number</span>
          <input
            type="number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Address</span>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        {user && user.role === "Job Seeker" && (
          <>
            <label className="field">
              <span>Cover letter</span>
              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={8}
              />
            </label>
            {user.resume?.url && (
              <p className="hint">
                You have a saved resume.{" "}
                <a href={user.resume.url} target="_blank" rel="noreferrer">
                  View it
                </a>
                . Choose a file only if you want to send a different one.
              </p>
            )}
            <label className="field">
              <span>Resume</span>
              <input type="file" onChange={resumeHandler} />
            </label>
          </>
        )}
        {canApply && (
          <button
            className="button button-block"
            onClick={handlePostApplication}
            disabled={loading}
          >
            Apply
          </button>
        )}
      </form>
    </article>
  );
};

export default PostApplication;
